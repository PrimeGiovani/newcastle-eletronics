"use server";
import { revalidatePath } from "next/cache";
import { slugify } from "@/lib/utils";
import { staff } from "./staff";

/* ───────── Categories & brands ───────── */
export async function saveCategory(fd: FormData) {
  const { sb } = await staff();
  const name = String(fd.get("name") ?? "").trim();
  if (name.length < 2) return;
  await sb.from("categories").insert({
    name,
    slug: slugify(String(fd.get("slug") || name)),
    description: String(fd.get("description") ?? ""),
    parent_id: fd.get("parent_id") || null,
    image_url: fd.get("image_url") || null,
    sort_order: Number(fd.get("sort_order") || 0),
  });
  revalidatePath("/", "layout");
}
export async function deleteCategory(fd: FormData) {
  const { sb } = await staff(["admin"]);
  await sb
    .from("categories")
    .update({ is_active: false })
    .eq("id", String(fd.get("id")));
  revalidatePath("/", "layout");
}
export async function saveBrand(fd: FormData) {
  const { sb } = await staff();
  const name = String(fd.get("name") ?? "").trim();
  if (name.length >= 2) await sb.from("brands").insert({ name, slug: slugify(name) });
  revalidatePath("/admin/categories");
}

/** Category picture: an uploaded file wins, otherwise the chosen product photo. */
export async function setCategoryImage(fd: FormData) {
  const { sb } = await staff();
  const id = String(fd.get("id") ?? "");
  if (!id) return;
  let url = String(fd.get("product_image") ?? "").trim();
  const file = fd.get("file");
  if (file instanceof File && file.size > 0) {
    if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type) || file.size > 5 * 1024 * 1024) return;
    const path = `categories/${id}/${crypto.randomUUID()}.${file.type.split("/")[1]}`;
    const { error } = await sb.storage.from("product-images").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
    if (error) throw new Error(error.message);
    url = sb.storage.from("product-images").getPublicUrl(path).data.publicUrl;
  }
  // Only our own photos (/products/…) or files in Supabase Storage, so next/image can always load them
  if (!url || !(url.startsWith("/") || url.includes("/storage/v1/object/public/"))) return;
  await sb.from("categories").update({ image_url: url }).eq("id", id);
  revalidatePath("/", "layout");
}
