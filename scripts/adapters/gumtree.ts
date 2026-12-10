import * as cheerio from "cheerio";
import type { CatSourceAdapter, RawCatListing } from "../types";

const MAX_GUMTREE_FEE_AUD = 400;
const MICROCHIP_REGEX = /\b(9\d{14})\b/;
const BREEDER_KEYWORDS =
  /\b(breeder|cattery|stud|pedigree|registered\s+breeder|ancats|gccf|cfa|litter\s+available|purebred\s+kittens)\b/i;

export interface GumtreeCandidate {
  id: string;
  url: string;
  title: string;
  suburb: string;
  priceAud: number;
  description: string;
  sellerType: "private" | "breeder" | "business";
  imageUrl: string;
}

/**
 * Pure guardrail filter exported for unit testing & verification.
 * Enforces:
 * 1. Hard price cap <= $400 AUD
 * 2. Exclude breeder accounts & breeder keywords
 * 3. Require valid 15-digit NSW microchip number in listing
 */
export function passesGumtreeGuardrails(candidate: GumtreeCandidate): {
  ok: boolean;
  microchipNumber: string | null;
  reason?: string;
} {
  if (candidate.priceAud > MAX_GUMTREE_FEE_AUD || candidate.priceAud < 0) {
    return { ok: false, microchipNumber: null, reason: "Price exceeds $400 AUD cap" };
  }

  if (candidate.sellerType === "breeder" || candidate.sellerType === "business") {
    return { ok: false, microchipNumber: null, reason: "Breeder/business account excluded" };
  }

  if (
    BREEDER_KEYWORDS.test(candidate.title) ||
    BREEDER_KEYWORDS.test(candidate.description)
  ) {
    return { ok: false, microchipNumber: null, reason: "Breeder keywords detected" };
  }

  const chipMatch = candidate.description.match(MICROCHIP_REGEX);
  if (!chipMatch) {
    return {
      ok: false,
      microchipNumber: null,
      reason: "Missing 15-digit NSW microchip number",
    };
  }

  return { ok: true, microchipNumber: chipMatch[1] };
}

export class GumtreeNswAdapter implements CatSourceAdapter {
  readonly platform = "gumtree" as const;
  readonly displayName = "Gumtree NSW Community Rehomes (<= $400)";

  async fetchListings(): Promise<RawCatListing[]> {
    if (process.env.ENABLE_GUMTREE_ADAPTER === "false") {
      return [];
    }

    const url = "https://www.gumtree.com.au/s-cats-kittens/sydney/c18456l3003435";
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
      throw new Error(`Gumtree NSW HTTP ${res.status}`);
    }

    const html = await res.text();
    const $ = cheerio.load(html);
    const results: RawCatListing[] = [];

    $(".user-ad-row, article.listing").each((_, el) => {
      const row = $(el);
      const title = row.find(".user-ad-row__title, h3").first().text().trim();
      const href = row.find("a").first().attr("href") || "";
      const priceText = row.find(".user-ad-price__price, .price").first().text().trim();
      const description = row.find(".user-ad-row__description, p").first().text().trim();
      const suburb = row.find(".user-ad-row__location, .location").first().text().trim() || "Sydney";
      const imageUrl = row.find("img").first().attr("src") || "";

      const priceAud = Number(priceText.replace(/[^0-9]/g, "")) || 0;
      const canonicalUrl = href.startsWith("http")
        ? href
        : `https://www.gumtree.com.au${href}`;
      const id = canonicalUrl.split("/").filter(Boolean).pop() || title;

      const check = passesGumtreeGuardrails({
        id,
        url: canonicalUrl,
        title,
        suburb,
        priceAud,
        description,
        sellerType: "private",
        imageUrl,
      });

      if (!check.ok || !check.microchipNumber) {
        return;
      }

      results.push({
        source_platform: "gumtree",
        source_listing_id: id,
        canonical_url: canonicalUrl,
        name: title.split("-")[0].trim() || "Sydney Cat",
        suburb,
        region: "Eastern Suburbs",
        life_stage: "Adult",
        age_label: "Adult",
        breed: "Domestic Short Hair",
        coat: "Short",
        fee_aud: priceAud,
        desexed: /desexed/i.test(description),
        microchipped: true,
        vaccinated: /vaccinat/i.test(description),
        microchip_number: check.microchipNumber,
        image_url: imageUrl,
        bio_raw: description,
        seller_type: "private",
      });
    });

    return results;
  }
}
