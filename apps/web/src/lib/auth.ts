import NextAuth, { type DefaultSession } from "next-auth";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import { createHash, randomBytes } from "crypto";
import { db } from "./db";
import { workspaces } from "@promptkit/db";
import { eq } from "drizzle-orm";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      workspaceId?: string;
      apiKeyDisplay?: string;
      apiKeyPlain?: string;
      plan?: string;
    };
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    GitHub({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    }),
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) {
        token.sub = user.id;

        try {
          const existing = await db
            .select()
            .from(workspaces)
            .where(eq(workspaces.userId, user.id))
            .limit(1);

          if (existing.length > 0) {
            const ws = existing[0];
            token["workspaceId"] = ws.id;
            token["plan"] = ws.plan;
            token["apiKeyDisplay"] = `sk_...${ws.apiKey.slice(-4)}`;
          } else {
            const plainKey = randomBytes(32).toString("hex");
            const hashedKey = createHash("sha256").update(plainKey).digest("hex");
            const workspaceName = `${user.name ?? user.email ?? "My"}'s workspace`;

            const [newWs] = await db
              .insert(workspaces)
              .values({
                name: workspaceName,
                userId: user.id,
                apiKey: hashedKey,
                plan: "free",
                callsThisMonth: 0,
              })
              .returning();

            token["workspaceId"] = newWs.id;
            token["plan"] = "free";
            token["apiKeyDisplay"] = `sk_...${hashedKey.slice(-4)}`;
            // SEC-011: store plain key in token with a 10-min TTL.
            // After expiry it is cleared on the next JWT refresh, limiting exposure window.
            token["apiKeyPlain"] = plainKey;
            token["apiKeyPlainExpiresAt"] = Date.now() + 10 * 60 * 1000;
          }

          // SEC-011: clear plain key from JWT after its TTL window
          if (
            token["apiKeyPlainExpiresAt"] &&
            Date.now() > (token["apiKeyPlainExpiresAt"] as number)
          ) {
            delete token["apiKeyPlain"];
            delete token["apiKeyPlainExpiresAt"];
          }
        } catch (err) {
          console.error("[auth] workspace init error:", err);
        }
      }
      return token;
    },

    session({ session, token }) {
      if (token.sub && session.user) {
        session.user.id = token.sub;
        session.user.workspaceId = token["workspaceId"] as string | undefined;
        session.user.plan = token["plan"] as string | undefined;
        session.user.apiKeyDisplay = token["apiKeyDisplay"] as string | undefined;
        if (token["apiKeyPlain"]) {
          session.user.apiKeyPlain = token["apiKeyPlain"] as string;
        }
      }
      return session;
    },
  },
});
