"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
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
export async function toggleCoupon(fd: FormData) {
  const { sb } = await staff();
  await sb
    .from("coupons")
    .update({ active: fd.get("active") === "true" })
    .eq("id", String(fd.get("id")));
  revalidatePath("/admin/marketing");
}
