import { NextResponse } from "next/server";
import { getSupabaseAnonClient } from "@/lib/supabase";
import {
  mapSupabaseCatToUiCat,
  PROTOTYPE_CATS,
} from "@/data/seedCats";
import type { Cat } from "@/types/cat";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = getSupabaseAnonClient();

  if (!supabase) {
    return NextResponse.json({
      cats: PROTOTYPE_CATS,
      source: "prototype_fallback",
    });
  }

  const { data, error } = await supabase
    .from("cats")
    .select("*")
    .eq("status", "available")
    .order("last_verified_at", { ascending: false })
    .limit(200);

  if (error || !data || data.length < PROTOTYPE_CATS.length) {
    if (error) {
      console.warn("[/api/cats] Falling back to prototype cats:", error.message);
    }
    return NextResponse.json({
      cats: PROTOTYPE_CATS,
      source: "prototype_fallback",
    });
  }

  const uiCats = (data as Cat[]).map(mapSupabaseCatToUiCat);

  return NextResponse.json({
    cats: uiCats,
    source: "supabase",
  });
}
