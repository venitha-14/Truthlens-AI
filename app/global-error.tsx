"use client";

import { useEffect } from "react";
import { AlertOctagon } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[app error boundary]", error);
  }, [error]);

  return (
    <html>
      <body>
        <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-navy-950 p-6 text-center text-white">
          <AlertOctagon className="h-10 w-10 text-gold-400" />
          <h1 className="text-lg font-semibold">Something went wrong</h1>
          <p className="max-w-sm text-sm text-navy-300">
            An unexpected error occurred. This has been logged; the page will
            recover automatically on retry.
          </p>
          <Button variant="gold" onClick={() => reset()}>
            Retry
          </Button>
        </div>
      </body>
    </html>
  );
}
