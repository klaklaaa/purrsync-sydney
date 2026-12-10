import { chromium } from "playwright";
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
    return {
      ok: false,
      microchipNumber: null,
      reason: "Price exceeds $400 AUD cap",
    };
  }

  if (
    candidate.sellerType === "breeder" ||
    candidate.sellerType === "business"
  ) {
    return {
      ok: false,
      microchipNumber: null,
      reason: "Breeder/business account excluded",
    };
  }

  if (
    BREEDER_KEYWORDS.test(candidate.title) ||
    BREEDER_KEYWORDS.test(candidate.description)
  ) {
    return {
      ok: false,
      microchipNumber: null,
      reason: "Breeder keywords detected",
    };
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
  readonly displayName = "Gumtree NSW Community Rehomes (<= $400, Playwright)";

  async fetchListings(): Promise<RawCatListing[]> {
    if (process.env.ENABLE_GUMTREE_ADAPTER === "false") {
      return [];
    }

    const browser = await chromium.launch({ headless: true });
    try {
      const context = await browser.newContext({
        userAgent:
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        viewport: { width: 1366, height: 768 },
        locale: "en-AU",
      });

      const page = await context.newPage();
      const res = await page.goto(
        "https://www.gumtree.com.au/s-cats-kittens/sydney/c18456l3003435",
        { waitUntil: "domcontentloaded", timeout: 15000 }
      );

      if (res && res.status() === 403) {
        console.warn(
          "[gumtree] HTTP 403 from Gumtree WAF on this IP; skipping live Gumtree scrape."
        );
        return [];
      }

      // Polite delay
      await page.waitForTimeout(1500);

      const rawRows = await page.evaluate(() => {
        const rows = Array.from(
          document.querySelectorAll(".user-ad-row, article.listing")
        );
        return rows.map((row) => ({
          title:
            row.querySelector(".user-ad-row__title, h3")?.textContent?.trim() ||
            "",
          href: row.querySelector("a")?.getAttribute("href") || "",
          priceText:
            row
              .querySelector(".user-ad-price__price, .price")
              ?.textContent?.trim() || "",
          description:
            row
              .querySelector(".user-ad-row__description, p")
              ?.textContent?.trim() || "",
          suburb:
            row
              .querySelector(".user-ad-row__location, .location")
              ?.textContent?.trim() || "Sydney",
          imageUrl: row.querySelector("img")?.getAttribute("src") || "",
        }));
      });

      const results: RawCatListing[] = [];
      for (const row of rawRows) {
        if (!row.title || !row.href) continue;

        const priceAud = Number(row.priceText.replace(/[^0-9]/g, "")) || 0;
        const canonicalUrl = row.href.startsWith("http")
          ? row.href
          : `https://www.gumtree.com.au${row.href}`;
        const id = canonicalUrl.split("/").filter(Boolean).pop() || row.title;

        const check = passesGumtreeGuardrails({
          id,
          url: canonicalUrl,
          title: row.title,
          suburb: row.suburb,
          priceAud,
          description: row.description,
          sellerType: "private",
          imageUrl: row.imageUrl,
        });

        if (!check.ok || !check.microchipNumber) continue;

        results.push({
          source_platform: "gumtree",
          source_listing_id: id,
          canonical_url: canonicalUrl,
          name: row.title.split("-")[0].trim() || "Sydney Cat",
          suburb: row.suburb,
          region: "Eastern Suburbs",
          life_stage: "Adult",
          age_label: "Adult",
          breed: "Domestic Short Hair",
          coat: "Short",
          fee_aud: priceAud,
          desexed: /desexed/i.test(row.description),
          microchipped: true,
          vaccinated: /vaccinat/i.test(row.description),
          microchip_number: check.microchipNumber,
          image_url: row.imageUrl,
          bio_raw: row.description,
          seller_type: "private",
        });
      }

      return results;
    } finally {
      await browser.close();
    }
  }
}
