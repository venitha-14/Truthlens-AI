"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/form";

export function AddPublisherForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    website: "",
    api_source: "RSS",
    category: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/publishers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Failed to add publisher");
      return;
    }
    setOpen(false);
    setForm({ name: "", website: "", api_source: "RSS", category: "" });
    router.refresh();
  }

  return (
    <>
      <Button onClick={() => setOpen(true)} variant="gold" size="sm">
        <Plus className="h-4 w-4" /> Add Publisher
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-card dark:bg-navy-900">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold text-navy-900 dark:text-white">Add Publisher</h2>
              <button onClick={() => setOpen(false)} aria-label="Close">
                <X className="h-4 w-4 text-navy-400" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="space-y-1">
                <Label>Name</Label>
                <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. The Guardian" />
              </div>
              <div className="space-y-1">
                <Label>Website</Label>
                <Input required type="url" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="https://..." />
              </div>
              <div className="space-y-1">
                <Label>Category</Label>
                <Input required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g. National Daily" />
              </div>
              <div className="space-y-1">
                <Label>Source / API</Label>
                <Select value={form.api_source} onChange={(e) => setForm({ ...form, api_source: e.target.value })}>
                  <option value="RSS">RSS</option>
                  <option value="NewsAPI">NewsAPI</option>
                  <option value="GNews">GNews</option>
                  <option value="YouTube">YouTube</option>
                  <option value="Manual">Manual</option>
                </Select>
              </div>

              {error && <p className="text-sm text-red-500">{error}</p>}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Publisher
              </Button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
