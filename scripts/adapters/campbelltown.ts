import * as cheerio from "cheerio";
import type { CatSourceAdapter, RawCatListing } from "../types";
import type { CoatLength, LifeStage } from "../../src/types/cat";

const BASE_URL = "https://www.campbelltown.nsw.gov.au";
const LIST_PATH = "/Animals-and-Pets/Animals-For-Adoption";
const LIST_URL = `${BASE_URL}${LIST_PATH}`;
const DEFAULT_DLV_PARAM = "dlv_OC%20CL%20Public%20Landing%20Page%203%20Column";
const POLITE_DELAY_MS = 400;
const MAX_PAGES = 6;
const MAX_CATS = 25;
const FALLBACK_IMAGE_URL =
  "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=900&q=80";

const DOG_BREED_RE =
  /\b(terrier|staffordshire|staffy|mastiff|kelpie|rottweiler|shepherd|husky|malamute|greyhound|whippet|bulldog|akita|retriever|labrador|collie|poodle|cavoodle|spoodle|groodle|labradoodle|beagle|chihuahua|dachshund|boxer|doberman|great\s+dane|ridgeback|shar\s*pei|cattle\s+dog|heeler|jack\s+russell|pug|maltese|shih\s+tzu|spaniel|pointer|setter|hound|dingo|pinscher|corso|pomeranian|schnauzer|dalmatian|samoyed|corgi|cross\s+breed)\b/i;

const CAT_BREED_RE =
  /\b(domestic\s*(?:short|medium|long)\s*hair|domestic\s*(?:shorthair|mediumhair|longhair)|dsh|dmh|dlh|short\s*hair\s+cat|medium\s*hair\s+cat|long\s*hair\s+cat|ragdoll|siamese|persian|burmese|burmilla|bengal|british\s+short\s*hair|russian\s+blue|maine\s+coon|abyssinian|birman|bombay|chinchilla|cornish\s+rex|devon\s+rex|exotic\s+short\s*hair|himalayan|korat|manx|norwegian\s+forest|ocicat|oriental|ragamuffin|scottish\s+fold|somali|sphynx|tonkinese|turkish\s+angora|turkish\s+van|tabby|tortoiseshell|tortie|calico|moggie|feline|cat|kitten)\b/i;

interface CardCandidate {
  name: string;
  canonicalUrl: string;
  slug: string;
  cardBreed: string;
  cardDob: string;
  cardGender: string;
  cardImg: string;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function resolveCampbelltownUrl(href: string): string {
  const trimmed = href.trim();
  if (!trimmed) return LIST_URL;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  if (trimmed.startsWith("//")) {
    return `https:${trimmed}`;
  }
  return `${BASE_URL}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
}

export function isCatBreed(rawBreed: string): boolean {
  const breed = rawBreed.trim();
  if (!breed) return false;
  if (DOG_BREED_RE.test(breed)) return false;
  return CAT_BREED_RE.test(breed);
}

export function inferCoat(breedText: string, extraText = ""): CoatLength {
  const combined = `${breedText} ${extraText}`.toLowerCase();
  if (
    /\b(dlh|long\s*hair|longhair|persian|ragdoll|maine\s+coon|birman|himalayan|norwegian\s+forest|ragamuffin|turkish\s+angora)\b/.test(
      combined
    )
  ) {
    return "Long";
  }
  if (/\b(dmh|medium\s*hair|mediumhair|semi[- ]long)\b/.test(combined)) {
    return "Medium";
  }
  return "Short";
}

function formatBreed(rawBreed: string, coat: CoatLength): string {
  const trimmed = rawBreed.replace(/\s+/g, " ").trim();
  if (!trimmed || /^domestic$/i.test(trimmed)) {
    return coat === "Long"
      ? "Domestic Long Hair"
      : coat === "Medium"
        ? "Domestic Medium Hair"
        : "Domestic Short Hair";
  }
  if (/^dsh$/i.test(trimmed)) return "Domestic Short Hair";
  if (/^dmh$/i.test(trimmed)) return "Domestic Medium Hair";
  if (/^dlh$/i.test(trimmed)) return "Domestic Long Hair";
  return trimmed;
}

export function parseAustralianDob(
  dobText: string,
  referenceDate = new Date()
): { stage: LifeStage; label: string } {
  const cleaned = dobText.trim();
  const match = cleaned.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})$/);
  if (!match) {
    return { stage: "Adult", label: "Adult" };
  }

  const day = Number(match[1]);
  const month = Number(match[2]);
  const rawYear = match[3];
  const year =
    rawYear.length === 2
      ? Number(rawYear) > 50
        ? 1900 + Number(rawYear)
        : 2000 + Number(rawYear)
      : Number(rawYear);

  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1995) {
    return { stage: "Adult", label: "Adult" };
  }

  const dobUtc = new Date(Date.UTC(year, month - 1, day));
  if (
    dobUtc.getUTCFullYear() !== year ||
    dobUtc.getUTCMonth() !== month - 1 ||
    dobUtc.getUTCDate() !== day
  ) {
    return { stage: "Adult", label: "Adult" };
  }

  // Allow +1 day tolerance for Australia/Sydney vs UTC date boundary
  const nowUtcMs = Date.UTC(
    referenceDate.getUTCFullYear(),
    referenceDate.getUTCMonth(),
    referenceDate.getUTCDate()
  );
  if (dobUtc.getTime() > nowUtcMs + 86_400_000) {
    return { stage: "Adult", label: "Adult" };
  }

  const diffDays = Math.max(
    0,
    Math.floor((nowUtcMs - dobUtc.getTime()) / 86_400_000)
  );
  let totalMonths =
    (referenceDate.getUTCFullYear() - year) * 12 +
    (referenceDate.getUTCMonth() - (month - 1));
  if (referenceDate.getUTCDate() < day) {
    totalMonths -= 1;
  }
  totalMonths = Math.max(0, totalMonths);

  if (totalMonths < 3) {
    const weeks = Math.max(1, Math.round(diffDays / 7));
    return {
      stage: "Kitten",
      label: weeks === 1 ? "1 wk" : `${weeks} wks`,
    };
  }

  if (totalMonths < 12) {
    return {
      stage: "Kitten",
      label: `${totalMonths} mos`,
    };
  }

  if (totalMonths < 24) {
    return {
      stage: "Juvenile",
      label: totalMonths < 17 ? "1 yr" : "1.5 yrs",
    };
  }

  const years = Math.floor(totalMonths / 12);
  if (years >= 8) {
    return {
      stage: "Senior",
      label: `${years} yrs`,
    };
  }

  return {
    stage: "Adult",
    label: `${years} yrs`,
  };
}

export function parseAdoptionFeeAud(
  feeText: string,
  fallbackStage: LifeStage
): number {
  const fallback = fallbackStage === "Kitten" ? 250 : 50;
  const cleaned = feeText.trim();
  if (!cleaned) return fallback;
  if (/\b(free|waived|nil)\b/i.test(cleaned)) return 0;

  const match = cleaned.match(/\$?\s*(\d+(?:,\d{3})*(?:\.\d+)?)/);
  if (!match) return fallback;

  const parsed = Math.round(Number(match[1].replace(/,/g, "")));
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

function htmlFragmentToLines(fragmentHtml: string): string[] {
  const withBreaks = fragmentHtml
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(?:p|div|li)>/gi, "\n")
    .replace(/(Gender|Breed|DOB|Reference Number|Background|Desexed|Adoption Fee)\s*:/gi, "\n$1:");

  const plainText = cheerio.load(`<div>${withBreaks}</div>`)("div").text();
  return plainText
    .split("\n")
    .map((line) => line.replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

function parseKeyValueLines(lines: string[]): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const line of lines) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim().toLowerCase();
    const val = line.slice(idx + 1).trim();
    if (key && val) {
      fields[key] = val;
    }
  }
  return fields;
}

function buildPageUrl(html: string, $: cheerio.CheerioAPI, pageNum: number): string {
  if (pageNum <= 1) return LIST_URL;

  // Prefer explicit pagination link if present in markup
  let explicitHref = "";
  $("a[href*='pageindex=']").each((_, el) => {
    const href = $(el).attr("href") || "";
    if (href.includes(`pageindex=${pageNum}`)) {
      explicitHref = href;
    }
  });
  if (explicitHref) {
    return resolveCampbelltownUrl(explicitHref);
  }

  // Detect dynamic OpenCities dlv_* query parameter name if embedded in HTML
  const dlvMatch = html.match(/dlv_[^"'&=?<>()]+/);
  const dlvKey = dlvMatch
    ? dlvMatch[0].replace(/\+/g, "%20")
    : DEFAULT_DLV_PARAM;

  return `${LIST_URL}?${dlvKey}=(pageindex=${pageNum})`;
}

function detectTotalPages($: cheerio.CheerioAPI): number | null {
  const infoText = $(".seamless-pagination-info").text().trim();
  const infoMatch = infoText.match(/Page\s+\d+\s+of\s+(\d+)/i);
  if (infoMatch) {
    return Number(infoMatch[1]);
  }

  const selectCount = $(".seamless-pagination-data select option").length;
  if (selectCount > 0) {
    return selectCount;
  }

  return null;
}

function parseDetailPage(
  detailHtml: string,
  candidate: CardCandidate
): Omit<
  RawCatListing,
  "source_platform" | "suburb" | "region" | "seller_type"
> {
  const $d = cheerio.load(detailHtml);
  const $main = $d("#main-content").first();
  const $bodyCol = $main.find(".col-m-8").first();
  const $scope = $bodyCol.length > 0 ? $bodyCol : $main.length > 0 ? $main : $d("body");

  const headingName = $d("h1.oc-page-title, #main-content h1")
    .first()
    .text()
    .replace(/\s+/g, " ")
    .trim();
  const name = headingName || candidate.name;

  let metaFields: Record<string, string> = {};
  const aboutMeTraits: string[] = [];
  const careNoteParagraphs: string[] = [];

  $scope.find(".emphasis-box-2").each((_, el) => {
    const rawHtml = $d(el).html() || "";
    const lines = htmlFragmentToLines(rawHtml);
    const fullText = lines.join(" ");

    if (/reference\s+number\s*:|adoption\s+fee\s*:/i.test(fullText)) {
      metaFields = { ...metaFields, ...parseKeyValueLines(lines) };
      return;
    }

    if (/^about\s+me\s*:?/i.test(fullText)) {
      for (const line of lines) {
        const stripped = line.replace(/^about\s+me\s*:?\s*/i, "").trim();
        if (stripped) {
          aboutMeTraits.push(stripped);
        }
      }
      return;
    }

    // Skip generic shelter post-adoption decompression boilerplate
    if (/^post\s+adoption\s+life\s*:/i.test(fullText)) {
      return;
    }

    if (fullText) {
      careNoteParagraphs.push(fullText);
    }
  });

  // Fallback if metadata was not inside .emphasis-box-2
  if (Object.keys(metaFields).length === 0) {
    $scope.find("p").each((_, p) => {
      const pText = $d(p).text();
      if (/reference\s+number\s*:|adoption\s+fee\s*:/i.test(pText)) {
        const lines = htmlFragmentToLines($d(p).html() || "");
        metaFields = { ...metaFields, ...parseKeyValueLines(lines) };
      }
    });
  }

  const slugIdMatch = candidate.slug.match(/-(\d+)$/);
  const refId =
    (metaFields["reference number"] || "").replace(/[^\w-]/g, "") ||
    (slugIdMatch ? slugIdMatch[1] : "") ||
    candidate.slug;
  const sourceListingId = `campbelltown-${refId.toLowerCase()}`;

  const dobRaw = metaFields["dob"] || candidate.cardDob;
  const { stage: lifeStage, label: ageLabel } = parseAustralianDob(dobRaw);

  const rawBreed = metaFields["breed"] || candidate.cardBreed;
  const coat = inferCoat(rawBreed);
  const breed = formatBreed(rawBreed, coat);

  const feeAud = parseAdoptionFeeAud(
    metaFields["adoption fee"] || "",
    lifeStage
  );

  const sideBoxText = $main
    .find(".side-box")
    .text()
    .replace(/\s+/g, " ")
    .toLowerCase();

  const desexedField = (metaFields["desexed"] || "").trim().toLowerCase();
  const desexed = desexedField
    ? !/^no\b/.test(desexedField)
    : sideBoxText.includes("desexing") || true;

  const scopeText = $scope.text().replace(/\s+/g, " ");
  const microchipped = !/\b(not\s+microchipped|microchipped\s*:\s*no)\b/i.test(
    scopeText
  );
  const vaccinated = !/\b(not\s+vaccinated|vaccinated\s*:\s*no)\b/i.test(
    scopeText
  );

  const chipMatch = scopeText.match(/\b(9\d{14})\b/);
  const microchipNumber = chipMatch ? chipMatch[1] : null;

  let detailImg = "";
  $scope.find("img").each((_, imgEl) => {
    if (detailImg) return;
    const src = ($d(imgEl).attr("src") || "").trim();
    if (!src) return;
    if (/telerik|captcha|readspeaker/i.test(src)) return;
    if (/\/files\/|\.(?:jpe?g|png|webp)(?:\?|$)/i.test(src)) {
      detailImg = resolveCampbelltownUrl(src);
    }
  });

  const imageUrl =
    detailImg ||
    (candidate.cardImg ? resolveCampbelltownUrl(candidate.cardImg) : "") ||
    FALLBACK_IMAGE_URL;

  const narrativeParagraphs: string[] = [];
  $scope.find("p").each((_, p) => {
    const $p = $d(p);
    if ($p.find(".emphasis-box-2").length > 0) return;
    if ($p.find("a.styled-button-calltoaction").length > 0) return;

    const text = $p
      .text()
      .replace(/\u00a0/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!text) return;
    if (/^submit an expression of interest$/i.test(text)) return;
    if (/^post\s+adoption\s+life\s*:/i.test(text)) return;

    narrativeParagraphs.push(text);
  });

  const gender = metaFields["gender"] || candidate.cardGender;
  const background = metaFields["background"] || "";
  const profileContextParts = [
    gender ? `Gender: ${gender}` : "",
    background ? `Background: ${background}` : "",
  ].filter(Boolean);

  const bioSections: string[] = [];
  if (aboutMeTraits.length > 0) {
    bioSections.push(`About Me: ${aboutMeTraits.join("; ")}.`);
  }
  if (narrativeParagraphs.length > 0) {
    bioSections.push(narrativeParagraphs.join("\n\n"));
  }
  if (careNoteParagraphs.length > 0) {
    bioSections.push(careNoteParagraphs.join("\n\n"));
  }
  const shelterLine = [
    ...profileContextParts,
    "Available at Campbelltown City Council Animal Care Facility (2 Rose St, Campbelltown NSW 2560; Rehoming Organisation Number R251000115).",
  ].join(" · ");
  bioSections.push(shelterLine);

  const bioRaw =
    bioSections.filter(Boolean).join("\n\n") ||
    `${name} is available for adoption at Campbelltown City Council Animal Care Facility in Campbelltown.`;

  return {
    source_listing_id: sourceListingId,
    canonical_url: candidate.canonicalUrl,
    name,
    life_stage: lifeStage,
    age_label: ageLabel.slice(0, 24),
    breed,
    coat,
    fee_aud: feeAud,
    desexed,
    microchipped,
    vaccinated,
    microchip_number: microchipNumber,
    image_url: imageUrl,
    bio_raw: bioRaw,
  };
}

export class CampbelltownAdapter implements CatSourceAdapter {
  readonly platform = "campbelltown" as const;
  readonly displayName =
    "Campbelltown City Council Animal Care Facility";

  async fetchListings(): Promise<RawCatListing[]> {
    const headers = {
      "User-Agent":
        process.env.INGEST_USER_AGENT ||
        "PurrSyncSydney/1.0 (+https://purrsync.sydney)",
      Accept:
        "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "en-AU,en;q=0.9",
    };

    const firstRes = await fetch(LIST_URL, {
      headers,
      signal: AbortSignal.timeout(12000),
    });

    if (!firstRes.ok) {
      throw new Error(`Campbelltown HTTP ${firstRes.status}`);
    }

    const firstHtml = await firstRes.text();
    const $first = cheerio.load(firstHtml);
    const pageHtmls: string[] = [firstHtml];

    const detectedTotalPages = detectTotalPages($first);
    const maxPagesToProbe =
      detectedTotalPages !== null
        ? Math.min(MAX_PAGES, Math.max(1, detectedTotalPages))
        : MAX_PAGES;

    let prevHtml = firstHtml;
    let $prev = $first;

    for (let pageNum = 2; pageNum <= maxPagesToProbe; pageNum++) {
      await sleep(POLITE_DELAY_MS);
      try {
        const nextUrl = buildPageUrl(prevHtml, $prev, pageNum);
        const pageRes = await fetch(nextUrl, {
          headers,
          signal: AbortSignal.timeout(12000),
        });

        if (!pageRes.ok) {
          console.warn(
            `[campbelltown] Skipping page ${pageNum}: HTTP ${pageRes.status}`
          );
          break;
        }

        const nextHtml = await pageRes.text();
        const $next = cheerio.load(nextHtml);
        const cardCount = $next(".list-container article, article, .list-item").length;
        if (cardCount === 0) {
          break;
        }

        pageHtmls.push(nextHtml);
        prevHtml = nextHtml;
        $prev = $next;
      } catch (err) {
        console.warn(
          `[campbelltown] Failed fetching page ${pageNum}:`,
          err instanceof Error ? err.message : err
        );
        break;
      }
    }

    const candidates: CardCandidate[] = [];
    const seenUrls = new Set<string>();

    for (const html of pageHtmls) {
      const $ = cheerio.load(html);
      const $cards =
        $(".list-container article").length > 0
          ? $(".list-container article")
          : $("article, .list-item");

      $cards.each((_, el) => {
        if (candidates.length >= MAX_CATS) return;

        try {
          const card = $(el);
          const link =
            card.find("a[href*='/Animals-For-Adoption/']").first().length > 0
              ? card.find("a[href*='/Animals-For-Adoption/']").first()
              : card.find("a").first();
          const rawHref = (link.attr("href") || "").trim();
          if (!rawHref) return;

          const canonicalUrl = resolveCampbelltownUrl(rawHref).replace(
            /[#?].*$/,
            ""
          );
          if (canonicalUrl === LIST_URL || seenUrls.has(canonicalUrl)) return;

          const name = card
            .find(".list-item-title, h2, h3")
            .first()
            .text()
            .replace(/\s+/g, " ")
            .trim();
          if (!name || /\b(adopted|on hold)\b/i.test(name)) return;

          const detailsHtml = card.find("p").first().html() || "";
          const kv = parseKeyValueLines(htmlFragmentToLines(detailsHtml));
          const cardBreed = kv["breed"] || "";

          if (!isCatBreed(cardBreed)) {
            return;
          }

          seenUrls.add(canonicalUrl);
          const slug =
            canonicalUrl.split("/").filter(Boolean).pop() ||
            name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
          const cardImg = (card.find("img").first().attr("src") || "").trim();

          candidates.push({
            name,
            canonicalUrl,
            slug,
            cardBreed,
            cardDob: kv["dob"] || "",
            cardGender: kv["gender"] || "",
            cardImg,
          });
        } catch (err) {
          console.warn(
            "[campbelltown] Skipping malformed card:",
            err instanceof Error ? err.message : err
          );
        }
      });
    }

    const results: RawCatListing[] = [];
    const seenIds = new Set<string>();

    for (const candidate of candidates) {
      await sleep(POLITE_DELAY_MS);
      try {
        const detailRes = await fetch(candidate.canonicalUrl, {
          headers,
          signal: AbortSignal.timeout(12000),
        });

        if (!detailRes.ok) {
          console.warn(
            `[campbelltown] Skipping ${candidate.name}: detail HTTP ${detailRes.status}`
          );
          continue;
        }

        const detailHtml = await detailRes.text();
        const parsed = parseDetailPage(detailHtml, candidate);

        if (seenIds.has(parsed.source_listing_id)) {
          continue;
        }
        seenIds.add(parsed.source_listing_id);

        results.push({
          source_platform: "campbelltown",
          ...parsed,
          suburb: "Campbelltown",
          region: "South West Sydney",
          seller_type: "rescue",
        });
      } catch (err) {
        console.warn(
          `[campbelltown] Skipping ${candidate.name}:`,
          err instanceof Error ? err.message : err
        );
      }
    }

    return results;
  }
}
