"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { staff } from "./staff";

/* ───────── Reviews ───────── */
export async function addReview(fd: FormData) {
  const { sb } = await staff();
  const p = z
    .object({
      productId: z.string().uuid(),
      author: z.string().trim().min(2).max(80),
      rating: z.coerce.number().int().min(1).max(5),
      title: z.string().trim().max(120).optional().default(""),
      body: z.string().trim().min(5).max(2000),
      date: z.string().optional(),
    })
    .parse(Object.fromEntries(fd));
  await sb.from("reviews").insert({
    product_id: p.productId,
    user_id: null,
    author_name: p.author,
    rating: p.rating,
    title: p.title,
    body: p.body,
    verified_purchase: fd.get("verified") === "on",
    status: "approved",
    source: "staff",
    ...(p.date ? { created_at: new Date(p.date).toISOString() } : {}),
  });
  revalidatePath("/", "layout");
}
export async function setReviewStatus(fd: FormData) {
  const { sb } = await staff();
  const status = z.enum(["approved", "pending", "rejected"]).parse(fd.get("status"));
  await sb
    .from("reviews")
    .update({ status })
    .eq("id", String(fd.get("id")));
  revalidatePath("/", "layout");
}
export async function deleteReview(fd: FormData) {
  const { sb } = await staff(["admin"]);
  await sb
    .from("reviews")
    .delete()
    .eq("id", String(fd.get("id")));
  revalidatePath("/", "layout");
}
