import { resolveCatImageSrc } from "@/lib/image";
import type {
  Cat,
  CoatLength,
  SourcePlatform,
  SydneyRegion,
  UiCareCategory,
  UiCat,
  UiCoatLabel,
  UiEnergy,
  UiFeeCategory,
  UiRegionSlug,
  UiTlc,
  UiVibe,
} from "@/types/cat";

export const PROTOTYPE_CATS: UiCat[] = [
  {
    id: "miso",
    name: "Miso",
    ageText: "3 yrs",
    lifeStage: "Adult",
    breed: "Domestic Short Hair · Tortoiseshell",
    coat: "Short Hair",
    suburb: "Newtown",
    region: "inner-west",
    distanceKm: 4,
    sourceType: "shelter",
    shelter: "Cat Protection Society NSW",
    rehomeContext: null,
    verifiedMinsAgo: 24,
    feeCategory: "150to250",
    feeDisplay: "$180",
    careCategory: "none",
    specialNeedsLabel: null,
    archetype: "Chill Roommate",
    energy: "chill",
    vibe: ["quiet", "busy"],
    indoorOnly: true,
    kidFriendly: false,
    catFriendly: true,
    dogFriendly: false,
    tlcType: "confident",
    quirk: "Chirps softly at pigeons on the balcony railing every morning",
    bio: "Miso is a serene, self-assured tortoiseshell who treats apartment living like a five-star spa retreat. She loves sunny windowsills, polite head-bonks when you finish work, and punctual dinner service at 6 pm sharp. Happy snoozing solo during standard office hours.",
    goodToKnow: [
      "Strictly indoor apartment or house",
      "Happy solo during 8–9 hr workdays",
      "Best in an adult or teen household",
      "Can live with other gentle cats",
    ],
    vetChecklist: [
      { label: "Desexed", done: true },
      { label: "Microchipped", done: true },
      { label: "Vaccinated (F3)", done: true },
    ],
    microchipId: "953010002847192",
    vetCardSummary: "Desexed ✓ · Microchipped ✓ · Vaccinated ✓",
    imageUrl: "/cats/miso.jpg",
    jitStatus: "available",
    applyUrl: "https://catprotection.org.au",
  },
  {
    id: "pippin",
    name: "Pippin",
    ageText: "4 mos",
    lifeStage: "Kitten",
    breed: "Domestic Short Hair · Ginger Tabby",
    coat: "Short Hair",
    suburb: "Yagoona",
    region: "western",
    distanceKm: 18,
    sourceType: "shelter",
    shelter: "RSPCA NSW",
    rehomeContext: null,
    verifiedMinsAgo: 12,
    feeCategory: "150to250",
    feeDisplay: "$250",
    careCategory: "none",
    specialNeedsLabel: null,
    archetype: "Purr Motor",
    energy: "velcro",
    vibe: ["lively", "quiet"],
    indoorOnly: true,
    kidFriendly: true,
    catFriendly: true,
    dogFriendly: true,
    tlcType: "confident",
    quirk: "Starts purring the second you even look in his direction",
    bio: "Pippin is an exuberant little ginger pocket-rocket who adores wand toys, tumbling with other kittens, and curling up on warm shoulders. Because he is still a baby, he thrives in a home where someone is around for midday play and snacks.",
    goodToKnow: [
      "Strictly indoor home required",
      "Great with kids, cats & dogs",
      "Prefers company during the day",
      "High kitten play energy",
    ],
    vetChecklist: [
      { label: "Desexed", done: true },
      { label: "Microchipped", done: true },
      { label: "Vaccinated (2x)", done: true },
    ],
    microchipId: "953010006712309",
    vetCardSummary: "Desexed ✓ · Microchipped ✓ · Vaccinated ✓",
    imageUrl: "/cats/pippin.jpg",
    jitStatus: "just_adopted",
    applyUrl: "https://adoptapet.com.au",
  },
  {
    id: "biscuit",
    name: "Biscuit",
    ageText: "2 yrs",
    lifeStage: "Adult",
    breed: "Domestic Short Hair · Cream Tabby",
    coat: "Short Hair",
    suburb: "Surry Hills",
    region: "inner-west",
    distanceKm: 3,
    sourceType: "gumtree",
    shelter: "Community Rehome · via Gumtree",
    rehomeContext: "Owner moving overseas",
    verifiedMinsAgo: 19,
    feeCategory: "150to250",
    feeDisplay: "$150",
    careCategory: "none",
    specialNeedsLabel: null,
    archetype: "Chill Roommate",
    energy: "chill",
    vibe: ["quiet", "busy"],
    indoorOnly: true,
    kidFriendly: true,
    catFriendly: false,
    dogFriendly: false,
    tlcType: "confident",
    quirk: "Taps your elbow politely with one paw when he wants chin scratches",
    bio: "Biscuit is a sweet, apartment-raised cream tabby whose owner is relocating overseas for work and cannot bring him along. He is litter-trained, gentle with older children, and comes with his favourite fleece bed, scratching post, and NSW microchip transfer paperwork.",
    goodToKnow: [
      "Strictly indoor apartment cat",
      "Cost-recovery fee ($150) includes bed & carrier",
      "Comfortable solo during office hours",
      "Prefers to be the only pet",
    ],
    vetChecklist: [
      { label: "Desexed", done: true },
      { label: "Microchipped", done: true },
      { label: "Vaccinated", done: true },
    ],
    microchipId: "953010004829104",
    vetCardSummary: "Desexed ✓ · Microchipped ✓ · Vaccinated ✓",
    imageUrl: "/cats/biscuit.jpg",
    jitStatus: "available",
    applyUrl: "https://www.gumtree.com.au",
  },
  {
    id: "barnaby",
    name: "Barnaby",
    ageText: "6 yrs",
    lifeStage: "Adult",
    breed: "Ragdoll Cross · Seal Bicolour",
    coat: "Long Hair",
    suburb: "Kemps Creek",
    region: "south-west",
    distanceKm: 28,
    sourceType: "shelter",
    shelter: "Animal Welfare League NSW",
    rehomeContext: null,
    verifiedMinsAgo: 31,
    feeCategory: "150to250",
    feeDisplay: "$220",
    careCategory: "none",
    specialNeedsLabel: null,
    archetype: "Velcro Shadow",
    energy: "velcro",
    vibe: ["quiet", "busy"],
    indoorOnly: true,
    kidFriendly: true,
    catFriendly: false,
    dogFriendly: false,
    tlcType: "confident",
    quirk: "Follows you from room to room just to supervise",
    bio: "Barnaby is a plush, dignified gentleman looking for a peaceful home. He loves gentle brushing sessions, slow blinks from the sofa, and resting his chin on your foot while you read. Preferring to be your one-and-only pet, he rewards you with unwavering loyalty.",
    goodToKnow: [
      "Indoor-only companion",
      "Needs to be the only pet in the home",
      "Calm temperament around respectful kids",
      "Weekly coat brush keeps him plush",
    ],
    vetChecklist: [
      { label: "Desexed", done: true },
      { label: "Microchipped", done: true },
      { label: "Vaccinated & Dental Clear", done: true },
    ],
    microchipId: "953010003190445",
    vetCardSummary: "Desexed ✓ · Microchipped ✓ · Vaccinated ✓",
    imageUrl: "/cats/barnaby.jpg",
    jitStatus: "available",
    applyUrl: "https://awlnsw.com.au",
  },
  {
    id: "nori",
    name: "Nori",
    ageText: "7 mos",
    lifeStage: "Kitten",
    breed: "Domestic Medium Hair · Black Smoke",
    coat: "Medium Hair",
    suburb: "Parramatta",
    region: "western",
    distanceKm: 19,
    sourceType: "gumtree",
    shelter: "Community Rehome · via Gumtree",
    rehomeContext: "Independent foster carer rehoming rescued stray",
    verifiedMinsAgo: 26,
    feeCategory: "250plus",
    feeDisplay: "$280",
    careCategory: "none",
    specialNeedsLabel: null,
    archetype: "Balanced Buddy",
    energy: "balanced",
    vibe: ["lively", "busy", "quiet"],
    indoorOnly: true,
    kidFriendly: true,
    catFriendly: true,
    dogFriendly: true,
    tlcType: "confident",
    quirk: "Chases ping-pong balls down the hallway like a tiny goalkeeper",
    bio: "Rescued as a stray kitten in Parramatta and socialised in a local foster home with another cat and a gentle retriever, Nori is curious, playful, and affectionate. Already microchipped and vaccinated; desexing will need to be booked by his new family.",
    goodToKnow: [
      "Strictly indoors / apartment suitable",
      "Socialised with cats & dogs",
      "Not yet desexed (budget for vet booking)",
      "Fee covers microchip & initial vaccinations",
    ],
    vetChecklist: [
      { label: "Microchipped", done: true },
      { label: "Vaccinated", done: true },
      { label: "Not yet desexed", done: false },
    ],
    microchipId: "953010005192841",
    vetCardSummary: "Microchipped ✓ · Vaccinated ✓ · Not yet desexed",
    imageUrl: "/cats/nori.jpg",
    jitStatus: "available",
    applyUrl: "https://www.gumtree.com.au",
  },
  {
    id: "luna",
    name: "Luna",
    ageText: "1.5 yrs",
    lifeStage: "Juvenile",
    breed: "Russian Blue Cross · Slate Grey",
    coat: "Short Hair",
    suburb: "Kurnell",
    region: "inner-west",
    distanceKm: 14,
    sourceType: "shelter",
    shelter: "Sydney Dogs & Cats Home",
    rehomeContext: null,
    verifiedMinsAgo: 17,
    feeCategory: "150to250",
    feeDisplay: "$160",
    careCategory: "none",
    specialNeedsLabel: null,
    archetype: "Window Sill Supervisor",
    energy: "balanced",
    vibe: ["quiet", "busy"],
    indoorOnly: true,
    kidFriendly: false,
    catFriendly: true,
    dogFriendly: false,
    tlcType: "shy",
    quirk: "Tucks both front paws neatly under her chest like a tiny loaf",
    bio: "Luna is a velvet-coated juvenile who starts off a little bashful for her first few days before blossoming into a devoted sofa companion. She loves quiet afternoons watching birds outside and gets along well with calm resident cats.",
    goodToKnow: [
      "Needs a patient first week to settle in",
      "Strictly indoors (apartment friendly)",
      "Best in an adult or teen home",
      "Fine solo during standard work hours",
    ],
    vetChecklist: [
      { label: "Desexed", done: true },
      { label: "Microchipped", done: true },
      { label: "Vaccinated (F3)", done: true },
    ],
    microchipId: "953010004401928",
    vetCardSummary: "Desexed ✓ · Microchipped ✓ · Vaccinated ✓",
    imageUrl: "/cats/luna.jpg",
    jitStatus: "available",
    applyUrl: "https://sydneydogsandcatshome.org",
  },
  {
    id: "pebbles",
    name: "Pebbles",
    ageText: "5 yrs",
    lifeStage: "Adult",
    breed: "Domestic Short Hair · Classic Tabby",
    coat: "Short Hair",
    suburb: "Liverpool",
    region: "south-west",
    distanceKm: 24,
    sourceType: "gumtree",
    shelter: "Community Rehome · via Gumtree",
    rehomeContext: "Owner rehoming due to severe family allergy",
    verifiedMinsAgo: 14,
    feeCategory: "waived",
    feeDisplay: "Free ($0)",
    careCategory: "none",
    specialNeedsLabel: null,
    archetype: "Gentle Soul",
    energy: "chill",
    vibe: ["quiet", "lively", "busy"],
    indoorOnly: true,
    kidFriendly: true,
    catFriendly: false,
    dogFriendly: true,
    tlcType: "confident",
    quirk: "Rolls onto her back for tummy rubs whenever you walk past",
    bio: "Pebbles is a calm, affectionate 5-year-old tabby whose family is heartbreakingly rehoming her due to a newly diagnosed severe allergy. She has lived happily indoors with school-aged kids and a friendly dog, and simply wants a safe, loving home.",
    goodToKnow: [
      "$0 rehoming fee to a verified loving home",
      "Strictly indoor home",
      "Comfortable with kids & dogs",
      "Annual booster vaccination currently due",
    ],
    vetChecklist: [
      { label: "Desexed", done: true },
      { label: "Microchipped", done: true },
      { label: "Vaccination due", done: false },
    ],
    microchipId: "953010003948112",
    vetCardSummary: "Desexed ✓ · Microchipped ✓ · Vaccination due",
    imageUrl: "/cats/pebbles.jpg",
    jitStatus: "available",
    applyUrl: "https://www.gumtree.com.au",
  },
  {
    id: "ziggy",
    name: "Ziggy",
    ageText: "3 yrs",
    lifeStage: "Adult",
    breed: "Domestic Short Hair · Mackerel Tabby",
    coat: "Short Hair",
    suburb: "Campbelltown",
    region: "south-west",
    distanceKm: 26,
    sourceType: "shelter",
    shelter: "Campbelltown Animal Care Facility",
    rehomeContext: null,
    verifiedMinsAgo: 35,
    feeCategory: "under150",
    feeDisplay: "$95",
    careCategory: "fiv",
    specialNeedsLabel: "FIV+ Friendly",
    archetype: "Balanced Buddy",
    energy: "balanced",
    vibe: ["lively", "quiet", "busy"],
    indoorOnly: true,
    kidFriendly: true,
    catFriendly: true,
    dogFriendly: true,
    tlcType: "medical",
    quirk: "Kneads biscuits on fleece blankets with all four paws",
    bio: "Ziggy is a big-cheeked tabby sweetheart who loves everyone he meets—including dogs and gentle kids. He tested positive for FIV, which simply means he must live strictly indoors where he can enjoy a normal, full-length lifespan.",
    goodToKnow: [
      "FIV+ (lives a normal life indoors)",
      "Good with dogs, cats & kids",
      "Zero daily medication required",
      "Includes lifetime NSW registration",
    ],
    vetChecklist: [
      { label: "Desexed", done: true },
      { label: "Microchipped", done: true },
      { label: "Vaccinated", done: true },
    ],
    microchipId: "953010002298741",
    vetCardSummary: "Desexed ✓ · Microchipped ✓ · Vaccinated ✓",
    imageUrl: "/cats/ziggy.jpg",
    jitStatus: "available",
    applyUrl: "https://campbelltown.nsw.gov.au",
  },
  {
    id: "maple-and-oats",
    name: "Maple & Oats",
    ageText: "2 yrs",
    lifeStage: "Adult",
    breed: "Domestic Short Hair · Tuxedo & Ginger",
    coat: "Short Hair",
    suburb: "Marrickville",
    region: "inner-west",
    distanceKm: 3,
    sourceType: "shelter",
    shelter: "Inner City Strays via PetRescue",
    rehomeContext: null,
    verifiedMinsAgo: 9,
    feeCategory: "250plus",
    feeDisplay: "$320 (Pair)",
    careCategory: "bonded",
    specialNeedsLabel: "Bonded Pair",
    archetype: "Chill Roommate",
    energy: "balanced",
    vibe: ["busy", "quiet", "lively"],
    indoorOnly: true,
    kidFriendly: true,
    catFriendly: true,
    dogFriendly: false,
    tlcType: "confident",
    quirk: "Always sleep curled up together in a sunny patch",
    bio: "Because Maple and Oats keep each other entertained all day, they are the ultimate match for busy professionals. Maple is the confident greeter at the front door, while Oats is the quiet purr-machine who joins you on the couch.",
    goodToKnow: [
      "Adopted together as a bonded pair",
      "Ideal for full-time workers (they have each other)",
      "Strictly indoor home",
      "Friendly with gentle children",
    ],
    vetChecklist: [
      { label: "Both Desexed", done: true },
      { label: "Both Microchipped", done: true },
      { label: "Both Vaccinated", done: true },
    ],
    microchipId: "953010006019283",
    vetCardSummary: "Both Desexed ✓ · Microchipped ✓ · Vaccinated ✓",
    imageUrl: "/cats/maple-and-oats.jpg",
    jitStatus: "available",
    applyUrl: "https://petrescue.com.au",
  },
  {
    id: "cleo",
    name: "Cleo",
    ageText: "1.5 yrs",
    lifeStage: "Juvenile",
    breed: "Domestic Medium Hair · Calico",
    coat: "Medium Hair",
    suburb: "Glendenning",
    region: "western",
    distanceKm: 25,
    sourceType: "shelter",
    shelter: "Blacktown BARC",
    rehomeContext: null,
    verifiedMinsAgo: 42,
    feeCategory: "under150",
    feeDisplay: "$120",
    careCategory: "none",
    specialNeedsLabel: null,
    archetype: "Balanced Buddy",
    energy: "balanced",
    vibe: ["lively", "busy"],
    indoorOnly: false,
    kidFriendly: true,
    catFriendly: true,
    dogFriendly: true,
    tlcType: "confident",
    quirk: "Plays fetch with crinkled receipt paper balls",
    bio: "Cleo is past the chaotic baby-kitten phase while keeping all her playful charm. Friendly with kids, cats, and dogs, she adapts effortlessly to lively households and loves interactive play before bedtime.",
    goodToKnow: [
      "Good with kids, cats & dogs",
      "Indoors or secure catio access",
      "Playful evening routine, calm sleeper",
      "Tolerates standard workday hours",
    ],
    vetChecklist: [
      { label: "Desexed", done: true },
      { label: "Microchipped", done: true },
      { label: "Vaccinated", done: true },
    ],
    microchipId: "953010005582910",
    vetCardSummary: "Desexed ✓ · Microchipped ✓ · Vaccinated ✓",
    imageUrl: "/cats/cleo.jpg",
    jitStatus: "available",
    applyUrl: "https://blacktown.nsw.gov.au",
  },
  {
    id: "jasper",
    name: "Jasper",
    ageText: "9 yrs",
    lifeStage: "Senior",
    breed: "Domestic Long Hair · Ginger & White",
    coat: "Long Hair",
    suburb: "Ingleside",
    region: "north-shore",
    distanceKm: 23,
    sourceType: "shelter",
    shelter: "Maggie's Rescue via PetRescue",
    rehomeContext: null,
    verifiedMinsAgo: 38,
    feeCategory: "waived",
    feeDisplay: "Waived ($0)",
    careCategory: "none",
    specialNeedsLabel: null,
    archetype: "Purr Motor",
    energy: "velcro",
    vibe: ["quiet", "lively"],
    indoorOnly: true,
    kidFriendly: true,
    catFriendly: true,
    dogFriendly: false,
    tlcType: "confident",
    quirk: "Snores very softly when deeply asleep on your lap",
    bio: "Jasper is a cloud-soft senior boy whose adoption fee has been sponsored to help him find a cosy retirement sofa. He gets along smoothly with other cats and gentle children, asking for nothing more than warm blankets and chin rubs.",
    goodToKnow: [
      "Sponsored $0 senior adoption fee",
      "Strictly indoor home",
      "Instant lap cat with gentle purr",
      "Good with other cats & respectful kids",
    ],
    vetChecklist: [
      { label: "Desexed", done: true },
      { label: "Microchipped", done: true },
      { label: "Senior Vet Check & Vaccinated", done: true },
    ],
    microchipId: "953010001829304",
    vetCardSummary: "Desexed ✓ · Microchipped ✓ · Senior Vet Check ✓",
    imageUrl: "/cats/jasper.jpg",
    jitStatus: "available",
    applyUrl: "https://maggiesrescue.org",
  },
];

function parseNumericFee(feeDisplay: string): number {
  const m = feeDisplay.match(/\$(\d+)/);
  return m ? Number(m[1]) : 0;
}

function uiCoatToDbCoat(coat: UiCoatLabel): CoatLength {
  if (coat === "Long Hair") return "Long";
  if (coat === "Medium Hair") return "Medium";
  return "Short";
}

function dbCoatToUiCoat(coat: CoatLength): UiCoatLabel {
  if (coat === "Long") return "Long Hair";
  if (coat === "Medium") return "Medium Hair";
  return "Short Hair";
}

function uiRegionToDbRegion(region: UiRegionSlug): SydneyRegion {
  if (region === "inner-west") return "Inner West";
  if (region === "north-shore") return "North Shore";
  if (region === "south-west") return "South Sydney & St George";
  return "Western Sydney";
}

function dbRegionToUiRegion(region: string): UiRegionSlug {
  const r = region.toLowerCase();
  if (r.includes("inner") || r.includes("east")) return "inner-west";
  if (r.includes("north")) return "north-shore";
  if (r.includes("south")) return "south-west";
  return "western";
}

function inferPlatform(cat: UiCat): SourcePlatform {
  if (cat.sourceType === "gumtree") return "gumtree";
  if (cat.shelter.toLowerCase().includes("cat protection")) return "cpsnsw";
  if (cat.shelter.toLowerCase().includes("rspca")) return "rspcansw";
  return "petrescue";
}

export const SEED_CATS: Cat[] = PROTOTYPE_CATS.map((u) => {
  const desexed = !u.vetCardSummary.toLowerCase().includes("not yet desexed");
  const vaccinated = !u.vetCardSummary.toLowerCase().includes("vaccination due");
  return {
    id: u.id,
    source_platform: inferPlatform(u),
    source_listing_id: u.id,
    canonical_url: u.applyUrl,
    name: u.name,
    suburb: u.suburb,
    region: uiRegionToDbRegion(u.region),
    life_stage: u.lifeStage,
    age_label: u.ageText,
    breed: u.breed,
    coat: uiCoatToDbCoat(u.coat),
    fee_aud: parseNumericFee(u.feeDisplay),
    desexed,
    microchipped: true,
    vaccinated,
    microchip_number: u.microchipId,
    image_url: u.imageUrl,
    bio_raw: u.bio,
    archetype: u.archetype,
    quirk: u.quirk,
    traits_json: {
      energy:
        u.energy === "velcro"
          ? "high"
          : u.energy === "balanced"
            ? "moderate"
            : "low",
      vibe:
        u.energy === "velcro"
          ? "velcro"
          : u.energy === "chill"
            ? "independent"
            : "calm",
      kid_friendly: u.kidFriendly,
      cat_friendly: u.catFriendly,
      dog_friendly: u.dogFriendly,
      indoor_only: u.indoorOnly,
      tlc_level:
        u.tlcType === "medical"
          ? "special_needs"
          : u.tlcType === "shy"
            ? "extra_patience"
            : "standard",
      bonded_pair: u.careCategory === "bonded" || undefined,
      fiv_positive: u.careCategory === "fiv" || undefined,
      shelter_display: u.shelter,
      rehome_context: u.rehomeContext,
      distance_km: u.distanceKm,
      ui_region: u.region,
      fee_display: u.feeDisplay,
      fee_category: u.feeCategory,
      care_category: u.careCategory,
      special_needs_label: u.specialNeedsLabel,
      ui_energy: u.energy,
      ui_vibe: u.vibe,
      ui_tlc: u.tlcType,
      good_to_know: u.goodToKnow,
      vet_checklist: u.vetChecklist,
      vet_card_summary: u.vetCardSummary,
      jit_status: u.jitStatus,
    },
    status: "available",
    last_verified_at: "2026-12-10T05:30:00.000Z",
    created_at: "2026-12-08T02:00:00.000Z",
  };
});

export function mapSupabaseCatToUiCat(row: Cat): UiCat {
  const t = row.traits_json || ({} as Cat["traits_json"]);
  const isGumtree = row.source_platform === "gumtree";

  const feeCategory: UiFeeCategory =
    t.fee_category ||
    (row.fee_aud === 0
      ? "waived"
      : row.fee_aud < 150
        ? "under150"
        : row.fee_aud <= 250
          ? "150to250"
          : "250plus");

  const feeDisplay =
    t.fee_display ||
    (row.fee_aud === 0 ? "Free ($0)" : `$${row.fee_aud}`);

  const careCategory: UiCareCategory =
    t.care_category ||
    (t.fiv_positive ? "fiv" : t.bonded_pair ? "bonded" : "none");

  const specialNeedsLabel =
    t.special_needs_label !== undefined
      ? t.special_needs_label
      : careCategory === "fiv"
        ? "FIV+ Friendly"
        : careCategory === "bonded"
          ? "Bonded Pair"
          : null;

  const defaultShelter =
    row.source_platform === "cpsnsw"
      ? "Cat Protection Society NSW"
      : row.source_platform === "rspcansw"
        ? "RSPCA NSW"
        : row.source_platform === "gumtree"
          ? "Community Rehome · via Gumtree"
          : "PetRescue NSW";

  const uiEnergy: UiEnergy =
    t.ui_energy ||
    (t.vibe === "velcro"
      ? "velcro"
      : t.vibe === "independent" || t.energy === "low"
        ? "chill"
        : "balanced");

  const uiVibe: UiVibe[] =
    t.ui_vibe ||
    (t.energy === "high" ? ["lively", "quiet"] : ["quiet", "busy"]);

  const uiTlc: UiTlc =
    t.ui_tlc ||
    (t.tlc_level === "special_needs"
      ? "medical"
      : t.tlc_level === "extra_patience"
        ? "shy"
        : "confident");

  const vetChecklist = t.vet_checklist || [
    { label: row.desexed ? "Desexed" : "Not yet desexed", done: row.desexed },
    {
      label: row.microchipped ? "Microchipped" : "Microchip pending",
      done: row.microchipped,
    },
    {
      label: row.vaccinated ? "Vaccinated" : "Vaccination due",
      done: row.vaccinated,
    },
  ];

  const vetCardSummary =
    t.vet_card_summary ||
    [
      row.desexed ? "Desexed ✓" : "Not yet desexed",
      row.microchipped ? "Microchipped ✓" : "Microchip pending",
      row.vaccinated ? "Vaccinated ✓" : "Vaccination due",
    ].join(" · ");

  const goodToKnow = t.good_to_know || [
    t.indoor_only ? "Strictly indoor home" : "Indoors or secure catio access",
    t.kid_friendly ? "Friendly with gentle children" : "Best in an adult or teen household",
    t.cat_friendly ? "Can live with other gentle cats" : "Prefers to be the only cat",
    t.dog_friendly ? "Socialised with cat-savvy dogs" : "Best in a home without dogs",
  ];

  const minsSinceVerified = row.last_verified_at
    ? Math.max(
        5,
        Math.min(
          59,
          Math.round((Date.now() - new Date(row.last_verified_at).getTime()) / 60000)
        )
      )
    : 18;

  return {
    id: row.source_listing_id || row.id,
    dbId: row.id,
    name: row.name,
    ageText: row.age_label,
    lifeStage: row.life_stage,
    breed: row.breed,
    coat: dbCoatToUiCoat(row.coat),
    suburb: row.suburb,
    region: t.ui_region || dbRegionToUiRegion(row.region),
    distanceKm: t.distance_km ?? 12,
    sourceType: isGumtree ? "gumtree" : "shelter",
    shelter: t.shelter_display || defaultShelter,
    rehomeContext: t.rehome_context ?? null,
    verifiedMinsAgo: minsSinceVerified,
    feeCategory,
    feeDisplay,
    careCategory,
    specialNeedsLabel,
    archetype: row.archetype,
    energy: uiEnergy,
    vibe: uiVibe,
    indoorOnly: Boolean(t.indoor_only),
    kidFriendly: Boolean(t.kid_friendly),
    catFriendly: Boolean(t.cat_friendly),
    dogFriendly: Boolean(t.dog_friendly),
    tlcType: uiTlc,
    quirk: row.quirk,
    bio: row.bio_raw,
    goodToKnow,
    vetChecklist,
    microchipId: row.microchip_number || "Verified on file",
    vetCardSummary,
    imageUrl: resolveCatImageSrc(row.image_url),
    jitStatus: t.jit_status || "available",
    applyUrl: row.canonical_url,
  };
}
