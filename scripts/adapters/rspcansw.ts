import * as cheerio from "cheerio";
import type { CatSourceAdapter, RawCatListing } from "../types";

const POLITE_DELAY_MS = 800;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class RspcaNswAdapter implements CatSourceAdapter {
  readonly platform = "rspcansw" as const;
  readonly displayName = "RSPCA NSW";

  async fetchListings(): Promise<RawCatListing[]> {
    const url = "https://www.rspcansw.org.au/adopt/cats/";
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
      throw new Error(`RSPCA NSW HTTP ${res.status}`);
    }

    const html = await res.text();
    const $ = cheerio.load(html);
    const results: RawCatListing[] = [];

    $(".animal-card, .adopt-card").each((_, el) => {
      const card = $(el);
      const name = card.find("h2, h3, .animal-name").first().text().trim();
      const href = card.find("a").first().attr("href");
      const img = card.find("img").first().attr("src") || "";
      const location = card.find(".location, .shelter").first().text().trim();
      const bio = card.find("p, .summary").first().text().trim();

      if (!name || !href) return;

      const canonicalUrl = href.startsWith("http")
        ? href
        : `https://www.rspcansw.org.au${href}`;
      const listingId = canonicalUrl.split("/").filter(Boolean).pop() || name;

      results.push({
        source_platform: "rspcansw",
        source_listing_id: listingId,
        canonical_url: canonicalUrl,
        name,
        suburb: location || "Yagoona",
        region: "Western Sydney",
        life_stage: "Adult",
        age_label: "Adult",
        breed: "Domestic Short Hair",
        coat: "Short",
        fee_aud: 180,
        desexed: true,
        microchipped: true,
        vaccinated: true,
        microchip_number: null,
        image_url: img,
        bio_raw: bio || `${name} is available for adoption via RSPCA NSW.`,
        seller_type: "rescue",
      });
    });

    await sleep(POLITE_DELAY_MS);
    return results;
  }
}
