/** Writes supabase/migrations/0007_product_photos.sql from lib/product-media.ts → node --experimental-strip-types scripts/generate-photo-sql.ts */
import { writeFileSync } from "node:fs";
import { products } from "../lib/seed-data.ts";
import { productMedia } from "../lib/product-media.ts";

const q = (v: string) => `'${v.replace(/'/g, "''")}'`;
const out = [
  "-- Real product photos and flyer features for products that have them (see lib/product-media.ts).",
  "-- Only touches the products listed below: their image links, highlights and specs. Safe to re-run.",
  "begin;",
];
for (const p of products) {
  const m = productMedia[p.sku];
  if (!m) continue;
  out.push(`-- ${p.name}`);
  if (m.images) {
    out.push(`delete from product_images where product_id = (select id from products where sku = ${q(p.sku)});`);
    p.images.forEach((url, i) =>
      out.push(
        `insert into product_images (product_id, url, alt, sort_order) select id, ${q(url)}, ${q(p.name)}, ${i} from products where sku = ${q(p.sku)};`,
      ),
    );
  }
  out.push(
    `update products set highlights = array[${p.highlights.map(q).join(",")}]::text[], specs = ${q(JSON.stringify(p.specs))}::jsonb${m.description ? `, description = ${q(p.description)}` : ""} where sku = ${q(p.sku)};`,
  );
}
out.push("commit;");
writeFileSync(new URL("../supabase/migrations/0007_product_photos.sql", import.meta.url), out.join("\n") + "\n");
console.log("0007_product_photos.sql written");
