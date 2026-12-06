"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { staff } from "./staff";

/* ───────── Inventory ───────── */
export async function adjustStock(fd: FormData) {
  const { sb } = await staff();
  const p = z
    .object({
      productId: z.string().uuid(),
      delta: z.coerce
        .number()
        .int()
        .refine((n) => n !== 0),
      reason: z.enum(["restock", "return", "adjustment", "damage"]),
      note: z.string().max(200),
    })
    .parse(Object.fromEntries(fd));
  const { error } = await sb.rpc("adjust_stock", { p_product_id: p.productId, p_delta: p.delta, p_reason: p.reason, p_note: p.note });
  if (error) throw new Error(error.message);
  await sb
    .from("inventory")
    .update({ low_stock_threshold: Number(fd.get("threshold") || 5) })
    .eq("product_id", p.productId);
  revalidatePath("/admin/inventory");
}
