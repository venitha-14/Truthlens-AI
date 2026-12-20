"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Switch } from "@/components/ui/form";

export function PublisherToggle({ id, active }: { id: string; active: boolean }) {
  const router = useRouter();
  const [checked, setChecked] = useState(active);
  const [pending, startTransition] = useTransition();

  async function handleChange(next: boolean) {
    setChecked(next);
    await fetch(`/api/publishers/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: next }),
    });
    startTransition(() => router.refresh());
  }

  return <Switch checked={checked} onCheckedChange={handleChange} label={`Toggle ${id} active`} />;
}
