"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  FlaskConical,
  BarChart3,
  Settings,
  Zap,
  Menu,
  X,
  Copy,
  Check,
  Plus,
  LogOut,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

interface DashboardShellProps {
  children: React.ReactNode;
  workspaceName?: string;
  apiKeyDisplay?: string;
  userEmail?: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Prompts", href: "/dashboard/prompts", icon: <BookOpen size={18} /> },
  { label: "A/B Tests", href: "/dashboard/ab-tests", icon: <FlaskConical size={18} /> },
  { label: "Analytics", href: "/dashboard/analytics", icon: <BarChart3 size={18} /> },
  { label: "Settings", href: "/dashboard/settings", icon: <Settings size={18} /> },
  { label: "Usage", href: "/dashboard/usage", icon: <Zap size={18} /> },
];

export default function DashboardShell({
  children,
  workspaceName = "My Workspace",
  apiKeyDisplay = "sk_...xxxx",
  userEmail,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(apiKeyDisplay);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  }, [apiKeyDisplay]);

  const handleSignOut = async () => {
    try {
      const { signOut } = await import("next-auth/react");
      await signOut({ callbackUrl: "/" });
    } catch {
      router.push("/");
    }
  };

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  };

  const Sidebar = ({ mobile = false }: { mobile?: boolean }) => (
    <div
      className={mobile ? "flex flex-col h-full" : "flex flex-col h-full"}
      style={{ backgroundColor: "#1a1a2e" }}
    >
      {/* Logo */}
      <div className="p-5 border-b flex items-center justify-between" style={{ borderColor: "#2d2d4e" }}>
        <Link href="/dashboard" className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold text-white"
            style={{ backgroundColor: "#6366f1" }}
          >
            P
          </div>
          <span className="font-bold text-base" style={{ color: "#6366f1" }}>
            PromptKit
          </span>
        </Link>
        {mobile && (
          <button onClick={() => setMobileOpen(false)} style={{ color: "#64748b" }}>
            <X size={20} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => mobile && setMobileOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all relative"
              style={{
                color: active ? "#f1f5f9" : "#94a3b8",
                backgroundColor: active ? "rgba(99,102,241,0.12)" : "transparent",
              }}
            >
              {active && (
                <span
                  className="absolute left-0 top-1 bottom-1 w-0.5 rounded-full"
                  style={{ backgroundColor: "#6366f1" }}
                />
              )}
              <span style={{ color: active ? "#6366f1" : "#64748b" }}>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User footer */}
      <div className="p-3 border-t space-y-2" style={{ borderColor: "#2d2d4e" }}>
        {userEmail && (
          <div className="px-3 py-2 text-xs truncate" style={{ color: "#64748b" }}>
            {userEmail}
          </div>
        )}
        <button
          onClick={handleSignOut}
          className="flex items-center gap-2 px-3 py-2 w-full rounded-lg text-sm transition-colors"
          style={{ color: "#64748b" }}
        >
          <LogOut size={16} />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: "#0f0f1a" }}>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-64 flex-shrink-0">
        <Sidebar />
      </aside>

      {/* Mobile overlay sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="absolute inset-0"
            style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 flex flex-col">
            <Sidebar mobile />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Top bar */}
        <header
          className="h-14 flex items-center justify-between px-4 border-b flex-shrink-0"
          style={{ backgroundColor: "#1a1a2e", borderColor: "#2d2d4e" }}
        >
          <div className="flex items-center gap-3">
            {/* Hamburger */}
            <button
              className="md:hidden p-1.5 rounded-lg"
              style={{ color: "#64748b" }}
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={20} />
            </button>
            <span className="text-sm font-medium" style={{ color: "#94a3b8" }}>
              {workspaceName}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* API key chip */}
            <button
              onClick={handleCopy}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono transition-colors"
              style={{
                backgroundColor: "#0f0f1a",
                border: "1px solid #2d2d4e",
                color: "#94a3b8",
              }}
            >
              {apiKeyDisplay}
              {copied ? (
                <Check size={12} className="text-green-400" />
              ) : (
                <Copy size={12} />
              )}
            </button>

            {/* New Prompt button */}
            <Link
              href="/dashboard/prompts"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-white"
              style={{ backgroundColor: "#6366f1" }}
            >
              <Plus size={15} />
              New Prompt
            </Link>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
}
