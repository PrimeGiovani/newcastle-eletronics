/** Generates supabase/seed.sql from lib/seed-data.ts  →  node --experimental-strip-types scripts/generate-seed.ts */
import { writeFileSync } from "node:fs";
import { brands, categories, coupons, products, reviews } from "../lib/seed-data.ts";

const q = (v: unknown): string =>
  v === null || v === undefined
    ? "null"
    : typeof v === "number" || typeof v === "boolean"
      ? String(v)
      : `'${String(v).replace(/'/g, "''")}'`;
const arr = (a: string[]) => `array[${a.map(q).join(",")}]::text[]`;
const out: string[] = ["-- Newcastle Electronics product catalogue (from data/product-list.csv). Safe to re-run.", "begin;"];

for (const b of brands) out.push(`insert into brands (slug, name) values (${q(b.slug)}, ${q(b.name)}) on conflict (slug) do nothing;`);
for (const c of categories.filter((c) => !c.parentSlug).concat(categories.filter((c) => c.parentSlug)))
  out.push(
    `insert into categories (slug, name, description, image_url, sort_order, parent_id) values (${q(c.slug)}, ${q(c.name)}, ${q(c.description)}, ${q(c.image)}, ${c.sortOrder}, ${c.parentSlug ? `(select id from categories where slug = ${q(c.parentSlug)})` : "null"}) on conflict (slug) do nothing;`,
  );
products.forEach((p, idx) => {
  out.push(`insert into products (slug, sku, name, brand_id, category_id, short_description, description, highlights, specs, warranty, price, compare_at_price, status, is_featured, is_best_seller, is_new, installable, coming_soon, price_on_request, sort_order, flash_deal_ends_at, rating_avg, rating_count, sold_count)
values (${q(p.slug)}, ${q(p.sku)}, ${q(p.name)}, (select id from brands where slug = ${q(p.brandSlug)}), (select id from categories where slug = ${q(p.categorySlug)}), ${q(p.shortDescription)}, ${q(p.description)}, ${arr(p.highlights)}, ${q(JSON.stringify(p.specs))}::jsonb, ${q(p.warranty)}, ${p.price}, ${q(p.compareAtPrice)}, 'active', ${p.isFeatured}, ${p.isBestSeller}, ${p.isNew}, ${p.installable}, ${p.comingSoon}, ${p.priceOnRequest}, ${idx + 1}, ${q(p.flashDealEndsAt)}, ${p.rating}, ${p.reviewCount}, ${p.soldCount}) on conflict (slug) do nothing;`);
  p.images.forEach((url, i) =>
    out.push(
      `insert into product_images (product_id, url, alt, sort_order) select id, ${q(url)}, ${q(p.name)}, ${i} from products where slug = ${q(p.slug)} and not exists (select 1 from product_images pi join products pp on pp.id = pi.product_id where pp.slug = ${q(p.slug)} and pi.sort_order = ${i});`,
    ),
  );
  out.push(`update inventory set quantity = ${p.stock} where product_id = (select id from products where slug = ${q(p.slug)});`);
});
for (const c of coupons)
  out.push(
    `insert into coupons (code, type, value, min_subtotal, max_discount) values (${q(c.code)}, ${q(c.type)}, ${c.value}, ${c.minSubtotal}, ${q(c.maxDiscount)}) on conflict (code) do nothing;`,
  );
// Genuine customer reviews from data/reviews.csv (requires migration 0003_reviews.sql)
for (const r of reviews) {
  const p = products.find((x) => x.id === r.productId)!;
  out.push(`insert into reviews (product_id, user_id, author_name, rating, title, body, verified_purchase, status, source, created_at)
select id, null, ${q(r.author)}, ${r.rating}, ${q(r.title)}, ${q(r.body)}, ${r.verified}, 'approved', 'imported', ${q(r.createdAt)} from products where slug = ${q(p.slug)}
and not exists (select 1 from reviews rv join products pp on pp.id = rv.product_id where pp.slug = ${q(p.slug)} and rv.author_name = ${q(r.author)} and rv.body = ${q(r.body)});`);
}
out.push("commit;");
writeFileSync(new URL("../supabase/seed.sql", import.meta.url), out.join("\n") + "\n");
console.log(`seed.sql written: ${products.length} products, ${categories.length} categories, ${reviews.length} reviews`);
