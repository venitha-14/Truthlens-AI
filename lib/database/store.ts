import { hasSupabaseConfig } from "@/lib/demoMode";
import { createServiceRoleClient } from "@/lib/supabase/server";
import {
  demoPublishers,
  getFullStories,
  demoFeedback,
  demoUser,
  demoUserPreferences,
  getKpiSnapshot,
} from "@/data/demoData";
import type { FullStory, Publisher, FeedbackEntry, AppUser, UserPreferences } from "@/types";

// ---------------------------------------------------------------------------
// This module is the single place the app reads/writes "database" data from.
// In demo mode it operates on an in-memory copy of data/demoData.ts (reset on
// server restart). Once Supabase is configured (NEXT_PUBLIC_SUPABASE_URL +
// keys), each function below queries the real tables defined in
// supabase/migrations/0001_init.sql instead, with demo data as a graceful
// fallback if a query errors.
// ---------------------------------------------------------------------------

// In-memory mutable copies (demo mode only) so actions like "submit feedback"
// or "add publisher" are visible for the rest of the server process lifetime.
let memPublishers: Publisher[] = [...demoPublishers];
let memFeedback: FeedbackEntry[] = [...demoFeedback];
let memStories: FullStory[] = getFullStories();
let memPreferences: UserPreferences = { ...demoUserPreferences };

export async function listStories(params?: { topic?: string; publisherId?: string; search?: string; page?: number; pageSize?: number }): Promise<{ stories: FullStory[]; total: number }> {
  if (hasSupabaseConfig()) {
    try {
      return await listStoriesFromSupabase(params);
    } catch (err) {
      console.error("[store] listStories: Supabase query failed, falling back to demo data", err);
    }
  }

  let filtered = [...memStories];
  if (params?.topic && params.topic !== "All") {
    filtered = filtered.filter((s) => s.topic === params.topic);
  }
  if (params?.publisherId) {
    filtered = filtered.filter((s) => s.publisher_id === params.publisherId);
  }
  if (params?.search) {
    const q = params.search.toLowerCase();
    filtered = filtered.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.summary.summary.toLowerCase().includes(q) ||
        s.publisher.name.toLowerCase().includes(q)
    );
  }
  filtered.sort((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime());

  const page = params?.page ?? 1;
  const pageSize = params?.pageSize ?? 10;
  const start = (page - 1) * pageSize;
  const paged = filtered.slice(start, start + pageSize);

  return { stories: paged, total: filtered.length };
}

async function listStoriesFromSupabase(params?: { topic?: string; publisherId?: string; search?: string; page?: number; pageSize?: number }) {
  const supabase = createServiceRoleClient();
  if (!supabase) throw new Error("Supabase service role client unavailable");

  const page = params?.page ?? 1;
  const pageSize = params?.pageSize ?? 10;
  const from = (page - 1) * pageSize;

  let query = supabase
    .from("news_items")
    .select(
      "*, publisher:publishers(*), summary:summaries(*), claims(*, evidence(*)), bias:bias_analysis(*), transparency:transparency_scores(*)",
      { count: "exact" }
    )
    .order("published_at", { ascending: false })
    .range(from, from + pageSize - 1);

  if (params?.topic && params.topic !== "All") query = query.eq("topic", params.topic);
  if (params?.publisherId) query = query.eq("publisher_id", params.publisherId);
  if (params?.search) query = query.ilike("title", `%${params.search}%`);

  const { data, error, count } = await query;
  if (error) throw error;

  const stories: FullStory[] = (data || []).map((row: any) => ({
    ...row,
    publisher: row.publisher,
    summary: Array.isArray(row.summary) ? row.summary[0] : row.summary,
    bias: Array.isArray(row.bias) ? row.bias[0] : row.bias,
    transparency: Array.isArray(row.transparency) ? row.transparency[0] : row.transparency,
    claims: row.claims || [],
  }));

  return { stories, total: count ?? stories.length };
}

export async function getStoryById(id: string): Promise<FullStory | null> {
  if (hasSupabaseConfig()) {
    try {
      const { stories } = await listStoriesFromSupabase({ pageSize: 1 });
      const found = stories.find((s) => s.id === id);
      if (found) return found;
    } catch (err) {
      console.error("[store] getStoryById: Supabase query failed, falling back to demo data", err);
    }
  }
  return memStories.find((s) => s.id === id) ?? null;
}

export async function listPublishers(): Promise<Publisher[]> {
  if (hasSupabaseConfig()) {
    try {
      const supabase = createServiceRoleClient();
      if (supabase) {
        const { data, error } = await supabase.from("publishers").select("*").order("name");
        if (error) throw error;
        if (data) return data as Publisher[];
      }
    } catch (err) {
      console.error("[store] listPublishers: Supabase query failed, falling back to demo data", err);
    }
  }
  return memPublishers;
}

export async function addPublisher(publisher: Omit<Publisher, "id" | "created_at">): Promise<Publisher> {
  const record: Publisher = {
    ...publisher,
    id: `pub-${crypto.randomUUID().slice(0, 8)}`,
    created_at: new Date().toISOString(),
  };

  if (hasSupabaseConfig()) {
    try {
      const supabase = createServiceRoleClient();
      if (supabase) {
        const { data, error } = await supabase.from("publishers").insert(record).select().single();
        if (error) throw error;
        return data as Publisher;
      }
    } catch (err) {
      console.error("[store] addPublisher: Supabase insert failed, saving to demo store instead", err);
    }
  }

  memPublishers = [record, ...memPublishers];
  return record;
}

export async function togglePublisher(id: string, active: boolean): Promise<void> {
  if (hasSupabaseConfig()) {
    try {
      const supabase = createServiceRoleClient();
      if (supabase) {
        const { error } = await supabase.from("publishers").update({ active }).eq("id", id);
        if (error) throw error;
        return;
      }
    } catch (err) {
      console.error("[store] togglePublisher: Supabase update failed, updating demo store instead", err);
    }
  }
  memPublishers = memPublishers.map((p) => (p.id === id ? { ...p, active } : p));
}

export async function submitFeedback(entry: Omit<FeedbackEntry, "id" | "created_at">): Promise<FeedbackEntry> {
  const record: FeedbackEntry = {
    ...entry,
    id: `fb-${crypto.randomUUID().slice(0, 8)}`,
    created_at: new Date().toISOString(),
  };

  if (hasSupabaseConfig()) {
    try {
      const supabase = createServiceRoleClient();
      if (supabase) {
        const { data, error } = await supabase.from("feedback").insert(record).select().single();
        if (error) throw error;
        return data as FeedbackEntry;
      }
    } catch (err) {
      console.error("[store] submitFeedback: Supabase insert failed, saving to demo store instead", err);
    }
  }

  memFeedback = [record, ...memFeedback];
  return record;
}

export async function listFeedback(): Promise<FeedbackEntry[]> {
  if (hasSupabaseConfig()) {
    try {
      const supabase = createServiceRoleClient();
      if (supabase) {
        const { data, error } = await supabase
          .from("feedback")
          .select("*")
          .order("created_at", { ascending: false });
        if (error) throw error;
        if (data) return data as FeedbackEntry[];
      }
    } catch (err) {
      console.error("[store] listFeedback: Supabase query failed, falling back to demo data", err);
    }
  }
  return memFeedback;
}

export async function getCurrentUser(): Promise<AppUser> {
  // Real implementation would read the Supabase Auth session
  // (see lib/supabase/server.ts + app/login) and fetch the matching `users`
  // row. Demo mode always returns the seeded demo user.
  return demoUser;
}

export async function getUserPreferences(_userId: string): Promise<UserPreferences> {
  if (hasSupabaseConfig()) {
    try {
      const supabase = createServiceRoleClient();
      if (supabase) {
        const { data, error } = await supabase
          .from("user_preferences")
          .select("*")
          .eq("user_id", _userId)
          .single();
        if (error) throw error;
        if (data) return data as UserPreferences;
      }
    } catch (err) {
      console.error("[store] getUserPreferences: Supabase query failed, falling back to demo data", err);
    }
  }
  return memPreferences;
}

export async function updateUserPreferences(userId: string, updates: Partial<UserPreferences>): Promise<UserPreferences> {
  const next = { ...memPreferences, ...updates, user_id: userId, updated_at: new Date().toISOString() };

  if (hasSupabaseConfig()) {
    try {
      const supabase = createServiceRoleClient();
      if (supabase) {
        const { data, error } = await supabase
          .from("user_preferences")
          .upsert(next)
          .select()
          .single();
        if (error) throw error;
        return data as UserPreferences;
      }
    } catch (err) {
      console.error("[store] updateUserPreferences: Supabase upsert failed, saving to demo store instead", err);
    }
  }

  memPreferences = next;
  return next;
}

export async function getKpis() {
  if (hasSupabaseConfig()) {
    try {
      const supabase = createServiceRoleClient();
      if (supabase) {
        const [{ count: articles }, { count: publishers }] = await Promise.all([
          supabase.from("news_items").select("*", { count: "exact", head: true }),
          supabase.from("publishers").select("*", { count: "exact", head: true }).eq("active", true),
        ]);
        // A production implementation would compute the remaining KPIs with
        // dedicated aggregate queries/materialized views.
        const fallback = getKpiSnapshot();
        return {
          ...fallback,
          articles_analyzed: articles ?? fallback.articles_analyzed,
          sources_monitored: publishers ?? fallback.sources_monitored,
        };
      }
    } catch (err) {
      console.error("[store] getKpis: Supabase query failed, falling back to demo data", err);
    }
  }
  return getKpiSnapshot();
}

/** Adds a freshly-analyzed story into the in-memory demo store (used by /api/ingestion/run). */
export function addDemoStory(story: FullStory) {
  memStories = [story, ...memStories];
}

export function getAllDemoStories() {
  return memStories;
}
