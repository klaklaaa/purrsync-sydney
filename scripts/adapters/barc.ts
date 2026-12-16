import * as cheerio from "cheerio";
import type { CatSourceAdapter, RawCatListing } from "../types";
import type { CoatLength, LifeStage } from "../../src/types/cat";

const BASE_URL = "https://www.thebarc.com.au";
const LIST_URL = `${BASE_URL}/Adopt/Meet-our-animals-for-adoption`;
const POLITE_DELAY_MS = 450;
const MAX_PAGES = 2;
const MAX_CATS = 15;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function resolveBarcUrl(href: string): string {
  if (!href) return LIST_URL;
  if (href.startsWith("http")) return href;
  return `${BASE_URL}${href.startsWith("/") ? "" : "/"}${href}`;
}

function inferLifeStage(ageText: string): { stage: LifeStage; label: string } {
  const lower = ageText.toLowerCase();
  const cleanLabel = ageText
    .replace(/^(adult|junior|juvenile|kitten|senior)\s+/i, "")
    .replace(/\s*[–—-]\s*/g, "–")
    .trim();

  if (lower.includes("kitten") || lower.includes("week") || /\bw\b/.test(lower)) {
    return { stage: "Kitten", label: (cleanLabel || "Kitten").slice(0, 24) };
  }
  if (lower.includes("junior") || lower.includes("juvenile")) {
    return { stage: "Juvenile", label: (cleanLabel || "Juvenile").slice(0, 24) };
  }

  const yearMatch = lower.match(/(\d+)\s*y/);
  if (yearMatch && Number(yearMatch[1]) >= 8) {
    return { stage: "Senior", label: (cleanLabel || "Senior").slice(0, 24) };
  }
  if (lower.includes("senior")) {
    return { stage: "Senior", label: (cleanLabel || "Senior").slice(0, 24) };
  }

  return { stage: "Adult", label: (cleanLabel || "Adult").slice(0, 24) };
}

function inferCoat(hairText: string, breedText: string): CoatLength {
  const combined = `${hairText} ${breedText}`.toLowerCase();
  if (combined.includes("long") || combined.includes("dlh")) return "Long";
  if (combined.includes("medium") || combined.includes("dmh")) return "Medium";
  return "Short";
}

function formatBreed(rawBreed: string, coat: CoatLength): string {
  const trimmed = rawBreed.trim();
  if (!trimmed || /^domestic$/i.test(trimmed)) {
    return coat === "Long"
      ? "Domestic Long Hair"
      : coat === "Medium"
        ? "Domestic Medium Hair"
        : "Domestic Short Hair";
  }
  return trimmed;
}

function parseAdditionalInfo(infoHtml: string, fallbackName: string) {
  const textWithNewlines = infoHtml
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(?:p|div|li)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#39;|&rsquo;/g, "’")
    .replace(/&quot;/g, '"');

  const lines = textWithNewlines
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  let name = fallbackName;
  let feeAud = 212;
  let ageRaw = "Adult";
  let hairRaw = "Short";
  const bioLines: string[] = [];

  for (const line of lines) {
    const nameMatch = line.match(/^hi,?\s*(?:i['’]?m|im)\s+([^!.\n]+)/i);
    if (nameMatch) {
      name = nameMatch[1].trim();
    }

    const feeMatch = line.match(
      /(?:long\s+term\s+)?adoption\s+fee\s*:?\s*\$(\d+)/i
    );
    if (feeMatch) {
      feeAud = Number(feeMatch[1]);
      continue;
    }

    const ageMatch = line.match(/^age\s*:\s*(.+)$/i);
    if (ageMatch) {
      ageRaw = ageMatch[1].trim();
      continue;
    }

    const hairMatch = line.match(/^hair\s*:\s*(.+)$/i);
    if (hairMatch) {
      hairRaw = hairMatch[1].trim();
      continue;
    }

    if (
      /^advanced\s*care\s*:/i.test(line) ||
      /^click\s+here\s+to\s+apply/i.test(line)
    ) {
      continue;
    }

    bioLines.push(line);
  }

  return {
    name,
    feeAud,
    ageRaw,
    hairRaw,
    bioRaw: bioLines.join("\n"),
  };
}

function extractHiddenFormFields($: cheerio.CheerioAPI): URLSearchParams {
  const form = new URLSearchParams();
  $("form input[type='hidden']").each((_, el) => {
    const fieldName = $(el).attr("name");
    if (fieldName) {
      form.set(fieldName, $(el).attr("value") || "");
    }
  });
  return form;
}

export class BarcAdapter implements CatSourceAdapter {
  readonly platform = "barc" as const;
  readonly displayName =
    "Blacktown Animal Rehoming Centre (BARC Glendenning)";

  async fetchListings(): Promise<RawCatListing[]> {
    const headers = {
      "User-Agent":
        process.env.INGEST_USER_AGENT ||
        "PurrSyncSydney/1.0 (+https://purrsync.sydney)",
      Accept: "text/html",
    };

    const initialRes = await fetch(LIST_URL, {
      headers,
      signal: AbortSignal.timeout(12000),
    });

    if (!initialRes.ok) {
      throw new Error(`BARC HTTP ${initialRes.status}`);
    }

    const initialHtml = await initialRes.text();
    const $init = cheerio.load(initialHtml);

    // Filter server-side to Cat listings via the OpenCities Search Animals form
    await sleep(POLITE_DELAY_MS);
    const catSearchForm = extractHiddenFormFields($init);
    catSearchForm.set("ctl11$ctl00$ctl13$ctl00$ctl00", "Cat");
    catSearchForm.set("ctl11$ctl00$ctl14", "Search");

    const firstCatRes = await fetch(LIST_URL, {
      method: "POST",
      headers: {
        ...headers,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: catSearchForm.toString(),
      signal: AbortSignal.timeout(12000),
    });

    if (!firstCatRes.ok) {
      throw new Error(`BARC Cat filter HTTP ${firstCatRes.status}`);
    }

    const pageHtmls: string[] = [await firstCatRes.text()];

    // Fetch additional paginated Cat pages up to MAX_PAGES
    let $current = cheerio.load(pageHtmls[0]);
    const pageInfoText = $current(".seamless-pagination-info").text().trim();
    const totalPagesMatch = pageInfoText.match(/Page\s+\d+\s+of\s+(\d+)/i);
    const totalPages = totalPagesMatch ? Number(totalPagesMatch[1]) : 1;
    const pagesToFetch = Math.min(MAX_PAGES, totalPages);

    for (let pageNum = 2; pageNum <= pagesToFetch; pageNum++) {
      await sleep(POLITE_DELAY_MS);
      try {
        const nextForm = extractHiddenFormFields($current);
        nextForm.set("ctl11$ctl00$ctl13$ctl00$ctl00", "Cat");
        nextForm.set("ctl11$ctl00$ctl05", String(pageNum));
        nextForm.set("ctl11$ctl00$ctl06", "Go");

        const pageRes = await fetch(LIST_URL, {
          method: "POST",
          headers: {
            ...headers,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: nextForm.toString(),
          signal: AbortSignal.timeout(12000),
        });

        if (!pageRes.ok) {
          console.warn(`[barc] Skipping page ${pageNum}: HTTP ${pageRes.status}`);
          break;
        }

        const nextHtml = await pageRes.text();
        pageHtmls.push(nextHtml);
        $current = cheerio.load(nextHtml);
      } catch (err) {
        console.warn(
          `[barc] Failed fetching page ${pageNum}:`,
          err instanceof Error ? err.message : err
        );
        break;
      }
    }

    const results: RawCatListing[] = [];
    const seenIds = new Set<string>();

    for (const html of pageHtmls) {
      const $ = cheerio.load(html);

      $(".list-item").each((_, el) => {
        if (results.length >= MAX_CATS) return;

        try {
          const card = $(el);
          const fields: Record<string, string> = {};
          let additionalInfoHtml = "";

          card.find(".list-item-details li").each((__, li) => {
            const label = $(li).find(".field-label").text().trim();
            const valueEl = $(li).find(".field-value");
            if (label === "Additional Info") {
              additionalInfoHtml = valueEl.html() || "";
            }
            fields[label] = valueEl.text().trim();
          });

          const animalType = (fields["Type"] || "").toLowerCase();
          if (animalType !== "cat") return;

          const available = (fields["Available for Adoption"] || "Yes").toLowerCase();
          if (available === "no") return;

          const impoundId =
            fields["Council Reference Number"] ||
            card.find(".list-item-title").text().trim();
          if (!impoundId) return;

          const listingId = `barc-${impoundId.toLowerCase()}`;
          if (seenIds.has(listingId)) return;
          seenIds.add(listingId);

          const detailHref =
            card.find("a[href*='/Animals/']").attr("href") ||
            `/Animals/${impoundId}`;
          const canonicalUrl = resolveBarcUrl(detailHref);

          const imgSrc =
            card.find("img.thumbnail-image").attr("src") ||
            card.find("a.img-enlarge").attr("href") ||
            "";
          const imageUrl = imgSrc
            ? resolveBarcUrl(imgSrc)
            : "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=900&q=80";

          const parsedInfo = parseAdditionalInfo(additionalInfoHtml, impoundId);
          const { stage, label } = inferLifeStage(parsedInfo.ageRaw);
          const coat = inferCoat(parsedInfo.hairRaw, fields["Breed"] || "");
          const breed = formatBreed(fields["Breed"] || "", coat);

          results.push({
            source_platform: "barc",
            source_listing_id: listingId,
            canonical_url: canonicalUrl,
            name: parsedInfo.name,
            suburb: "Glendenning",
            region: "Western Sydney",
            life_stage: stage,
            age_label: label,
            breed,
            coat,
            fee_aud: parsedInfo.feeAud,
            desexed: true,
            microchipped: true,
            vaccinated: true,
            microchip_number: null,
            image_url: imageUrl,
            bio_raw:
              parsedInfo.bioRaw ||
              `${parsedInfo.name} is available for adoption at Blacktown Animal Rehoming Centre in Glendenning.`,
            seller_type: "rescue",
          });
        } catch (err) {
          console.warn(
            "[barc] Skipping malformed listing:",
            err instanceof Error ? err.message : err
          );
        }
      });
    }

    return results;
  }
}
