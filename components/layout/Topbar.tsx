"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Search, Sun, Moon, Menu, X, ScanSearch } from "lucide-react";
import { Input } from "@/components/ui/form";
import { cn } from "@/lib/utils";

const mobileLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/news", label: "News" },
  { href: "/compare", label: "Compare" },
  { href: "/trending", label: "Trending" },
  { href: "/digest", label: "Digest" },
  { href: "/publishers", label: "Publishers" },
  { href: "/settings", label: "Settings" },
  { href: "/feedback", label: "Feedback" },
  { href: "/admin", label: "Admin" },
];

export function Topbar({ userName, avatar }: { userName: string; avatar: string }) {
  const [dark, setDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  function toggleDark() {
    setDark((d) => {
      const next = !d;
      document.documentElement.classList.toggle("dark", next);
      return next;
    });
  }

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-navy-100 bg-white/80 px-4 py-3 backdrop-blur dark:border-navy-800 dark:bg-navy-900/80 lg:px-6">
      <button
        className="rounded-lg p-2 hover:bg-navy-50 dark:hover:bg-navy-800 lg:hidden"
        onClick={() => setMobileOpen((o) => !o)}
        aria-label="Toggle navigation"
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      <Link href="/dashboard" className="flex items-center gap-2 lg:hidden">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 text-gold-400">
          <ScanSearch className="h-4 w-4" />
        </div>
      </Link>

      <div className="relative hidden max-w-sm flex-1 sm:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
        <Input placeholder="Search headlines, topics, publishers…" className="pl-9" />
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button
          onClick={toggleDark}
          className="rounded-lg p-2 text-navy-500 hover:bg-navy-50 dark:text-navy-300 dark:hover:bg-navy-800"
          aria-label="Toggle theme"
        >
          {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <button
          className="relative rounded-lg p-2 text-navy-500 hover:bg-navy-50 dark:text-navy-300 dark:hover:bg-navy-800"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-gold-400" />
        </button>
        <Link href="/settings/profile" className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-navy-50 dark:hover:bg-navy-800">
          <img src={avatar} alt={userName} className="h-8 w-8 rounded-full object-cover" />
          <span className="hidden text-sm font-medium text-navy-800 dark:text-navy-100 sm:block">{userName}</span>
        </Link>
      </div>

      {mobileOpen && (
        <div className="absolute left-0 right-0 top-full border-b border-navy-100 bg-white p-3 shadow-card dark:border-navy-800 dark:bg-navy-900 lg:hidden">
          <div className="grid grid-cols-2 gap-1">
            {mobileLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium",
                  pathname.startsWith(l.href)
                    ? "bg-navy-800 text-white dark:bg-gold-400 dark:text-navy-900"
                    : "text-navy-600 hover:bg-navy-50 dark:text-navy-300 dark:hover:bg-navy-800"
                )}
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
