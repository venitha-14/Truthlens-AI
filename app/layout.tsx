import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { BottomNav } from "@/components/layout/BottomNav";
import { getCurrentUser } from "@/lib/database/store";

export const metadata: Metadata = {
  title: "TruthLens AI — News Bias & Transparency Platform",
  description:
    "AI & ML-powered news analysis platform providing bias detection, fact verification, and transparency scoring across publishers.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  return (
    <html lang="en">
      <body className="min-h-screen bg-navy-50/40 font-sans text-navy-900 antialiased dark:bg-navy-950 dark:text-navy-50">
        <div className="flex min-h-screen">
          <Sidebar />
          <div className="flex min-h-screen flex-1 flex-col">
            <Topbar userName={user.name} avatar={user.avatar} />
            <main className="flex-1 pb-20 lg:pb-0">{children}</main>
          </div>
        </div>
        <BottomNav />
      </body>
    </html>
  );
}
