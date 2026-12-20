import { listFeedback } from "@/lib/database/store";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatRelativeTime } from "@/lib/utils";
import { Star } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminFeedbackPage() {
  const feedback = await listFeedback();

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 lg:p-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 dark:text-white">Feedback</h1>
        <p className="text-sm text-navy-500 dark:text-navy-400">All feedback submitted by users.</p>
      </div>

      {feedback.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-navy-200 p-12 text-center dark:border-navy-700">
          <p className="font-medium text-navy-700 dark:text-navy-200">No feedback yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {feedback.map((f) => (
            <Card key={f.id} className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`h-4 w-4 ${i < f.rating ? "fill-gold-400 text-gold-400" : "text-navy-200"}`} />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{f.category}</Badge>
                  <span className="text-xs text-navy-400">{formatRelativeTime(f.created_at)}</span>
                </div>
              </div>
              <p className="mt-2 text-sm text-navy-700 dark:text-navy-200">{f.message}</p>
              {f.suggestion && <p className="mt-1 text-xs text-navy-400">Suggestion: {f.suggestion}</p>}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
