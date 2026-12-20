/**
 * Runs supabase/seed/seed.sql against the configured Supabase project, and
 * optionally creates a demo auth user from SEED_DEMO_EMAIL/SEED_DEMO_PASSWORD
 * environment variables (never hard-coded credentials in source).
 *
 * Usage: npm run seed
 * Requires: NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY in .env.local
 */
import { readFileSync } from "fs";
import { join } from "path";
import { createClient } from "@supabase/supabase-js";
import "dotenv/config";

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    console.log(
      "[seed] NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY not set — skipping seed. The app already runs fully in Demo Mode without a database."
    );
    return;
  }

  const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });

  const sqlPath = join(__dirname, "seed.sql");
  const sql = readFileSync(sqlPath, "utf-8");

  console.log("[seed] Applying supabase/seed/seed.sql ...");
  const { error } = await supabase.rpc("exec_sql", { sql });
  if (error) {
    console.error(
      "[seed] Direct RPC execution failed (expected unless an `exec_sql` helper function exists). " +
        "Run supabase/seed/seed.sql manually via `supabase db execute -f supabase/seed/seed.sql` or the SQL editor instead.",
      error.message
    );
  } else {
    console.log("[seed] Seed data applied successfully.");
  }

  const demoEmail = process.env.SEED_DEMO_EMAIL;
  const demoPassword = process.env.SEED_DEMO_PASSWORD;
  if (demoEmail && demoPassword) {
    console.log(`[seed] Creating demo auth account for ${demoEmail} ...`);
    const { error: userError } = await supabase.auth.admin.createUser({
      email: demoEmail,
      password: demoPassword,
      email_confirm: true,
      user_metadata: { name: "Demo User" },
    });
    if (userError) {
      console.warn("[seed] Could not create demo user (it may already exist):", userError.message);
    } else {
      console.log("[seed] Demo account created.");
    }
  } else {
    console.log("[seed] SEED_DEMO_EMAIL / SEED_DEMO_PASSWORD not set — skipping demo account creation.");
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("[seed] Unexpected failure:", err);
    process.exit(1);
  });
