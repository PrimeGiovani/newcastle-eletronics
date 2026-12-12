import { NextResponse } from "next/server";
import { findProductsByIds } from "@/lib/catalog";

/** Public: fresh product data for compare / cart re-validation. GET /api/products?ids=a,b,c
 *  Only active products come back, so archived ones drop out of carts, wishlists and compare lists.
 *  503 when the database could not be read, so clients never mistake an outage for "everything was archived". */
export async function GET(req: Request) {
  const ids = (new URL(req.url).searchParams.get("ids") ?? "").split(",").filter(Boolean).slice(0, 50);
  const items = await findProductsByIds(ids);
  if (!items) return NextResponse.json({ items: [] }, { status: 503, headers: { "Cache-Control": "no-store" } });
  return NextResponse.json({ items }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
}
