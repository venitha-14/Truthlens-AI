"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ScanSearch, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!supabase) {
      router.push("/dashboard");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-navy-950 px-4">
      <Card className="w-full max-w-sm bg-navy-900 p-8 text-white">
        <div className="mb-6 flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-400 text-navy-900">
            <ScanSearch className="h-5 w-5" />
          </div>
          <div>
            <div className="font-bold">TruthLens AI</div>
            <div className="text-xs text-navy-400">Create your account</div>
          </div>
        </div>

        {!supabase && (
          <div className="mb-4 rounded-lg border border-gold-700 bg-gold-900/30 p-3 text-xs text-gold-200">
            Running in <strong>Demo Mode</strong> — registration will take you
            straight to the demo dashboard. Configure Supabase to enable real
            accounts.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-navy-200">Full name</Label>
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Asha Rao"
              className="border-navy-700 bg-navy-800 text-white"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-navy-200">Email</Label>
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="border-navy-700 bg-navy-800 text-white"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-navy-200">Password</Label>
            <Input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="border-navy-700 bg-navy-800 text-white"
            />
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}

          <Button type="submit" variant="gold" className="w-full" disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Create account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-navy-400">
          Already have an account?{" "}
          <Link href="/login" className="text-gold-300 hover:underline">
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}
