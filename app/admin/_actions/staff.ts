import "server-only";
import { createClient, requireRole } from "@/lib/supabase/server";

export async function staff(roles: ("admin" | "staff")[] = ["admin", "staff"]) {
  const me = await requireRole(roles);
  if (!me) throw new Error("Forbidden");
  return { me, sb: await createClient() }; // user-scoped client → RLS enforced as a second layer
}
