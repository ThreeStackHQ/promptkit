import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL("https://promptkit.threestack.io"),
  title: {
    default: "PromptKit — AI Prompt Management for Indie SaaS",
    template: "%s | PromptKit",
  },
  description:
    "Version, A/B test and monitor your AI prompts without redeploying. The Langfuse alternative at $9/mo.",
  openGraph: {
    title: "PromptKit — AI Prompt Management",
    description:
      "Version, A/B test and monitor your AI prompts without redeploying.",
    url: "https://promptkit.threestack.io",
    siteName: "PromptKit",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "PromptKit — AI Prompt Management",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "PromptKit — AI Prompt Management",
    description: "Version, A/B test and monitor your AI prompts without redeploying.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
