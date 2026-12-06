import { NextResponse } from "next/server";
import { leadSchema } from "@/lib/validation";
import { normalizePhone } from "@/lib/nigeria";
import { assertSameOrigin, clientIp, escapeHtml, rateLimit } from "@/lib/security";
import { createAdminClient } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/email";
import { getSolarProducts } from "@/lib/catalog";
import { recommendSolarPackages, sizeSolarSystem, type Appliance } from "@/lib/solar";
import { site } from "@/lib/config";

const num = (v: unknown, max: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(Math.max(v, 0), max) : 0);

/**
 * Sales-email summary of a calculator request. The sizing and packages are recomputed here from the
 * submitted appliance list, so the email always matches the current catalogue and can't be spoofed.
 */
async function solarSummaryHtml(meta: Record<string, unknown> | undefined) {
  if (!meta || !Array.isArray(meta.appliances)) return "";
  const items: Appliance[] = meta.appliances.slice(0, 50).flatMap((a) =>
    a && typeof a === "object"
      ? [
          {
            name: String((a as Record<string, unknown>).name ?? "Appliance").slice(0, 60),
            watts: num((a as Record<string, unknown>).watts, 20000),
            qty: num((a as Record<string, unknown>).qty, 100),
            hours: num((a as Record<string, unknown>).hours, 24),
            nightHours: num((a as Record<string, unknown>).nightHours, 24),
          },
        ]
      : [],
  );
  const sunHours = num(meta.sunHours, 8) || 4.5;
  const r = sizeSolarSystem(items, { sunHours });
  if (r.peakW === 0) return "";
  const packages = recommendSolarPackages(r, await getSolarProducts());
  const cell = 'style="padding:4px 8px;border:1px solid #ddd"';
  const appliances = items
    .filter((a) => a.qty > 0)
    .map(
      (a) =>
        `<tr><td ${cell}>${escapeHtml(a.name)}</td><td ${cell}>${a.watts} W</td><td ${cell}>${a.qty}</td><td ${cell}>${a.hours} h (${a.nightHours ?? 0} h at night)</td></tr>`,
    )
    .join("");
  const pkgHtml = packages.length
    ? packages
        .map(
          (p, i) =>
            `<p><b>Option ${i + 1}: ${escapeHtml(p.title)}</b></p><ul>${p.lines
              .map(
                (l) =>
                  `<li>${l.qty} × <a href="${site.url}/product/${encodeURIComponent(l.slug)}">${escapeHtml(l.name)}</a> (${escapeHtml(l.detail)})</li>`,
              )
              .join("")}</ul>`,
        )
        .join("")
    : "<p>Load is larger than our standard packages: needs a custom design.</p>";
  return `<h3>Calculator estimate</h3>
<p>Daily usage: ${r.dailyKwh} kWh · Night usage: ${r.nightKwh} kWh · Peak load: ${r.peakW} W · Sun hours: ${sunHours}<br>
Inverter needed: ${r.needKw} kW or more · Battery storage: ${r.needBatteryKwh} kWh · Solar array: ${(r.needPanelW / 1000).toFixed(2)} kWp</p>
<h3>Recommended Newcastle solutions</h3>${pkgHtml}
<h3>Appliances</h3><table style="border-collapse:collapse"><tr><th ${cell}>Appliance</th><th ${cell}>Watts</th><th ${cell}>Qty</th><th ${cell}>Use per day</th></tr>${appliances}</table>`;
}

/** Quotes, contact, installation bookings, solar consultations, support tickets and newsletter sign-ups. */
export async function POST(req: Request) {
  if (!(await assertSameOrigin(req))) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (!rateLimit(`lead:${clientIp(req)}`, 6))
    return NextResponse.json({ error: "Too many requests. Please try again shortly." }, { status: 429 });

  const parsed = leadSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid form" }, { status: 400 });
  const v = parsed.data;
  if (v.website) return NextResponse.json({ ok: true }); // honeypot – silently drop bots
  const phone = normalizePhone(v.phone) ?? v.phone;

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.info("[lead – no database configured]", v.type, v.name, phone);
    return NextResponse.json({ ok: true });
  }
  const sb = createAdminClient();
  let error;
  switch (v.type) {
    case "newsletter":
      ({ error } = await sb.from("newsletter_subscribers").upsert({ email: v.email, unsubscribed_at: null }, { onConflict: "email" }));
      break;
    case "solar_consultation":
      ({ error } = await sb.from("solar_consultations").insert({
        name: v.name,
        email: v.email || null,
        phone,
        state: v.state,
        property_type: v.product,
        message: v.message,
        calculator: v.meta ?? null,
      }));
      break;
    case "support": {
      const { data: t, error: e } = await sb
        .from("support_tickets")
        .insert({ name: v.name, email: v.email || null, phone, subject: v.product ? `Order ${v.product}` : "Support request" })
        .select("id")
        .single();
      error = e;
      if (t) await sb.from("ticket_messages").insert({ ticket_id: t.id, body: v.message || "(no message)" });
      break;
    }
    default:
      ({ error } = await sb.from("leads").insert({
        type: v.type,
        name: v.name,
        email: v.email || null,
        phone,
        state: v.state,
        product: v.product,
        preferred_date: v.preferredDate || null,
        message: v.message,
        meta: v.meta ?? null,
      }));
  }
  if (error) {
    console.error(error);
    return NextResponse.json({ error: "Could not submit. Please try WhatsApp instead." }, { status: 500 });
  }

  if (v.type !== "newsletter" && process.env.ADMIN_NOTIFY_EMAIL) {
    const extra = v.type === "solar_consultation" ? await solarSummaryHtml(v.meta).catch(() => "") : "";
    await sendEmail(
      process.env.ADMIN_NOTIFY_EMAIL,
      `New ${v.type.replace("_", " ")} – ${v.name}`,
      `<p><b>${escapeHtml(v.name)}</b> · ${escapeHtml(phone)} · ${escapeHtml(v.email ?? "")}</p><p>State: ${escapeHtml(v.state)}<br>Product: ${escapeHtml(v.product)}<br>Date: ${escapeHtml(v.preferredDate)}</p><p>${escapeHtml(v.message)}</p>${extra}`,
    );
  }
  return NextResponse.json({ ok: true });
}
