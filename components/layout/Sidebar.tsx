"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Newspaper,
  Scale,
  TrendingUp,
  Mail,
  Building2,
  Settings,
  MessageSquareHeart,
  ShieldCheck,
  ScanSearch,
} from "lucide-react";
import { cn } from "@/lib/utils";

const mainNav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/news", label: "News", icon: Newspaper },
  { href: "/compare", label: "Compare", icon: Scale },
  { href: "/trending", label: "Trending", icon: TrendingUp },
  { href: "/digest", label: "Daily Digest", icon: Mail },
  { href: "/publishers", label: "Publishers", icon: Building2 },
];

const secondaryNav = [
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/feedback", label: "Feedback", icon: MessageSquareHeart },
];

const adminNav = [{ href: "/admin", label: "Admin", icon: ShieldCheck }];

function NavLink({ href, label, icon: Icon, active }: any) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "bg-navy-800 text-white dark:bg-gold-400 dark:text-navy-900"
          : "text-navy-600 hover:bg-navy-50 dark:text-navy-300 dark:hover:bg-navy-800"
      )}
    >
      <Icon className="h-4 w-4" />
      {label}
    </Link>
  );
}

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-navy-100 bg-white px-4 py-6 dark:border-navy-800 dark:bg-navy-900 lg:flex">
      <Link href="/dashboard" className="mb-8 flex items-center gap-2 px-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900 text-gold-400 dark:bg-gold-400 dark:text-navy-900">
          <ScanSearch className="h-5 w-5" />
        </div>
        <div>
          <div className="text-sm font-bold leading-none text-navy-900 dark:text-white">TruthLens AI</div>
          <div className="text-[11px] text-navy-400">News Transparency</div>
        </div>
      </Link>

      <nav className="flex flex-1 flex-col gap-1">
        {mainNav.map((item) => (
          <NavLink key={item.href} {...item} active={pathname.startsWith(item.href)} />
        ))}

        <div className="my-3 border-t border-navy-100 dark:border-navy-800" />

        {secondaryNav.map((item) => (
          <NavLink key={item.href} {...item} active={pathname.startsWith(item.href)} />
        ))}

        <div className="my-3 border-t border-navy-100 dark:border-navy-800" />

        {adminNav.map((item) => (
          <NavLink key={item.href} {...item} active={pathname.startsWith(item.href)} />
        ))}
      </nav>

      <div className="rounded-xl bg-navy-50 p-3 text-[11px] leading-relaxed text-navy-500 dark:bg-navy-800 dark:text-navy-400">
        AI-generated verification is assistive analysis, not an absolute
        determination of truth.
      </div>
    </aside>
  );
}
