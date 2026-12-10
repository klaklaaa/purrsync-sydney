import "dotenv/config";
import { getSupabaseAdminClient } from "../src/lib/supabase";
import { PetRescueAdapter } from "./adapters/petrescue";
import { CpsNswAdapter } from "./adapters/cpsnsw";
import { RspcaNswAdapter } from "./adapters/rspcansw";
import { GumtreeNswAdapter } from "./adapters/gumtree";
import { normaliseBioWithGemini } from "./lib/gemini";
import type { CatSourceAdapter } from "./types";

const ADAPTERS: CatSourceAdapter[] = [
  new PetRescueAdapter(),
  new CpsNswAdapter(),
  new RspcaNswAdapter(),
  new GumtreeNswAdapter(),
];

async function runIngest() {
  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    console.error(
      "[ingest] Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Exiting."
    );
    process.exit(1);
  }

  for (const adapter of ADAPTERS) {
    console.log(`\n[ingest] Starting ${adapter.displayName}...`);

    const { data: logRow } = await supabase
      .from("sync_logs")
      .insert({
        platform: adapter.platform,
        status: "running",
      })
      .select("id")
      .single();

    let fetchedCount = 0;
    let upsertedCount = 0;
    let skippedCount = 0;

    try {
      const rawListings = await adapter.fetchListings();
      fetchedCount = rawListings.length;
      console.log(`[ingest] Fetched ${fetchedCount} listings from ${adapter.platform}`);

      for (const raw of rawListings) {
        try {
          const normalised = await normaliseBioWithGemini(raw.name, raw.bio_raw);

          const { error } = await supabase.from("cats").upsert(
            {
              source_platform: raw.source_platform,
              source_listing_id: raw.source_listing_id,
              canonical_url: raw.canonical_url,
              name: raw.name,
              suburb: raw.suburb,
              region: raw.region,
              life_stage: raw.life_stage,
              age_label: raw.age_label,
              breed: raw.breed,
              coat: raw.coat,
              fee_aud: raw.fee_aud,
              desexed: raw.desexed,
              microchipped: raw.microchipped,
              vaccinated: raw.vaccinated,
              microchip_number: raw.microchip_number,
              image_url: raw.image_url,
              bio_raw: raw.bio_raw,
              archetype: normalised.archetype,
              quirk: normalised.quirk,
              traits_json: normalised.traits,
              status: "available",
              last_verified_at: new Date().toISOString(),
            },
            { onConflict: "source_platform,source_listing_id" }
          );

          if (error) {
            console.warn(`[ingest] Upsert skipped for ${raw.name}:`, error.message);
            skippedCount++;
          } else {
            upsertedCount++;
          }
        } catch (itemErr) {
          console.warn(`[ingest] Failed normalising ${raw.name}:`, itemErr);
          skippedCount++;
        }
      }

      if (logRow?.id) {
        await supabase
          .from("sync_logs")
          .update({
            finished_at: new Date().toISOString(),
            status: "completed",
            fetched_count: fetchedCount,
            upserted_count: upsertedCount,
            skipped_count: skippedCount,
          })
          .eq("id", logRow.id);
      }

      console.log(
        `[ingest] Finished ${adapter.platform}: upserted=${upsertedCount}, skipped=${skippedCount}`
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`[ingest] Adapter ${adapter.platform} failed:`, message);

      if (logRow?.id) {
        await supabase
          .from("sync_logs")
          .update({
            finished_at: new Date().toISOString(),
            status: "failed",
            fetched_count: fetchedCount,
            upserted_count: upsertedCount,
            skipped_count: skippedCount,
            error_message: message,
          })
          .eq("id", logRow.id);
      }
    }
  }
}

runIngest();
