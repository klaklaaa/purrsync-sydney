import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase";
import type { CatStatus, VerifyListingResponse } from "@/types/cat";

const TIMEOUT_MS = 1500;

const TOMBSTONE_PATTERNS: Array<{ pattern: RegExp; status: CatStatus; reason: string }> = [
  {
    pattern: /\b(has been adopted|already adopted|status:\s*adopted|found (a|their) forever home)\b/i,
    status: "adopted",
    reason: "Listing indicates this cat has been adopted.",
  },
  {
    pattern: /\b(on hold|adoption pending|application pending|reserved)\b/i,
    status: "on_hold",
    reason: "Listing is currently on hold or pending adoption.",
  },
  {
    pattern: /\b(listing (has )?ended|no longer available|ad has been removed|page not found)\b/i,
    status: "removed",
    reason: "Listing is no longer available.",
  },
];

async function updateCatStatusInSupabase(
  catId: string,
  status: CatStatus,
  checkedAt: string
) {
  const supabase = getSupabaseAdminClient();
  if (!supabase || !catId) return;

  const { error } = await supabase
    .from("cats")
    .update({
      status,
      last_verified_at: checkedAt,
    })
    .eq("id", catId);

  if (error) {
    console.error("[/api/verify-listing] Failed to update Supabase:", error.message);
  }
}

export async function POST(req: NextRequest) {
  const checkedAt = new Date().toISOString();

  let body: { catId?: string; canonicalUrl?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400 }
    );
  }

  const { catId, canonicalUrl } = body;
  if (!canonicalUrl || typeof canonicalUrl !== "string") {
    return NextResponse.json(
      { error: "canonicalUrl is required" },
      { status: 400 }
    );
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(canonicalUrl);
    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      throw new Error("Unsupported protocol");
    }
  } catch {
    return NextResponse.json(
      { error: "Invalid canonicalUrl" },
      { status: 400 }
    );
  }

  const headers = {
    "User-Agent":
      process.env.INGEST_USER_AGENT ||
      "PurrSyncSydney/1.0 (+https://purrsync.sydney)",
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  };

  try {
    // 1. Fast HEAD check with 1.5s timeout
    let response = await fetch(parsedUrl.toString(), {
      method: "HEAD",
      headers,
      redirect: "follow",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    // Some shelters block HEAD (405/403) — fall back to a bounded GET
    if (response.status === 405 || response.status === 403) {
      response = await fetch(parsedUrl.toString(), {
        method: "GET",
        headers,
        redirect: "follow",
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    }

    if (response.status === 404 || response.status === 410) {
      if (catId) {
        await updateCatStatusInSupabase(catId, "adopted", checkedAt);
      }
      const payload: VerifyListingResponse = {
        live: false,
        status: "adopted",
        reason: `Source returned HTTP ${response.status} (listing removed or adopted).`,
        checkedAt,
      };
      return NextResponse.json(payload);
    }

    // If we got HTML (via GET or redirect), inspect the first ~32KB for tombstone phrases
    const contentType = response.headers.get("content-type") || "";
    if (response.ok && contentType.includes("text/html")) {
      const html = (await response.text()).slice(0, 32768);
      for (const rule of TOMBSTONE_PATTERNS) {
        if (rule.pattern.test(html)) {
          if (catId) {
            await updateCatStatusInSupabase(catId, rule.status, checkedAt);
          }
          const payload: VerifyListingResponse = {
            live: false,
            status: rule.status,
            reason: rule.reason,
            checkedAt,
          };
          return NextResponse.json(payload);
        }
      }
    }

    if (catId) {
      await updateCatStatusInSupabase(catId, "available", checkedAt);
    }

    const payload: VerifyListingResponse = {
      live: true,
      status: "available",
      checkedAt,
    };
    return NextResponse.json(payload);
  } catch (err) {
    // Timeout or network hiccup: fail open so we don't falsely tombstone a live rescue listing
    const message =
      err instanceof Error ? err.message : "Verification request timed out";
    const payload: VerifyListingResponse = {
      live: true,
      status: "available",
      reason: `Live check skipped (${message}); opening source listing.`,
      checkedAt,
    };
    return NextResponse.json(payload);
  }
}
