import { getSupabaseAdminClient } from "../src/lib/supabase";
import { SEED_CATS } from "../src/data/seedCats";
import { CpsNswAdapter } from "./adapters/cpsnsw";
import { RspcaNswAdapter } from "./adapters/rspcansw";
import { BarcAdapter } from "./adapters/barc";
import { CampbelltownAdapter } from "./adapters/campbelltown";
import { normaliseBioWithGemini } from "./lib/gemini";
import type { CatSourceAdapter, RawCatListing } from "./types";

const ADAPTER_TIMEOUT_MS = 90_000;

const ADAPTERS: CatSourceAdapter[] = [
  new CpsNswAdapter(),
  new RspcaNswAdapter(),
  new BarcAdapter(),
  new CampbelltownAdapter(),
];

async function seedDatabase() {
  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    console.error(
      "[seed] Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY. Exiting."
    );
    process.exit(1);
  }

  console.log(`\n[seed] Upserting ${SEED_CATS.length} curated Greater Sydney cats...`);
  let upserted = 0;
  let skipped = 0;

  for (const cat of SEED_CATS) {
    const { error } = await supabase.from("cats").upsert(
      {
        source_platform: cat.source_platform,
        source_listing_id: cat.source_listing_id,
        canonical_url: cat.canonical_url,
        name: cat.name,
        suburb: cat.suburb,
        region: cat.region,
        life_stage: cat.life_stage,
        age_label: cat.age_label,
        breed: cat.breed,
        coat: cat.coat,
        fee_aud: cat.fee_aud,
        desexed: cat.desexed,
        microchipped: cat.microchipped,
        vaccinated: cat.vaccinated,
        microchip_number: cat.microchip_number,
        image_url: cat.image_url,
        bio_raw: cat.bio_raw,
        archetype: cat.archetype,
        quirk: cat.quirk,
        traits_json: cat.traits_json,
        status: cat.status,
        last_verified_at: new Date().toISOString(),
      },
      { onConflict: "source_platform,source_listing_id", ignoreDuplicates: true }
    );

    if (error) {
      console.warn(`[seed] Failed ${cat.name}:`, error.message);
      skipped++;
    } else {
      upserted++;
    }
  }

  await supabase.from("sync_logs").insert({
    platform: "seed",
    finished_at: new Date().toISOString(),
    status: "completed",
    fetched_count: SEED_CATS.length,
    upserted_count: upserted,
    skipped_count: skipped,
  });

  console.log(`[seed] Completed: upserted=${upserted}, skipped=${skipped}`);
}

async function fetchListingsWithTimeout(
  adapter: CatSourceAdapter,
  timeoutMs = ADAPTER_TIMEOUT_MS
): Promise<RawCatListing[]> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      adapter.fetchListings(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(
            new Error(
              `Adapter ${adapter.platform} timed out after ${Math.round(timeoutMs / 1000)}s`
            )
          );
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function backfillTldr() {
  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    console.error(
      "[backfill] Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY. Exiting."
    );
    process.exit(1);
  }

  const { data: rows, error } = await supabase
    .from("cats")
    .select("id, name, bio_raw, traits_json")
    .eq("status", "available");

  if (error || !rows) {
    console.error("[backfill] Failed to fetch cats:", error?.message);
    process.exit(1);
  }

  let updated = 0;
  let skipped = 0;

  for (const row of rows) {
    const existingTraits = (row.traits_json || {}) as Record<string, unknown>;
    if (existingTraits.tldr_summary) {
      skipped++;
      continue;
    }

    const normalised = await normaliseBioWithGemini(row.name, row.bio_raw);
    const mergedTraits = {
      ...existingTraits,
      tldr_summary: normalised.traits.tldr_summary,
    };

    const { error: upErr } = await supabase
      .from("cats")
      .update({ traits_json: mergedTraits })
      .eq("id", row.id);

    if (upErr) {
      console.warn(`[backfill] Failed ${row.name}:`, upErr.message);
    } else {
      updated++;
      console.log(`[backfill] Generated tldr_summary for ${row.name}`);
    }
  }

  console.log(`[backfill] Done: updated=${updated}, skipped=${skipped}`);
}

async function renormaliseTraits() {
  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    console.error(
      "[renormalise] Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY. Exiting."
    );
    process.exit(1);
  }

  const { data: rows, error } = await supabase
    .from("cats")
    .select("id, name, bio_raw, archetype, quirk, traits_json")
    .order("name");

  if (error || !rows) {
    console.error("[renormalise] Failed to fetch cats:", error?.message);
    process.exit(1);
  }

  let updated = 0;

  for (const row of rows) {
    const existingTraits = (row.traits_json || {}) as Record<string, unknown>;
    const normalised = await normaliseBioWithGemini(row.name, row.bio_raw);

    // Preserve existing grounded tldr_summary / archetype / quirk if Gemini fell back due to rate limiting
    const usedHeuristicFallback =
      normalised.quirk === "Listed for adoption in Greater Sydney.";
    const existingTldr = existingTraits.tldr_summary as
      | { vibe?: string; ideal_home?: string; care_notes?: string }
      | undefined;
    const hasGroundedExistingTldr =
      Boolean(existingTldr?.vibe) &&
      existingTldr?.vibe !== "Described as affectionate in the shelter listing" &&
      existingTldr?.vibe !== "Shy at first; needs time to settle in";

    const nextTraits = {
      ...existingTraits,
      energy: usedHeuristicFallback && existingTraits.energy
        ? existingTraits.energy
        : normalised.traits.energy,
      vibe: usedHeuristicFallback && existingTraits.vibe
        ? existingTraits.vibe
        : normalised.traits.vibe,
      tlc_level: usedHeuristicFallback && existingTraits.tlc_level
        ? existingTraits.tlc_level
        : normalised.traits.tlc_level,
      kid_friendly: normalised.traits.kid_friendly,
      cat_friendly: normalised.traits.cat_friendly,
      dog_friendly: normalised.traits.dog_friendly,
      indoor_only: normalised.traits.indoor_only,
      fiv_positive: normalised.traits.fiv_positive,
      bonded_pair: normalised.traits.bonded_pair,
      good_to_know: normalised.traits.good_to_know ?? [],
      tldr_summary:
        usedHeuristicFallback && hasGroundedExistingTldr
          ? existingTldr
          : normalised.traits.tldr_summary,
    };

    const { error: upErr } = await supabase
      .from("cats")
      .update({
        archetype:
          usedHeuristicFallback && row.archetype
            ? row.archetype
            : normalised.archetype,
        quirk:
          usedHeuristicFallback && row.quirk ? row.quirk : normalised.quirk,
        traits_json: nextTraits,
      })
      .eq("id", row.id);

    if (upErr) {
      console.warn(`[renormalise] Failed ${row.name}:`, upErr.message);
    } else {
      updated++;
      console.log(
        `[renormalise] ${row.name}: good_to_know=${JSON.stringify(
          nextTraits.good_to_know
        )}`
      );
    }
  }

  console.log(`[renormalise] Done: updated=${updated}/${rows.length}`);
}

async function runIngest() {
  const args = process.argv.slice(2);
  if (args.includes("--seed")) {
    await seedDatabase();
    return;
  }
  if (args.includes("--backfill-tldr")) {
    await backfillTldr();
    return;
  }
  if (args.includes("--renormalise-traits")) {
    await renormaliseTraits();
    return;
  }

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    console.error(
      "[ingest] Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY. Exiting."
    );
    process.exit(1);
  }

  const platformArg = args
    .find((arg) => arg.startsWith("--platform="))
    ?.split("=")[1];
  const adaptersToRun = platformArg
    ? ADAPTERS.filter((a) => a.platform === platformArg)
    : ADAPTERS;

  let totalUpserted = 0;

  for (const adapter of adaptersToRun) {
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
      const rawListings = await fetchListingsWithTimeout(adapter);
      fetchedCount = rawListings.length;
      console.log(
        `[ingest] Fetched ${fetchedCount} listings from ${adapter.platform}`
      );

      // Load existing rows for this platform so unchanged bios skip Gemini
      const { data: existingRows } = await supabase
        .from("cats")
        .select("source_listing_id, bio_raw, archetype, quirk, traits_json")
        .eq("source_platform", adapter.platform);

      const existingMap = new Map<
        string,
        {
          bio_raw: string;
          archetype: string;
          quirk: string;
          traits_json: Record<string, unknown>;
        }
      >();
      for (const row of existingRows || []) {
        existingMap.set(row.source_listing_id, {
          bio_raw: row.bio_raw,
          archetype: row.archetype,
          quirk: row.quirk,
          traits_json: (row.traits_json || {}) as Record<string, unknown>,
        });
      }

      for (const raw of rawListings) {
        try {
          const existing = existingMap.get(raw.source_listing_id);
          const hasUnchangedBio =
            existing &&
            existing.bio_raw === raw.bio_raw &&
            Boolean(existing.traits_json?.tldr_summary) &&
            Array.isArray(existing.traits_json?.good_to_know);

          const normalised = hasUnchangedBio
            ? {
                archetype: existing.archetype,
                quirk: existing.quirk,
                traits: existing.traits_json,
              }
            : await normaliseBioWithGemini(raw.name, raw.bio_raw);

          if (hasUnchangedBio) {
            console.log(`[ingest] Reused cached summary for ${raw.name}`);
          }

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
            console.warn(
              `[ingest] Upsert skipped for ${raw.name}:`,
              error.message
            );
            skippedCount++;
          } else {
            upsertedCount++;
            totalUpserted++;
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

  if (totalUpserted === 0) {
    const { count, error: countErr } = await supabase
      .from("cats")
      .select("id", { count: "exact", head: true });

    if (countErr || (count ?? 0) > 0) {
      console.warn(
        `\n[ingest] Live adapters upserted 0 listings; keeping existing catalogue (${count ?? "unknown"} rows) untouched.`
      );
    } else {
      console.log(
        "\n[ingest] Live adapters returned 0 listings and catalogue is empty; running initial seed..."
      );
      await seedDatabase();
    }
  }
}

runIngest();
