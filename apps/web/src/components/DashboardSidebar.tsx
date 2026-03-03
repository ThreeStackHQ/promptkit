"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  Zap,
  FileText,
  FlaskConical,
  BarChart2,
  Key,
  Settings,
  CreditCard,
  Menu,
  X,
  LogOut,
  Copy,
  Check,
} from "lucide-react";
import { signOutAction } from "@/app/actions";

const navItems = [
  { label: "Prompts", href: "/dashboard", icon: FileText },
  { label: "A/B Tests", href: "/dashboard/abtests", icon: FlaskConical },
  { label: "Analytics", href: "/dashboard/analytics", icon: BarChart2 },
  { label: "API Keys", href: "/dashboard/api-keys", icon: Key },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
  { label: "Billing", href: "/dashboard/billing", icon: CreditCard },
];

interface DashboardSidebarProps {
  workspaceName: string;
  plan: string;
  apiKeyDisplay: string;
  userEmail?: string | null;
}

function PlanBadge({ plan }: { plan: string }) {
  const styles: Record<string, string> = {
    free: "bg-[#2d3748] text-[#94a3b8]",
    indie: "bg-[#064e3b] text-[#10b981]",
    pro: "bg-[#4c1d95] text-[#a78bfa]",
  };
  const cls = styles[plan] ?? styles.free;
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-semibold uppercase ${cls}`}>
      {plan}
    </span>
  );
}

export default function DashboardSidebar({
  workspaceName,
  plan,
  apiKeyDisplay,
  userEmail,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  function isActive(href: string) {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  }

  async function copyKey() {
    await navigator.clipboard.writeText(apiKeyDisplay);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-[#2d3748]">
        <Link href="/dashboard" className="flex items-center gap-2">
          <Zap className="w-6 h-6 text-[#10b981]" fill="#10b981" />
          <span className="font-bold text-[#f1f5f9] text-lg tracking-tight">PromptKit</span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-4 space-y-0.5">
        {navItems.map(({ label, href, icon: Icon }) => {
          const active = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? "border-l-2 border-[#10b981] text-[#10b981] bg-[#10b98115] pl-[10px]"
                  : "text-[#94a3b8] hover:text-[#f1f5f9] hover:bg-[#1e2333]"
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Workspace / API key */}
      <div className="px-4 py-4 border-t border-[#2d3748] space-y-3">
        <div>
          <p className="text-xs text-[#94a3b8] mb-0.5">Workspace</p>
          <div className="flex items-center gap-2">
            <span className="text-sm text-[#f1f5f9] font-medium truncate">{workspaceName}</span>
            <PlanBadge plan={plan} />
          </div>
        </div>
        <div>
          <p className="text-xs text-[#94a3b8] mb-0.5">API Key</p>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#94a3b8] font-mono">{apiKeyDisplay}</span>
            <button
              onClick={copyKey}
              className="text-[#94a3b8] hover:text-[#10b981] transition-colors"
              title="Copy API key"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-[#10b981]" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
        {userEmail && (
          <p className="text-xs text-[#94a3b8] truncate">{userEmail}</p>
        )}
        <form action={signOutAction}>
          <button
            type="submit"
            className="flex items-center gap-2 text-xs text-[#94a3b8] hover:text-red-400 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-56 flex-shrink-0 bg-[#0f172a] border-r border-[#2d3748] h-screen sticky top-0">
        <SidebarContent />
      </aside>

      {/* Mobile header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-[#0f172a] border-b border-[#2d3748] px-4 py-3 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-[#10b981]" fill="#10b981" />
          <span className="font-bold text-[#f1f5f9]">PromptKit</span>
        </Link>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="text-[#94a3b8] hover:text-[#f1f5f9]"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile slide-over */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-[#0f172a] border-r border-[#2d3748] flex flex-col">
            <SidebarContent />
          </aside>
        </div>
      )}
    </>
  );
}
