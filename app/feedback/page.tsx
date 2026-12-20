"use client";

import { useState } from "react";
import { Star, Loader2, CheckCircle2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Textarea, Label, Select } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const categories = [
  "Accuracy",
  "Bias Detection",
  "Summary Quality",
  "User Experience",
  "Notifications",
  "Feature Request",
  "Bug Report",
  "Other",
];

export default function FeedbackPage() {
  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState(categories[0]);
  const [message, setMessage] = useState("");
  const [suggestion, setSuggestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating, category, message, suggestion: suggestion || undefined }),
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Something went wrong submitting your feedback.");
      return;
    }
    setSubmitted(true);
  }

  return (
    <div className="mx-auto max-w-2xl p-4 lg:p-6">
      <Card>
        <CardHeader>
          <CardTitle>Feedback</CardTitle>
          <CardDescription>Help us improve TruthLens AI&apos;s analysis and experience.</CardDescription>
        </CardHeader>
        <CardContent>
          {submitted ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <CheckCircle2 className="h-12 w-12 text-emerald-500" />
              <h3 className="text-lg font-semibold text-navy-900 dark:text-white">Thank you!</h3>
              <p className="text-sm text-navy-500 dark:text-navy-400">Your feedback helps improve TruthLens AI.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <Label>Rating</Label>
                <div className="mt-1 flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} stars`}>
                      <Star className={cn("h-7 w-7", n <= rating ? "fill-gold-400 text-gold-400" : "text-navy-200 dark:text-navy-700")} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <Label>Category</Label>
                <Select value={category} onChange={(e) => setCategory(e.target.value)}>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1">
                <Label>Message</Label>
                <Textarea required minLength={5} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tell us what's working or what could be better…" />
              </div>

              <div className="space-y-1">
                <Label>Optional suggestion</Label>
                <Textarea value={suggestion} onChange={(e) => setSuggestion(e.target.value)} placeholder="Anything specific you'd like to see?" />
              </div>

              {error && <p className="text-sm text-red-500">{error}</p>}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit Feedback
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
