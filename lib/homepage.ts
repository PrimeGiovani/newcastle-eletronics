import "server-only";
import { isSupabaseConfigured } from "./supabase/env";
import { createPublicClient } from "./supabase/server";
import { mapProduct } from "./catalog";
import {
  DEFAULT_PRODUCT_SECTION_ORDER,
  HOME_IMAGE_SLOTS,
  HOME_PICK_SECTIONS,
  HOME_SECTIONS,
  PLACEMENT,
  type HomeImageKey,
  type HomePickSection,
  type HomeSection,
} from "./homepage-config";
import type { Product } from "./types";

/**
 * Admin → Homepage settings. Everything is stored as rows in the existing `promotions` table (no extra tables):
 * - placement "home_section_hidden": link = section key. A row means the section is hidden.
 * - placement "home_pick_<section>": link = product slug, sort_order = position.
 * - placement "home_category_tile": link = category slug, sort_order = position. No rows = all categories, default order.
 * - placement "home_section_order": link = on sale / new / best key, sort_order = position.
 * - placement "home_image": link = image key, image_url = picture, subtitle = product slug when it is a product photo.
 */
export type HomepageSettings = {
  hidden: Set<HomeSection>;
  picks: Record<HomePickSection, string[]>;
  categoryTiles: string[];
  /** Order of On sale / New arrivals / Best sellers. */
  productOrder: HomePickSection[];
  images: Partial<Record<HomeImageKey, { url: string; productSlug: string | null }>>;
};

const empty = (): HomepageSettings => ({
  hidden: new Set(),
  picks: { deals: [], new: [], best: [] },
  categoryTiles: [],
  productOrder: [...DEFAULT_PRODUCT_SECTION_ORDER],
  images: {},
});

export async function getHomepageSettings(): Promise<HomepageSettings> {
  const s = empty();
  if (!isSupabaseConfigured()) return s;
  const { data, error } = await createPublicClient()
    .from("promotions")
    .select("placement, link, image_url, subtitle, sort_order")
    .in("placement", [
      PLACEMENT.hidden,
      PLACEMENT.categoryTile,
      PLACEMENT.image,
      PLACEMENT.sectionOrder,
      ...HOME_PICK_SECTIONS.map((k) => `${PLACEMENT.pickPrefix}${k}`),
    ])
    .order("sort_order");
  if (error) console.error(`[homepage] settings: ${error.code ?? ""} ${error.message}`);
  const order: HomePickSection[] = [];
  for (const r of data ?? []) {
    const link = String(r.link ?? "");
    if (r.placement === PLACEMENT.hidden && (HOME_SECTIONS as readonly string[]).includes(link)) s.hidden.add(link as HomeSection);
    else if (r.placement === PLACEMENT.categoryTile && link) s.categoryTiles.push(link);
    else if (r.placement === PLACEMENT.sectionOrder && (HOME_PICK_SECTIONS as readonly string[]).includes(link))
      order.push(link as HomePickSection);
    else if (r.placement === PLACEMENT.image && link in HOME_IMAGE_SLOTS && r.image_url)
      s.images[link as HomeImageKey] = { url: String(r.image_url), productSlug: r.subtitle ? String(r.subtitle) : null };
    else if (String(r.placement).startsWith(PLACEMENT.pickPrefix) && link) {
      const key = String(r.placement).slice(PLACEMENT.pickPrefix.length) as HomePickSection;
      if (key in s.picks) s.picks[key].push(link);
    }
  }
  // Saved order first, then any section missing from it in the standard order.
  if (order.length) s.productOrder = [...new Set([...order, ...DEFAULT_PRODUCT_SECTION_ORDER])];
  // A picture taken from a product that has since been archived is dropped, so the default shows instead.
  const photoSlugs = [...new Set(Object.values(s.images).flatMap((i) => (i?.productSlug ? [i.productSlug] : [])))];
  if (photoSlugs.length) {
    const live = new Set((await activeProductsBySlugs(photoSlugs)).map((p) => p.slug));
    for (const [k, v] of Object.entries(s.images)) if (v?.productSlug && !live.has(v.productSlug)) delete s.images[k as HomeImageKey];
  }
  return s;
}

/** Active products in the order of `slugs`. Archived or draft products are left out (also enforced by RLS). */
export async function activeProductsBySlugs(slugs: string[]): Promise<Product[]> {
  if (!slugs.length || !isSupabaseConfigured()) return [];
  const { data, error } = await createPublicClient().from("product_listing").select("*").in("slug", slugs).eq("status", "active");
  if (error) console.error(`[homepage] picked products: ${error.code ?? ""} ${error.message}`);
  const bySlug = new Map((data ?? []).map((r) => [r.slug as string, mapProduct(r)]));
  return slugs.flatMap((s) => (bySlug.has(s) ? [bySlug.get(s)!] : []));
}

/** The admin's picture for a slot, or `fallback`. */
export const homeImage = (s: HomepageSettings, key: HomeImageKey, fallback: string) => s.images[key]?.url || fallback;
