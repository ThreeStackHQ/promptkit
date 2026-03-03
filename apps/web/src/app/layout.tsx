import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://promptkit.threestack.io"),
  title: {
    default: "PromptKit — AI Prompt Management",
    template: "%s | PromptKit",
  },
  description:
    "Version control, A/B test and monitor your AI prompts. The Langfuse alternative at $9/mo.",
  openGraph: {
    title: "PromptKit — AI Prompt Management",
    description:
      "Version control, A/B testing, and monitoring for your AI prompts. Langfuse at 1/20th the price.",
    url: "https://promptkit.threestack.io",
    siteName: "PromptKit",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PromptKit — AI Prompt Management",
    description: "Version, A/B test and monitor your AI prompts. Langfuse at $9/mo.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ backgroundColor: "#0d1117", color: "#f1f5f9", margin: 0, padding: 0 }}>
        {children}
      </body>
    </html>
  );
}
