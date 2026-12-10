import { GoogleGenAI, Type } from "@google/genai";
import type { CatTraits } from "../../src/types/cat";

export interface NormalisedBio {
  archetype: string;
  quirk: string;
  traits: CatTraits;
}

const BIO_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    archetype: {
      type: Type.STRING,
      description:
        "A warm, editorial 2-3 word personality archetype (e.g. 'Sunbeam Supervisor', 'Pocket Adventurer', 'Velvet Retiree').",
    },
    quirk: {
      type: Type.STRING,
      description:
        "One short, charming sentence (max 15 words) capturing a specific habit or trait from the bio.",
    },
    energy: {
      type: Type.STRING,
      enum: ["low", "moderate", "high"],
    },
    vibe: {
      type: Type.STRING,
      enum: ["velcro", "independent", "playful", "calm"],
    },
    kid_friendly: { type: Type.BOOLEAN },
    cat_friendly: { type: Type.BOOLEAN },
    dog_friendly: { type: Type.BOOLEAN },
    indoor_only: { type: Type.BOOLEAN },
    tlc_level: {
      type: Type.STRING,
      enum: ["standard", "extra_patience", "special_needs"],
    },
  },
  required: [
    "archetype",
    "quirk",
    "energy",
    "vibe",
    "kid_friendly",
    "cat_friendly",
    "dog_friendly",
    "indoor_only",
    "tlc_level",
  ],
};

function heuristicFallback(bioRaw: string): NormalisedBio {
  const lower = bioRaw.toLowerCase();
  const isFiv = lower.includes("fiv");
  const isShy = lower.includes("shy") || lower.includes("patient") || lower.includes("timid");

  return {
    archetype: isFiv ? "Gentle Soul" : "Sydney Companion",
    quirk: "Looking for a warm spot by a sunlit Sydney window.",
    traits: {
      energy: lower.includes("kitten") || lower.includes("playful") ? "high" : "moderate",
      vibe: lower.includes("lap") || lower.includes("cuddle") ? "velcro" : "calm",
      kid_friendly: !lower.includes("no kids") && !lower.includes("adults only"),
      cat_friendly: !lower.includes("only cat"),
      dog_friendly: lower.includes("dog-friendly") || lower.includes("with dogs"),
      indoor_only: true,
      tlc_level: isFiv ? "special_needs" : isShy ? "extra_patience" : "standard",
      fiv_positive: isFiv || undefined,
      bonded_pair: lower.includes("bonded") || undefined,
    },
  };
}

export async function normaliseBioWithGemini(
  name: string,
  bioRaw: string
): Promise<NormalisedBio> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return heuristicFallback(bioRaw);
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `Normalise this Sydney cat adoption bio for "${name}" into structured traits.\n\nBio:\n${bioRaw}`,
      config: {
        systemInstruction:
          "You are an editorial cat adoption curator for PurrSync Sydney. Extract accurate, honest traits from the rescue bio. Never invent medical claims.",
        responseMimeType: "application/json",
        responseSchema: BIO_SCHEMA,
        temperature: 0.2,
      },
    });

    const text = response.text;
    if (!text) return heuristicFallback(bioRaw);

    const parsed = JSON.parse(text);
    return {
      archetype: parsed.archetype,
      quirk: parsed.quirk,
      traits: {
        energy: parsed.energy,
        vibe: parsed.vibe,
        kid_friendly: Boolean(parsed.kid_friendly),
        cat_friendly: Boolean(parsed.cat_friendly),
        dog_friendly: Boolean(parsed.dog_friendly),
        indoor_only: Boolean(parsed.indoor_only),
        tlc_level: parsed.tlc_level,
      },
    };
  } catch (err) {
    console.warn(`[gemini] Fallback used for ${name}:`, err instanceof Error ? err.message : err);
    return heuristicFallback(bioRaw);
  }
}
