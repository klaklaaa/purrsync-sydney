export type LifeStage = "Kitten" | "Juvenile" | "Adult" | "Senior";
export type CoatLength = "Short" | "Medium" | "Long";
export type CatStatus = "available" | "adopted" | "on_hold" | "removed";
export type SourcePlatform =
  | "petrescue"
  | "cpsnsw"
  | "rspcansw"
  | "gumtree";

export type SydneyRegion =
  | "Inner West"
  | "Eastern Suburbs"
  | "North Shore"
  | "Northern Beaches"
  | "Western Sydney"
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

export type FeeBracket = "all" | "under_100" | "100_200" | "200_350" | "350_plus";
export type SpecialCareFilter =
  | "all"
  | "special_needs"
  | "bonded_pair"
  | "indoor_only";

export interface FilterState {
  region: SydneyRegion | "all";
  lifeStage: LifeStage | "all";
  coat: CoatLength | "all";
  feeBracket: FeeBracket;
  specialCare: SpecialCareFilter;
  includeGumtree: boolean;
  searchQuery: string;
}

export type HouseholdMember =
  | "Just humans (adults / teens)"
  | "Kids under 10"
  | "Cat(s)"
  | "Dog(s)";

export type DailyEnergy = "low_chill" | "moderate_play" | "high_spirited";
export type AffectionStyle =
  | "velcro_lap"
  | "gentle_companion"
  | "playful_entertainer"
  | "independent_roommate";
export type HomeSetting = "apartment" | "house_enclosed" | "quiet_retreat";
export type CareReadiness = "standard" | "patient_shy" | "special_care_ready";

export interface QuizAnswers {
  dailyEnergy: DailyEnergy | null;
  affectionStyle: AffectionStyle | null;
  household: HouseholdMember[];
  homeSetting: HomeSetting | null;
  careReadiness: CareReadiness | null;
}

export interface ScoredCat {
  cat: Cat;
  matchScore: number; // 0 - 100
  matchChips: string[];
}

export interface VerifyListingResponse {
  live: boolean;
  status: CatStatus;
  reason?: string;
  checkedAt: string;
}
