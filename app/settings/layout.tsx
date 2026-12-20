import Link from "next/link";

const tabs = [
  { href: "/settings/profile", label: "Profile" },
  { href: "/settings/delivery", label: "Digest Delivery" },
  { href: "/settings/topics", label: "Topics & Bias" },
];

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl space-y-6 p-4 lg:p-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 dark:text-white">Settings</h1>
        <p className="text-sm text-navy-500 dark:text-navy-400">Manage your profile, delivery preferences, and topic filters.</p>
      </div>
      <div className="flex gap-2 border-b border-navy-100 dark:border-navy-800">
        {tabs.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className="border-b-2 border-transparent px-1 pb-3 text-sm font-medium text-navy-500 hover:text-navy-900 dark:text-navy-400 dark:hover:text-white"
          >
            {t.label}
          </Link>
        ))}
      </div>
      {children}
    </div>
  );
}
