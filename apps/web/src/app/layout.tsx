import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "PromptKit — AI Prompt Management for Indie SaaS",
  description: "Version, A/B test and monitor your AI prompts. The Langfuse alternative at $9/mo.",
  openGraph: {
    title: "PromptKit",
    description: "AI prompt management for indie SaaS. Version, test and monitor your prompts.",
    url: "https://promptkit.threestack.io",
    siteName: "PromptKit",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
