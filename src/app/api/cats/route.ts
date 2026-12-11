import { NextResponse } from "next/server";
import { getDirectoryCats } from "@/lib/catsServer";

export const dynamic = "force-dynamic";

export async function GET() {
  const result = await getDirectoryCats();
  return NextResponse.json(result);
}
