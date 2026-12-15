import { getSupabaseAdminClient, getSupabaseAnonClient } from "@/lib/supabase";
import { mapSupabaseCatToUiCat, PROTOTYPE_CATS } from "@/data/seedCats";
import type { Cat, UiCat } from "@/types/cat";

interface SyncLogRow {
  status: string;
  finished_at: string | null;
  started_at: string;
  error_message: string | null;
}

export function formatSyncFreshness(row: SyncLogRow | null): string {
  if (!row || row.status !== "completed" || row.error_message || !row.finished_at) {
    return "Last check unavailable";
  }

  const ms = new Date(row.finished_at).getTime();
  if (Number.isNaN(ms)) {
    return "Last check unavailable";
  }

  const elapsedHours = Math.max(0, (Date.now() - ms) / 3600000);
  if (elapsedHours < 1) {
    return "< 1 hr ago";
  }

  const wholeHours = Math.min(12, Math.floor(elapsedHours));
  return wholeHours === 1 ? "1 hr ago" : `${wholeHours} hrs ago`;
}

async function getLatestSyncFreshness(): Promise<string> {
  const admin = getSupabaseAdminClient() || getSupabaseAnonClient();
  if (!admin) return "Last check unavailable";

  // Check if the very latest run failed/errored
  const { data: latestAny, error: latestErr } = await admin
    .from("sync_logs")
    .select("status, error_message")
    .order("started_at", { ascending: false })
    .limit(1);

  if (latestErr || !latestAny || latestAny.length === 0) {
    return "Last check unavailable";
  }

  if (latestAny[0].status === "failed" || latestAny[0].error_message) {
    return "Last check unavailable";
  }

  // Use the most recent completed sync_logs entry ordered by finished_at
  const { data, error } = await admin
    .from("sync_logs")
    .select("status, finished_at, started_at, error_message")
    .eq("status", "completed")
    .not("finished_at", "is", null)
    .order("finished_at", { ascending: false })
    .limit(1);

  if (error || !data || data.length === 0) {
    return "Last check unavailable";
  }

  return formatSyncFreshness(data[0] as SyncLogRow);
}

export async function getDirectoryCats(): Promise<{
  cats: UiCat[];
  source: "supabase" | "prototype_fallback";
  freshnessLabel: string;
}> {
  const supabase = getSupabaseAnonClient();
  if (!supabase) {
    return {
      cats: PROTOTYPE_CATS,
      source: "prototype_fallback",
      freshnessLabel: "Last check unavailable",
    };
  }

  const [catsRes, freshnessLabel] = await Promise.all([
    supabase
      .from("cats")
      .select("*")
      .eq("status", "available")
      .order("last_verified_at", { ascending: false })
      .limit(200),
    getLatestSyncFreshness(),
  ]);

  if (catsRes.error || !catsRes.data || catsRes.data.length === 0) {
    if (catsRes.error) {
      console.warn(
        "[getDirectoryCats] Falling back to prototype cats:",
        catsRes.error.message
      );
    }
    return {
      cats: PROTOTYPE_CATS,
      source: "prototype_fallback",
      freshnessLabel,
    };
  }

  return {
    cats: (catsRes.data as Cat[]).map(mapSupabaseCatToUiCat),
    source: "supabase",
    freshnessLabel,
  };
}
