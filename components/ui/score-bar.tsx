import { cn } from "@/lib/utils";

const toneClasses: Record<"positive" | "warning" | "negative", string> = {
  positive: "bg-emerald-500",
  warning: "bg-amber-500",
  negative: "bg-red-500",
};

export function ScoreBar({
  label,
  value,
  tone,
  suffix = "%",
}: {
  label: string;
  value: number;
  tone: "positive" | "warning" | "negative";
  suffix?: string;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="text-navy-600 dark:text-navy-300">{label}</span>
        <span className="font-semibold text-navy-900 dark:text-white">
          {value}
          {suffix}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-navy-100 dark:bg-navy-800">
        <div
          className={cn("h-full rounded-full transition-all", toneClasses[tone])}
          style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        />
      </div>
    </div>
  );
}
