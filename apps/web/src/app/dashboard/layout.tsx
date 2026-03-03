export const dynamic = "force-dynamic";

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import DashboardShell from "@/app/components/DashboardShell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/");

  return (
    <DashboardShell
      workspaceName={session.user.name ?? session.user.email ?? "My Workspace"}
      apiKeyDisplay={session.user.apiKeyDisplay ?? "sk_...xxxx"}
      userEmail={session.user.email ?? undefined}
    >
      {children}
    </DashboardShell>
  );
}
