import type { CatSourceAdapter, RawCatListing } from "../types";
import type { CoatLength, LifeStage, SydneyRegion } from "../../src/types/cat";

interface PetRescueListing {
  id: number | string;
  name: string;
  url: string;
  suburb?: string;
  postcode?: string;
  age?: string;
  breeds?: { primary?: string };
  coat?: string;
  fee?: number;
  desexed?: boolean;
  microchipped?: boolean;
  vaccinated?: boolean;
  microchip_number?: string;
  photos?: Array<{ large?: string; medium?: string }>;
  personality?: string;
}

function mapRegion(suburb = ""): SydneyRegion {
  const s = suburb.toLowerCase();
  if (/(newtown|marrickville|leichhardt|balmain|enmore|dulwich)/.test(s)) return "Inner West";
  if (/(bondi|randwick|coogee|maroubra|paddington|surry)/.test(s)) return "Eastern Suburbs";
  if (/(chatswood|lane cove|mosman|neutral bay|hornsby|st leonards)/.test(s)) return "North Shore";
  if (/(manly|dee why|mona vale|brookvale|freshwater)/.test(s)) return "Northern Beaches";
  if (/(hurstville|kogarah|rockdale|sutherland|cronulla)/.test(s)) return "South Sydney & St George";
  if (/(castle hill|baulkham|rouse hill|kellyville)/.test(s)) return "Hills District";
  return "Western Sydney";
}

function mapLifeStage(age = ""): LifeStage {
  const a = age.toLowerCase();
  if (a.includes("week") || a.includes("kitten")) return "Kitten";
  if (a.includes("month") || a.includes("1 yr") || a.includes("1 year")) return "Juvenile";
  if (/(8|9|10|11|12|13|14|15|senior)/.test(a)) return "Senior";
  return "Adult";
}

function mapCoat(coat = ""): CoatLength {
  const c = coat.toLowerCase();
  if (c.includes("long")) return "Long";
  if (c.includes("medium")) return "Medium";
  return "Short";
}

export class PetRescueAdapter implements CatSourceAdapter {
  readonly platform = "petrescue" as const;
  readonly displayName = "PetRescue REST API (NSW)";

  async fetchListings(): Promise<RawCatListing[]> {
    const token = process.env.PETRESCUE_API_TOKEN;
    if (!token) {
      console.warn("[petrescue] PETRESCUE_API_TOKEN not set; skipping.");
      return [];
    }

    const endpoint =
      "https://www.petrescue.com.au/api/listings?species=Cat&states=NSW";
    const res = await fetch(endpoint, {
      headers: {
        Authorization: `Token token=${token}`,
        Accept: "application/json",
        "User-Agent":
          process.env.INGEST_USER_AGENT || "PurrSyncSydney/1.0",
      },
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      throw new Error(`PetRescue API HTTP ${res.status}`);
    }

    const payload = (await res.json()) as { listings?: PetRescueListing[] };
    const listings = payload.listings ?? [];

    return listings.map((item) => ({
      source_platform: "petrescue",
      source_listing_id: String(item.id),
      canonical_url: item.url,
      name: item.name,
      suburb: item.suburb || "Sydney",
      region: mapRegion(item.suburb),
      life_stage: mapLifeStage(item.age),
      age_label: item.age || "Adult",
      breed: item.breeds?.primary || "Domestic Short Hair",
      coat: mapCoat(item.coat),
      fee_aud: Math.max(0, Math.round(item.fee ?? 200)),
      desexed: Boolean(item.desexed),
      microchipped: Boolean(item.microchipped),
      vaccinated: Boolean(item.vaccinated),
      microchip_number: item.microchip_number || null,
      image_url:
        item.photos?.[0]?.large ||
        item.photos?.[0]?.medium ||
        "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=900&q=80",
      bio_raw: item.personality || `${item.name} is looking for a loving Sydney home.`,
      seller_type: "rescue",
    }));
  }
}
