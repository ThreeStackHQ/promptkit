import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import DashboardSidebar from "@/components/DashboardSidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  // Workspace info from session (populated in JWT callback)
  const workspaceName =
    (session.user.name ?? session.user.email ?? "My workspace") + "'s workspace";
  const plan = session.user.plan ?? "free";
  const apiKeyDisplay = session.user.apiKeyDisplay ?? "sk_...????";
  const userEmail = session.user.email;

  return (
    <div className="flex min-h-screen bg-[#0d1117]">
      <DashboardSidebar
        workspaceName={workspaceName}
        plan={plan}
        apiKeyDisplay={apiKeyDisplay}
        userEmail={userEmail}
      />
      <main className="flex-1 min-w-0 md:ml-0 pt-14 md:pt-0">
        <div className="max-w-6xl mx-auto px-4 py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
