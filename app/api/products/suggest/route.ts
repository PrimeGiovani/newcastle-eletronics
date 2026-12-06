import { NextResponse } from "next/server";
import { suggestProducts } from "@/lib/catalog";

/** Public: product name suggestions for the header search box. GET /api/products/suggest?q=gas+hob */
export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim().slice(0, 60);
  const items = q.length < 2 ? [] : await suggestProducts(q);
  return NextResponse.json({ items }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
}
