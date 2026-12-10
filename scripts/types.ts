import type {
  CoatLength,
  LifeStage,
  SourcePlatform,
  SydneyRegion,
} from "../src/types/cat";

export interface RawCatListing {
  source_platform: SourcePlatform;
  source_listing_id: string;
  canonical_url: string;
  name: string;
  suburb: string;
  region: SydneyRegion;
  life_stage: LifeStage;
  age_label: string;
  breed: string;
  coat: CoatLength;
  fee_aud: number;
  desexed: boolean;
  microchipped: boolean;
  vaccinated: boolean;
  microchip_number: string | null;
  image_url: string;
  bio_raw: string;
  seller_type?: "rescue" | "private" | "breeder";
}

export interface CatSourceAdapter {
  readonly platform: SourcePlatform;
  readonly displayName: string;
  fetchListings(): Promise<RawCatListing[]>;
}
