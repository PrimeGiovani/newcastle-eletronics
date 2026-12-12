"use server";
import { revalidatePath } from "next/cache";
import { mapProduct } from "@/lib/catalog";
import {
  HOME_IMAGE_SLOTS,
  HOME_PICK_MAX,
  HOME_PICK_SECTIONS,
  HOME_SECTIONS,
  PLACEMENT,
  type HomeImageKey,
  type HomePickSection,
  type HomeSection,
} from "@/lib/homepage-config";
import { isVideoUrl } from "@/lib/video";
import { staff } from "./staff";

/* ───────── Admin → Homepage (rows in `promotions`, see lib/homepage.ts) ───────── */

const done = () => {
  revalidatePath("/");
  revalidatePath("/admin/homepage");
};
const fail = (what: string, e: { message: string } | null) => {
  if (e) throw new Error(`Could not save ${what}: ${e.message}`);
};

/** Show or hide one homepage section. */
export async function setSectionVisible(fd: FormData) {
  const { sb } = await staff();
  const key = String(fd.get("section") ?? "") as HomeSection;
  if (!HOME_SECTIONS.includes(key)) return;
  const { error } = await sb.from("promotions").delete().eq("placement", PLACEMENT.hidden).eq("link", key);
  fail("section visibility", error);
  if (fd.get("visible") !== "true") {
    const { error: e } = await sb
      .from("promotions")
      .insert({ title: `Homepage: ${key} section hidden (Admin → Homepage)`, placement: PLACEMENT.hidden, link: key });
    fail("section visibility", e);
  }
  done();
}

/** Hand-picked products for On sale / New arrivals / Best sellers. All slots empty = automatic. */
export async function saveSectionPicks(fd: FormData) {
  const { sb } = await staff();
  const key = String(fd.get("section") ?? "") as HomePickSection;
  if (!HOME_PICK_SECTIONS.includes(key)) return;
  const slugs = Array.from({ length: HOME_PICK_MAX[key] }, (_, i) =>
    String(fd.get(`pick${i}`) ?? "")
      .trim()
      .slice(0, 200),
  ).filter(Boolean);
  const unique = [...new Set(slugs)];
  const placement = `${PLACEMENT.pickPrefix}${key}`;
  const { error } = await sb.from("promotions").delete().eq("placement", placement);
  fail("products", error);
  if (unique.length) {
    const { error: e } = await sb
      .from("promotions")
      .insert(unique.map((link, i) => ({ title: `Homepage: ${key} product ${i + 1} (Admin → Homepage)`, placement, link, sort_order: i })));
    fail("products", e);
  }
  done();
}

/** Order of On sale / New arrivals / Best sellers on the homepage. */
export async function saveSectionOrder(fd: FormData) {
  const { sb } = await staff();
  const order = HOME_PICK_SECTIONS.map((k, i) => ({ k, pos: Number(fd.get(`order_${k}`) || i + 1) }))
    .sort((a, b) => a.pos - b.pos)
    .map((x) => x.k);
  const { error } = await sb.from("promotions").delete().eq("placement", PLACEMENT.sectionOrder);
  fail("section order", error);
  const { error: e } = await sb.from("promotions").insert(
    order.map((k, i) => ({
      title: `Homepage: product section ${i + 1} (Admin → Homepage)`,
      placement: PLACEMENT.sectionOrder,
      link: k,
      sort_order: i,
    })),
  );
  fail("section order", e);
  done();
}

/** Which categories show as Shop by category tiles, and in what order. */
export async function saveCategoryTiles(fd: FormData) {
  const { sb } = await staff();
  const all = fd.getAll("category").map(String);
  const chosen = all
    .filter((slug) => fd.get(`show_${slug}`) === "on")
    .map((slug) => ({ slug, order: Number(fd.get(`order_${slug}`) || 99) }))
    .sort((a, b) => a.order - b.order);
  const { error } = await sb.from("promotions").delete().eq("placement", PLACEMENT.categoryTile);
  fail("category tiles", error);
  // Every category ticked in the standard order = automatic (new categories then appear by themselves).
  const isDefault = chosen.length === all.length && chosen.every((c, i) => c.slug === all[i]);
  if (chosen.length && !isDefault) {
    const { error: e } = await sb.from("promotions").insert(
      chosen.map((c, i) => ({
        title: `Homepage: category tile ${i + 1} (Admin → Homepage)`,
        placement: PLACEMENT.categoryTile,
        link: c.slug,
        sort_order: i,
      })),
    );
    fail("category tiles", e);
  }
  done();
}

/** Replace one homepage picture: an uploaded file wins, otherwise a product's photo. "restore" brings back the standard picture. */
export async function setHomeImage(fd: FormData) {
  const { sb } = await staff();
  const key = String(fd.get("key") ?? "") as HomeImageKey;
  if (!(key in HOME_IMAGE_SLOTS)) return;
  let url = "";
  let productSlug: string | null = null;
  if (fd.get("restore") !== "true") {
    const file = fd.get("file");
    const product = String(fd.get("product") ?? "").trim();
    if (file instanceof File && file.size > 0) {
      if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type))
        throw new Error("Please upload a JPG, PNG, WebP or AVIF picture.");
      if (file.size > 5 * 1024 * 1024) throw new Error("That picture is over 5MB. Please use a smaller one.");
      const path = `homepage/${key.replace(":", "-")}/${crypto.randomUUID()}.${file.type.split("/")[1]}`;
      const { error } = await sb.storage.from("product-images").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
      fail("picture", error);
      url = sb.storage.from("product-images").getPublicUrl(path).data.publicUrl;
    } else if (product) {
      const { data } = await sb.from("product_listing").select("*").eq("slug", product).eq("status", "active").maybeSingle();
      const photo = data ? mapProduct(data).images.find((u) => !isVideoUrl(u)) : undefined;
      if (!photo) throw new Error("That product has no photo yet (or is archived). Pick another, or upload a picture.");
      url = photo;
      productSlug = product;
    } else return; // nothing chosen
  }
  const { error } = await sb.from("promotions").delete().eq("placement", PLACEMENT.image).eq("link", key);
  fail("picture", error);
  if (url) {
    const { error: e } = await sb.from("promotions").insert({
      title: `Homepage picture: ${HOME_IMAGE_SLOTS[key]} (Admin → Homepage)`,
      placement: PLACEMENT.image,
      link: key,
      image_url: url,
      subtitle: productSlug,
    });
    fail("picture", e);
  }
  done();
}
