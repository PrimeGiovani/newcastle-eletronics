"use server";
import { revalidatePath } from "next/cache";
import { staff } from "./staff";

/* ───────── Support ───────── */
export async function replyTicket(fd: FormData) {
  const { me, sb } = await staff();
  const ticketId = String(fd.get("ticketId")),
    body = String(fd.get("body") ?? "").trim();
  if (body) await sb.from("ticket_messages").insert({ ticket_id: ticketId, author_id: me.user.id, is_staff: true, body });
  await sb
    .from("support_tickets")
    .update({ status: String(fd.get("status") || "pending"), updated_at: new Date().toISOString() })
    .eq("id", ticketId);
  revalidatePath("/admin/tickets");
}

export async function updateLeadStatus(fd: FormData) {
  const { sb } = await staff();
  const table = fd.get("table") === "solar_consultations" ? "solar_consultations" : "leads";
  await sb
    .from(table)
    .update({ status: String(fd.get("status")) })
    .eq("id", String(fd.get("id")));
  revalidatePath("/admin/marketing");
}
