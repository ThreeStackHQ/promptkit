export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { workspaces, subscriptions } from "@promptkit/db";
import { and, eq } from "drizzle-orm";
import { getStripe } from "@/lib/stripe";
import { Resend } from "resend";
import Stripe from "stripe";

let _resend: Resend | null = null;
function getResend(): Resend {
  if (!_resend) _resend = new Resend(process.env.RESEND_API_KEY ?? "re_placeholder");
  return _resend;
}

export async function POST(request: NextRequest) {
  const stripe = getStripe();
  const body = await request.text();
  const sig = request.headers.get("stripe-signature") ?? "";

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    console.error("[stripe/webhook] signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const workspaceId = session.metadata?.workspaceId;
        const plan = session.metadata?.plan;

        if (!workspaceId || !plan) break;

        await db
          .update(workspaces)
          .set({
            plan,
            stripeCustomerId: session.customer as string,
            stripeSubscriptionId: session.subscription as string,
          })
          .where(eq(workspaces.id, workspaceId));

        // Upsert subscription record
        const subId = session.subscription as string;
        if (subId) {
          const sub = await stripe.subscriptions.retrieve(subId);
          const [existing] = await db
            .select()
            .from(subscriptions)
            .where(eq(subscriptions.stripeSubscriptionId, subId))
            .limit(1);

          const periodEnd = new Date((sub as Stripe.Subscription).current_period_end * 1000);

          if (existing) {
            await db
              .update(subscriptions)
              .set({ plan, status: sub.status, currentPeriodEnd: periodEnd, updatedAt: new Date() })
              .where(eq(subscriptions.id, existing.id));
          } else {
            await db.insert(subscriptions).values({
              workspaceId,
              stripeSubscriptionId: subId,
              plan,
              status: sub.status,
              currentPeriodEnd: periodEnd,
            });
          }
        }
        break;
      }

      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription;
        const wsId = sub.metadata?.workspaceId;
        if (!wsId) break;

        const plan = sub.items.data[0]?.price?.metadata?.plan ?? "free";
        const periodEnd = new Date(sub.current_period_end * 1000);

        await db
          .update(workspaces)
          .set({ plan, stripeSubscriptionId: sub.id })
          .where(eq(workspaces.id, wsId));

        await db
          .update(subscriptions)
          .set({ plan, status: sub.status, currentPeriodEnd: periodEnd, updatedAt: new Date() })
          .where(eq(subscriptions.stripeSubscriptionId, sub.id));
        break;
      }

      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        await db
          .update(workspaces)
          .set({ plan: "free", stripeSubscriptionId: null })
          .where(eq(workspaces.stripeSubscriptionId, sub.id));

        await db
          .update(subscriptions)
          .set({ status: "canceled", updatedAt: new Date() })
          .where(eq(subscriptions.stripeSubscriptionId, sub.id));
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId = invoice.customer as string;

        const [ws] = await db
          .select()
          .from(workspaces)
          .where(eq(workspaces.stripeCustomerId, customerId))
          .limit(1);

        if (ws) {
          // Get user email — we'd need to look it up via NextAuth users table
          // For now, use the customer email from Stripe
          const customer = await stripe.customers.retrieve(customerId);
          const email = (customer as Stripe.Customer).email;

          if (email) {
            await getResend().emails.send({
              from: "PromptKit <billing@promptkit.threestack.io>",
              to: email,
              subject: "Payment failed — PromptKit",
              html: `
                <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px">
                  <h2 style="color:#4f46e5">Payment failed</h2>
                  <p>Hi there,</p>
                  <p>Your recent payment to PromptKit failed. Please update your payment method to avoid service interruption.</p>
                  <a href="${process.env.NEXTAUTH_URL}/dashboard/billing" 
                     style="display:inline-block;background:#4f46e5;color:white;padding:12px 24px;border-radius:6px;text-decoration:none;margin:16px 0">
                    Update Payment Method
                  </a>
                  <p style="color:#6b7280;font-size:14px">If you have questions, reply to this email.</p>
                </div>
              `,
            });
          }
        }
        break;
      }
    }
  } catch (err) {
    console.error("[stripe/webhook] handler error:", err);
  }

  return NextResponse.json({ received: true });
}
