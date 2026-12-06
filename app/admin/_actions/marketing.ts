"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { HERO_TILE_PLACEMENT } from "@/lib/catalog";
import { staff } from "./staff";

/* ───────── Marketing ───────── */
export async function saveCoupon(fd: FormData) {
  const { sb } = await staff();
  const p = z
    .object({
      code: z.string().trim().toUpperCase().min(3).max(30),
      type: z.enum(["percent", "fixed"]),
      value: z.coerce.number().positive(),
      min_subtotal: z.coerce.number().min(0),
      max_discount: z.coerce
        .number()
        .positive()
        .optional()
        .or(z.literal("").transform(() => undefined)),
      usage_limit: z.coerce
        .number()
        .int()
        .positive()
        .optional()
        .or(z.literal("").transform(() => undefined)),
      expires_at: z.string().optional(),
    })
    .parse(Object.fromEntries(fd));
  await sb.from("coupons").insert({ ...p, expires_at: p.expires_at ? new Date(p.expires_at).toISOString() : null });
  revalidatePath("/admin/marketing");
}
/** Homepage hero grid: replaces the 4 picks (promotions rows with placement "home_hero_tile", link = product slug). */
export async function saveHeroTiles(fd: FormData) {
  const { sb } = await staff();
  const slugs = [0, 1, 2, 3].map((i) =>
    z
      .string()
      .trim()
      .max(200)
      .parse(fd.get(`slot${i}`) ?? ""),
  );
  const { error: delErr } = await sb.from("promotions").delete().eq("placement", HERO_TILE_PLACEMENT);
  if (delErr) throw new Error(`Could not save homepage hero products: ${delErr.message}`);
  const rows = slugs
    .map((slug, i) => ({
      title: `Homepage hero slot ${i + 1} (set in Admin → Marketing, not a banner)`,
      link: slug,
      placement: HERO_TILE_PLACEMENT,
      sort_order: i,
    }))
    .filter((r) => r.link);
  if (rows.length) {
    const { error } = await sb.from("promotions").insert(rows);
    if (error) throw new Error(`Could not save homepage hero products: ${error.message}`);
  }
  revalidatePath("/");
  revalidatePath("/admin/marketing");
}
export async function toggleCoupon(fd: FormData) {
  const { sb } = await staff();
  await sb
    .from("coupons")
    .update({ active: fd.get("active") === "true" })
    .eq("id", String(fd.get("id")));
  revalidatePath("/admin/marketing");
}
