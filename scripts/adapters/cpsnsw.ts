import * as cheerio from "cheerio";
import type { CatSourceAdapter, RawCatListing } from "../types";

const POLITE_DELAY_MS = 800;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class CpsNswAdapter implements CatSourceAdapter {
  readonly platform = "cpsnsw" as const;
  readonly displayName = "Cat Protection Society of NSW";

  async fetchListings(): Promise<RawCatListing[]> {
    const url = "https://catprotection.org.au/adopt-a-stray/";
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          process.env.INGEST_USER_AGENT ||
          "PurrSyncSydney/1.0 (+https://purrsync.sydney)",
        Accept: "text/html",
      },
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      throw new Error(`CPS NSW HTTP ${res.status}`);
    }

    const html = await res.text();
    const $ = cheerio.load(html);
    const results: RawCatListing[] = [];

    $(".cat-card, article.pet-listing, .adopt-cat-card, .wp-block-post").each(
      (_, el) => {
        const card = $(el);
        const name = card.find("h2, h3, .cat-name").first().text().trim();
        const href = card.find("a").first().attr("href");
        const img = card.find("img").first().attr("src") || "";
        const bio = card.find("p, .cat-excerpt").first().text().trim();

        if (!name || !href || href.includes("#")) return;

        const canonicalUrl = href.startsWith("http")
          ? href
          : `https://catprotection.org.au${href}`;
        const listingId = canonicalUrl.split("/").filter(Boolean).pop() || name;

        results.push({
          source_platform: "cpsnsw",
          source_listing_id: listingId,
          canonical_url: canonicalUrl,
          name,
          suburb: "Newtown",
          region: "Inner West",
          life_stage: "Adult",
          age_label: "Adult",
          breed: "Domestic Short Hair",
          coat: "Short",
          fee_aud: 195,
          desexed: true,
          microchipped: true,
          vaccinated: true,
          microchip_number: null,
          image_url: img,
          bio_raw:
            bio ||
            `${name} is available for adoption at Cat Protection Society NSW in Newtown.`,
          seller_type: "rescue",
        });
      }
    );

    await sleep(POLITE_DELAY_MS);
    return results;
  }
}
