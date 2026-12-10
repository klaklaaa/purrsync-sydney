import * as cheerio from "cheerio";
import { chromium } from "playwright";
import type { CatSourceAdapter, RawCatListing } from "../types";
import type { LifeStage, SydneyRegion } from "../../src/types/cat";

function mapSydneyRegion(location: string): {
  suburb: string;
  region: SydneyRegion;
} {
  const loc = location.toLowerCase();
  if (loc.includes("rouse hill")) return { suburb: "Rouse Hill", region: "Hills District" };
  if (loc.includes("yagoona") || loc.includes("sydney"))
    return { suburb: "Yagoona", region: "Western Sydney" };
  if (loc.includes("blue mountains") || loc.includes("katoomba"))
    return { suburb: "Katoomba", region: "Western Sydney" };
  if (loc.includes("illawarra") || loc.includes("wollongong"))
    return { suburb: "Unanderra", region: "South Sydney & St George" };
  return { suburb: location || "Yagoona", region: "Western Sydney" };
}

function inferLifeStage(text: string): { stage: LifeStage; label: string } {
  const m = text.match(/(\d+)\s*(years?|yrs?|months?|mos?|weeks?|wks?)/i);
  if (!m) return { stage: "Adult", label: "Adult" };
  const val = Number(m[1]);
  const unit = m[2].toLowerCase();
  if (unit.startsWith("week") || unit.startsWith("wk")) {
    return { stage: "Kitten", label: `${val} wks` };
  }
  if (unit.startsWith("month") || unit.startsWith("mo")) {
    return {
      stage: val < 12 ? "Kitten" : "Juvenile",
      label: `${val} mos`,
    };
  }
  return {
    stage: val < 2 ? "Juvenile" : val >= 8 ? "Senior" : "Adult",
    label: `${val} yrs`,
  };
}

export class RspcaNswAdapter implements CatSourceAdapter {
  readonly platform = "rspcansw" as const;
  readonly displayName = "RSPCA NSW (Adopt-a-Pet Playwright)";

  async fetchListings(): Promise<RawCatListing[]> {
    const browser = await chromium.launch({ headless: true });
    try {
      const context = await browser.newContext({
        userAgent:
          process.env.INGEST_USER_AGENT ||
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        viewport: { width: 1366, height: 768 },
        locale: "en-AU",
      });
      const page = await context.newPage();

      await page.goto(
        "https://adoptapet.com.au/search?animal_type=custom-mapping-2&state=2",
        { waitUntil: "networkidle", timeout: 25000 }
      );
      await page.waitForTimeout(1500);

      const candidates = await page.evaluate(() => {
        const links = Array.from(document.querySelectorAll('a[href*="/pet/"]'));
        const seen = new Set<string>();
        const out: Array<{ href: string; text: string; img: string }> = [];
        for (const a of links) {
          const href = a.getAttribute("href") || "";
          if (!href || seen.has(href)) continue;
          seen.add(href);
          const img =
            a.querySelector("img")?.getAttribute("src") ||
            a.closest("div")?.querySelector("img")?.getAttribute("src") ||
            "";
          out.push({
            href,
            text: a.textContent?.replace(/\s+/g, " ").trim() || "",
            img,
          });
        }
        return out.slice(0, 10);
      });

      const results: RawCatListing[] = [];
      for (const item of candidates) {
        const canonicalUrl = item.href.startsWith("http")
          ? item.href
          : `https://adoptapet.com.au${item.href}`;
        const listingId = canonicalUrl.split("/").filter(Boolean).pop() || item.text;
        const name = item.text.split(" - ")[0].trim() || "Sydney Cat";

        try {
          const dRes = await fetch(canonicalUrl, {
            signal: AbortSignal.timeout(10000),
          });
          if (!dRes.ok) continue;
          const dHtml = await dRes.text();
          const $d = cheerio.load(dHtml);
          $d("script, style, nav, header, footer").remove();
          const bodyText = $d("body").text().replace(/\s+/g, " ");

          const aboutIdx = bodyText.indexOf(`About ${name}`);
          const bioRaw =
            aboutIdx !== -1
              ? bodyText.slice(aboutIdx + `About ${name}`.length, aboutIdx + 650).trim()
              : `${name} is available for adoption via RSPCA NSW.`;

          const shelterMatch = bodyText.match(
            /(Sydney Shelter|Yagoona|Rouse Hill|Blue Mountains|Illawarra|Hunter|Coffs Harbour)/i
          );
          const { suburb, region } = mapSydneyRegion(
            shelterMatch ? shelterMatch[1] : "Yagoona"
          );
          const { stage, label } = inferLifeStage(bodyText);
          const chipMatch = bodyText.match(/\b(9\d{14})\b/);
          const hasPhoto =
            item.img && !item.img.includes("noPhotoFound.png")
              ? item.img
              : "https://images.unsplash.com/photo-1519052537078-e6302a4968d4?auto=format&fit=crop&w=800&q=80";

          results.push({
            source_platform: "rspcansw",
            source_listing_id: listingId,
            canonical_url: canonicalUrl,
            name,
            suburb,
            region,
            life_stage: stage,
            age_label: label,
            breed: item.text.includes("Domestic Medium")
              ? "Domestic Medium Hair"
              : item.text.includes("Domestic Long")
                ? "Domestic Long Hair"
                : "Domestic Short Hair",
            coat: item.text.includes("Long")
              ? "Long"
              : item.text.includes("Medium")
                ? "Medium"
                : "Short",
            fee_aud: stage === "Kitten" ? 250 : stage === "Senior" ? 95 : 180,
            desexed: true,
            microchipped: true,
            vaccinated: true,
            microchip_number: chipMatch ? chipMatch[1] : null,
            image_url: hasPhoto,
            bio_raw: bioRaw,
            seller_type: "rescue",
          });
        } catch (err) {
          console.warn(`[rspcansw] Skipping ${name}:`, err instanceof Error ? err.message : err);
        }
      }

      return results;
    } finally {
      await browser.close();
    }
  }
}
