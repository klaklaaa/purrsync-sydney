import * as cheerio from "cheerio";
import type { CatSourceAdapter, RawCatListing } from "../types";
import type { CoatLength, LifeStage } from "../../src/types/cat";

const POLITE_DELAY_MS = 450;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function inferLifeStage(ageText: string): LifeStage {
  const lower = ageText.toLowerCase();
  if (lower.includes("week") || lower.includes("kitten")) return "Kitten";
  const monthMatch = lower.match(/(\d+)\s*month/);
  if (monthMatch) {
    const months = Number(monthMatch[1]);
    return months < 12 ? "Kitten" : "Juvenile";
  }
  const yearMatch = lower.match(/(\d+(?:\.\d+)?)\s*year/);
  if (yearMatch) {
    const yrs = Number(yearMatch[1]);
    if (yrs < 1) return "Kitten";
    if (yrs < 2) return "Juvenile";
    if (yrs >= 8) return "Senior";
    return "Adult";
  }
  return "Adult";
}

function inferCoat(breed: string): CoatLength {
  const b = breed.toLowerCase();
  if (b.includes("dlh") || b.includes("long")) return "Long";
  if (b.includes("dmh") || b.includes("medium")) return "Medium";
  return "Short";
}

export class CpsNswAdapter implements CatSourceAdapter {
  readonly platform = "cpsnsw" as const;
  readonly displayName = "Cat Protection Society of NSW (Newtown)";

  async fetchListings(): Promise<RawCatListing[]> {
    const listUrl = "https://catprotection.org.au/cats-for-adoption/";
    const headers = {
      "User-Agent":
        process.env.INGEST_USER_AGENT ||
        "PurrSyncSydney/1.0 (+https://purrsync.sydney)",
      Accept: "text/html",
    };

    const res = await fetch(listUrl, {
      headers,
      signal: AbortSignal.timeout(12000),
    });

    if (!res.ok) {
      throw new Error(`CPS NSW HTTP ${res.status}`);
    }

    const html = await res.text();
    const $ = cheerio.load(html);
    const candidates: Array<{
      name: string;
      url: string;
      breed: string;
      img: string;
    }> = [];

    $("a.btn-detail[href*='/cat/']").each((_, el) => {
      const link = $(el);
      const href = link.attr("href") || "";
      const info = link.closest(".info");
      const card = info.parent();

      let rawName = "";
      let rawBreed = "Domestic Short Hair";

      info.find(".item").each((__, itemEl) => {
        const text = $(itemEl).text().trim();
        if (text.startsWith("Name:")) {
          rawName = text.replace(/^Name:\s*/i, "").trim();
        } else if (text.startsWith("Breed:")) {
          rawBreed = text.replace(/^Breed:\s*/i, "").trim() || rawBreed;
        }
      });

      if (!rawName || !href) return;
      if (/adopted|on hold|kittens!/i.test(rawName)) return;

      const lazyImg = card.find("img[data-src]").attr("data-src") || "";
      const noscriptHtml = card.find("noscript").html() || "";
      const noscriptMatch = noscriptHtml.match(/src="([^"]+)"/);
      const img = lazyImg || (noscriptMatch ? noscriptMatch[1] : "");

      const canonicalUrl = href.startsWith("http")
        ? href
        : `https://catprotection.org.au${href}`;

      candidates.push({
        name: rawName,
        url: canonicalUrl,
        breed: rawBreed === "DSH" ? "Domestic Short Hair" : rawBreed,
        img,
      });
    });

    const results: RawCatListing[] = [];
    for (const c of candidates.slice(0, 12)) {
      await sleep(POLITE_DELAY_MS);
      try {
        const detailRes = await fetch(c.url, {
          headers,
          signal: AbortSignal.timeout(10000),
        });
        if (!detailRes.ok) continue;

        const dHtml = await detailRes.text();
        const $d = cheerio.load(dHtml);
        $d("script, style, nav, header, footer").remove();
        const bodyText = $d("body").text().replace(/\s+/g, " ");

        const ageMatch = bodyText.match(/Age:\s*([^B]+?)(?=Breed:|Home:|$)/i);
        const ageLabel = ageMatch
          ? ageMatch[1].replace(/\(est\)/i, "").trim()
          : "Adult";

        const homeMatch = bodyText.match(/Home:\s*(.+?)(?=Temperament:|Microchip:|$)/i);
        const tempMatch = bodyText.match(/Temperament:\s*(.+?)(?=Microchip:|Adoption|More cats|$)/i);
        const bioParts = [
          tempMatch ? tempMatch[1].trim() : "",
          homeMatch ? `Home: ${homeMatch[1].trim()}` : "",
        ].filter(Boolean);

        const chipMatch = bodyText.match(/\b(9\d{14})\b/);
        const slug = c.url.split("/").filter(Boolean).pop() || c.name.toLowerCase();
        const lifeStage = inferLifeStage(ageLabel);

        results.push({
          source_platform: "cpsnsw",
          source_listing_id: `cps-${slug}`,
          canonical_url: c.url,
          name: c.name,
          suburb: "Newtown",
          region: "Inner West",
          life_stage: lifeStage,
          age_label: ageLabel.slice(0, 24),
          breed: c.breed,
          coat: inferCoat(c.breed),
          fee_aud: lifeStage === "Kitten" ? 250 : lifeStage === "Senior" ? 120 : 195,
          desexed: true,
          microchipped: true,
          vaccinated: true,
          microchip_number: chipMatch ? chipMatch[1] : null,
          image_url:
            c.img ||
            "https://catprotection.org.au/wp-content/uploads/2026/12/Rowena_C44330_forweb.jpg",
          bio_raw:
            bioParts.join("\n\n") ||
            `${c.name} is available for adoption at Cat Protection Society NSW in Newtown.`,
          seller_type: "rescue",
        });
      } catch (err) {
        console.warn(`[cpsnsw] Skipping ${c.name}:`, err instanceof Error ? err.message : err);
      }
    }

    return results;
  }
}
