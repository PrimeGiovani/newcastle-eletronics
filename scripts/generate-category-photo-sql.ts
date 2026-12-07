/** Writes supabase/migrations/0008_category_photos.sql from lib/seed-data.ts → node --experimental-strip-types scripts/generate-category-photo-sql.ts */
import { writeFileSync } from "node:fs";
import { categories } from "../lib/seed-data.ts";

const q = (v: string) => `'${v.replace(/'/g, "''")}'`;
const out = [
  "-- Category pictures: replace the placeholder drawings with real product photos (see lib/seed-data.ts).",
  "-- Only replaces empty, drawing or stock pictures, so a picture chosen in Admin → Categories is kept. Safe to re-run.",
  "begin;",
  ...categories
    .filter((c) => c.image.startsWith("/products/photos/"))
    .map(
      (c) =>
        `update categories set image_url = ${q(c.image)} where slug = ${q(c.slug)} and (image_url is null or (image_url not like '/products/photos/%' and image_url not like '%/storage/v1/object/public/%'));`,
    ),
  "commit;",
];
writeFileSync(new URL("../supabase/migrations/0008_category_photos.sql", import.meta.url), out.join("\n") + "\n");
console.log("0008_category_photos.sql written");
