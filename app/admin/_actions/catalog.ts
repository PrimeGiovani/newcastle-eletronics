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
