import { NextResponse } from "next/server";
import { getSupabaseAnonClient } from "@/lib/supabase";
import { SEED_CATS } from "@/data/seedCats";
import type { Cat } from "@/types/cat";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = getSupabaseAnonClient();

  if (!supabase) {
    return NextResponse.json({
      cats: SEED_CATS,
      source: "seed",
    });
  }

  const { data, error } = await supabase
    .from("cats")
    .select("*")
    .eq("status", "available")
    .order("last_verified_at", { ascending: false })
    .limit(200);

  if (error) {
    console.error("[/api/cats] Supabase query failed:", error.message);
    return NextResponse.json({
      cats: SEED_CATS,
      source: "seed_fallback",
    });
  }

  return NextResponse.json({
    cats: (data as Cat[]) ?? [],
    source: "supabase",
  });
}
