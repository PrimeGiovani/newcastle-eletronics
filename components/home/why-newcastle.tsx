import { BadgeCheck, Headphones, Zap } from "lucide-react";
import { SectionHeader } from "@/components/ui/misc";
import { site } from "@/lib/config";

/** Three reasons that are not already in the trust strip (years, delivery, swap and payments live there). */
export function WhyNewcastle() {
  return (
    <section className="section container pt-0 sm:pt-0">
      <SectionHeader
        center
        eyebrow="Why Newcastle"
        title="Reliable by name. We stand behind it."
        subtitle="One Newcastle standard on every product, so you get reliable appliances, fair prices and real accountability."
      />
      <div className="grid gap-5 md:grid-cols-3">
        {(
          [
            [BadgeCheck, "One trusted brand", "Every product carries the Newcastle name, backed by our own team and a 7-day swap policy."],
            [
              Zap,
              "Built for Nigerian homes",
              "Designed for Nigerian kitchens, homes and power conditions, including gas + electric hobs for power cuts.",
            ],
            [Headphones, "Real human support", `Call ${site.phoneLocal} or WhatsApp ${site.whatsappLocal} to talk to our team directly.`],
          ] as const
        ).map(([I, t, d]) => (
          <div key={t} className="reveal rounded-[28px] bg-cloud p-8 dark:bg-muted">
            <I className="h-8 w-8 text-electric" strokeWidth={1.5} />
            <h3 className="mt-6 text-xl font-semibold tracking-tight">{t}</h3>
            <p className="mt-2 leading-relaxed text-ink-muted dark:text-white/70">{d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
