export type LifeStage = "Kitten" | "Juvenile" | "Adult" | "Senior";
export type CoatLength = "Short" | "Medium" | "Long";
export type CatStatus = "available" | "adopted" | "on_hold" | "removed";
export type SourcePlatform =
  | "petrescue"
  | "cpsnsw"
  | "rspcansw"
  | "barc"
  | "campbelltown"
  | "gumtree";

export type SydneyRegion =
  | "Inner West"
  | "Eastern Suburbs"
  | "North Shore"
  | "Northern Beaches"
  | "Western Sydney"
  | "South West Sydney"
  | "South Sydney & St George"
  | "Hills District";

export type EnergyLevel = "low" | "moderate" | "high";
export type VibeType = "velcro" | "independent" | "playful" | "calm";
export type TlcLevel = "standard" | "extra_patience" | "special_needs";

export interface CatTraits {
  energy: EnergyLevel;
  vibe: VibeType;
  kid_friendly: boolean;
  cat_friendly: boolean;
  dog_friendly: boolean;
  indoor_only: boolean;
  tlc_level: TlcLevel;
  bonded_pair?: boolean;
  fiv_positive?: boolean;
  // Optional rich prototype metadata stored in traits_json
  shelter_display?: string;
  rehome_context?: string | null;
  distance_km?: number;
  ui_region?: UiRegionSlug;
  fee_display?: string;
  fee_category?: UiFeeCategory;
  care_category?: UiCareCategory;
  special_needs_label?: string | null;
  ui_energy?: UiEnergy;
  ui_vibe?: UiVibe[];
  ui_tlc?: UiTlc;
  good_to_know?: string[];
  vet_checklist?: Array<{ label: string; done: boolean }>;
  vet_card_summary?: string;
  jit_status?: "available" | "just_adopted";
  tldr_summary?: {
    vibe: string;
    ideal_home: string;
    care_notes: string;
  };
}

export interface Cat {
  id: string;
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
  archetype: string;
  quirk: string;
  traits_json: CatTraits;
  status: CatStatus;
  last_verified_at: string;
  created_at: string;
}

// 1:1 Prototype UI types (from purrsync_sydney.html)
export type UiRegionSlug =
  | "inner-west"
  | "south-west"
  | "north-shore"
  | "western";
export type UiRegionFilter = "all" | "radius15" | "radius30" | UiRegionSlug;
export type UiCoatLabel = "Short Hair" | "Medium Hair" | "Long Hair";
export type UiFeeCategory = "waived" | "under150" | "150to250" | "250plus";
export type UiCareCategory = "none" | "fiv" | "bonded";
export type UiEnergy = "velcro" | "balanced" | "chill";
export type UiVibe = "quiet" | "lively" | "busy";
export type UiHouseholdValue = "adults_only" | "kids" | "cat" | "dog";
export type UiLivingValue = "indoor" | "catio";
export type UiTlc = "confident" | "shy" | "medical";

export interface UiCat {
  id: string;
  dbId?: string;
  name: string;
  ageText: string;
  lifeStage: LifeStage;
  breed: string;
  coat: UiCoatLabel;
  suburb: string;
  region: UiRegionSlug;
  distanceKm: number;
  sourceType: "shelter" | "gumtree";
  shelter: string;
  rehomeContext: string | null;
  verifiedMinsAgo: number;
  feeCategory: UiFeeCategory;
  feeDisplay: string;
  careCategory: UiCareCategory;
  specialNeedsLabel: string | null;
  archetype: string;
  energy: UiEnergy;
  vibe: UiVibe[];
  indoorOnly: boolean;
  kidFriendly: boolean;
  catFriendly: boolean;
  dogFriendly: boolean;
  tlcType: UiTlc;
  quirk: string;
  bio: string;
  goodToKnow: string[];
  vetChecklist: Array<{ label: string; done: boolean }>;
  microchipId: string;
  vetCardSummary: string;
  imageUrl: string;
  jitStatus: "available" | "just_adopted";
  applyUrl: string;
  tldrSummary?: {
    vibe: string;
    ideal_home: string;
    care_notes: string;
  };
}

export interface PrototypeQuizAnswers {
  energy: UiEnergy | null;
  vibe: UiVibe | null;
  household: UiHouseholdValue[];
  living: UiLivingValue | null;
  tlc: UiTlc | null;
}

export interface MatchResult {
  score: number;
  reasons: string[];
  warnings: string[];
}

export interface VerifyListingResponse {
  live: boolean;
  status: CatStatus;
  reason?: string;
  checkedAt: string;
}
