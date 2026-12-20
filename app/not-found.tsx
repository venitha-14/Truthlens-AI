import Link from "next/link";
import { SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-6 text-center">
      <SearchX className="h-10 w-10 text-navy-300" />
      <h1 className="text-lg font-semibold text-navy-900 dark:text-white">Page not found</h1>
      <p className="text-sm text-navy-500 dark:text-navy-400">The page you&apos;re looking for doesn&apos;t exist.</p>
      <Link href="/dashboard" className="mt-2 text-sm font-medium text-navy-700 hover:underline dark:text-gold-300">
        Back to Dashboard
      </Link>
    </div>
  );
}
