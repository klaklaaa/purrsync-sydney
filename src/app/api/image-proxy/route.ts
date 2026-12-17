import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const rawUrl = req.nextUrl.searchParams.get("url");
  if (!rawUrl) {
    return NextResponse.redirect(new URL("/images/default-cat-placeholder.png", req.url));
  }

  try {
    const parsed = new URL(rawUrl);
    if (!["http:", "https:"].includes(parsed.protocol)) {
      return NextResponse.redirect(new URL("/images/default-cat-placeholder.png", req.url));
    }

    const upstream = await fetch(parsed.toString(), {
      headers: {
        "User-Agent": "PurrSyncSydney/1.0 (+https://purrsync.sydney)",
        Accept: "image/*,*/*;q=0.8",
      },
      signal: AbortSignal.timeout(5000),
    });

    if (!upstream.ok) {
      return NextResponse.redirect(new URL("/images/default-cat-placeholder.png", req.url));
    }

    const contentType = upstream.headers.get("content-type") || "image/jpeg";
    const buffer = await upstream.arrayBuffer();

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch {
    return NextResponse.redirect(new URL("/images/default-cat-placeholder.png", req.url));
  }
}
