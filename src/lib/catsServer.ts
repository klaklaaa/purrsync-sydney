import { getSupabaseAnonClient } from "@/lib/supabase";
import { mapSupabaseCatToUiCat, PROTOTYPE_CATS } from "@/data/seedCats";
import type { Cat, UiCat } from "@/types/cat";

export async function getDirectoryCats(): Promise<{
  cats: UiCat[];
  source: "supabase" | "prototype_fallback";
}> {
  const supabase = getSupabaseAnonClient();
  if (!supabase) {
    return { cats: PROTOTYPE_CATS, source: "prototype_fallback" };
  }

  const { data, error } = await supabase
    .from("cats")
    .select("*")
    .eq("status", "available")
    .order("last_verified_at", { ascending: false })
    .limit(200);

  if (error || !data || data.length === 0) {
    if (error) {
      console.warn("[getDirectoryCats] Falling back to prototype cats:", error.message);
    }
    return { cats: PROTOTYPE_CATS, source: "prototype_fallback" };
  }

  return {
    cats: (data as Cat[]).map(mapSupabaseCatToUiCat),
    source: "supabase",
  };
}
