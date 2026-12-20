import { CheckCircle2, AlertTriangle, XCircle, HelpCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Claim } from "@/types";

const verdictStyle: Record<string, { icon: any; variant: "positive" | "warning" | "negative" | "outline" }> = {
  Verified: { icon: CheckCircle2, variant: "positive" },
  Supported: { icon: CheckCircle2, variant: "positive" },
  "Mostly Supported": { icon: CheckCircle2, variant: "positive" },
  "Partially Supported": { icon: AlertTriangle, variant: "warning" },
  "Mixed Evidence": { icon: AlertTriangle, variant: "warning" },
  Unverified: { icon: HelpCircle, variant: "outline" },
  "Insufficient Evidence": { icon: HelpCircle, variant: "outline" },
  Contradicted: { icon: XCircle, variant: "negative" },
};

export function ClaimCard({ claim }: { claim: Claim }) {
  const style = verdictStyle[claim.verdict] ?? verdictStyle["Unverified"];
  const Icon = style.icon;

  return (
    <div className="rounded-xl border border-navy-100 p-4 dark:border-navy-800">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-navy-900 dark:text-white">&ldquo;{claim.claim_text}&rdquo;</p>
        <Badge variant={style.variant}>
          <Icon className="h-3 w-3" /> {claim.verdict}
        </Badge>
      </div>

      <div className="mt-2 text-xs font-medium text-navy-500 dark:text-navy-400">
        Confidence: {claim.confidence}%
      </div>

      <p className="mt-2 text-sm text-navy-600 dark:text-navy-300">{claim.explanation}</p>

      {claim.evidence && claim.evidence.length > 0 && (
        <div className="mt-3 space-y-2 border-t border-navy-100 pt-3 dark:border-navy-800">
          <div className="text-xs font-semibold uppercase tracking-wide text-navy-400">Evidence</div>
          {claim.evidence.map((e) => (
            <div key={e.id} className="flex items-start gap-2 text-xs text-navy-600 dark:text-navy-300">
              <Badge variant={e.reliability_indicator === "high" ? "positive" : e.reliability_indicator === "medium" ? "warning" : "outline"} className="shrink-0">
                {e.source_name}
              </Badge>
              <span>{e.evidence_summary}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
