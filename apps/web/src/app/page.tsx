import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function HomePage() {
  const session = await auth();
  if (session) redirect("/dashboard");
  // Marketing landing page rendered here by Wren
  return (
    <main>
      <h1>PromptKit</h1>
      <p>AI prompt management for indie SaaS. Version, A/B test and monitor your prompts.</p>
    </main>
  );
}
