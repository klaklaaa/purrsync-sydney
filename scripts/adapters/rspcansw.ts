import { chromium } from "playwright";
import type { CatSourceAdapter, RawCatListing } from "../types";

export class RspcaNswAdapter implements CatSourceAdapter {
  readonly platform = "rspcansw" as const;
  readonly displayName = "RSPCA NSW (Playwright)";

  async fetchListings(): Promise<RawCatListing[]> {
    const browser = await chromium.launch({ headless: true });
    try {
      const context = await browser.newContext({
        userAgent:
          process.env.INGEST_USER_AGENT ||
          "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        viewport: { width: 1280, height: 800 },
      });
      const page = await context.newPage();

      await page.goto("https://www.rspcansw.org.au/adopt/cats/", {
        waitUntil: "networkidle",
        timeout: 15000,
      });

      // Wait briefly for client-side adoption grid if present
      await page.waitForTimeout(1500);

      const items = await page.evaluate(() => {
        const cards = Array.from(
          document.querySelectorAll(
            ".animal-card, .adopt-card, article[data-animal-id], .pet-card"
          )
        );
        return cards.map((card) => {
          const name =
            card.querySelector("h2, h3, .animal-name")?.textContent?.trim() ||
            "";
          const link = card.querySelector("a")?.getAttribute("href") || "";
          const img = card.querySelector("img")?.getAttribute("src") || "";
          const location =
            card.querySelector(".location, .shelter")?.textContent?.trim() ||
            "Yagoona";
          const bio =
            card.querySelector("p, .summary")?.textContent?.trim() || "";
          return { name, link, img, location, bio };
        });
      });

      return items
        .filter((i) => i.name && i.link)
        .map((i) => {
          const canonicalUrl = i.link.startsWith("http")
            ? i.link
            : `https://www.rspcansw.org.au${i.link}`;
          const listingId =
            canonicalUrl.split("/").filter(Boolean).pop() || i.name;

          return {
            source_platform: "rspcansw" as const,
            source_listing_id: listingId,
            canonical_url: canonicalUrl,
            name: i.name,
            suburb: i.location || "Yagoona",
            region: "Western Sydney" as const,
            life_stage: "Adult" as const,
            age_label: "Adult",
            breed: "Domestic Short Hair",
            coat: "Short" as const,
            fee_aud: 180,
            desexed: true,
            microchipped: true,
            vaccinated: true,
            microchip_number: null,
            image_url: i.img,
            bio_raw:
              i.bio || `${i.name} is available for adoption via RSPCA NSW.`,
            seller_type: "rescue" as const,
          };
        });
    } finally {
      await browser.close();
    }
  }
}
