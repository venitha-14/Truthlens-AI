import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export function KpiCard({
  label,
  value,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: "default" | "gold";
}) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-sm text-navy-500 dark:text-navy-400">{label}</div>
          <div className="mt-1 text-2xl font-bold text-navy-900 dark:text-white">{value}</div>
        </div>
        <div
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-xl",
            tone === "gold" ? "bg-gold-50 text-gold-600 dark:bg-gold-900/30 dark:text-gold-300" : "bg-navy-50 text-navy-700 dark:bg-navy-800 dark:text-navy-200"
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
}
