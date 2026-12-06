import { CreditCard, Factory, Headphones, ShieldCheck, Truck, Zap } from "lucide-react";
import { SectionHeader } from "@/components/ui/misc";

export function WhyNewcastle() {
  return (
    <section className="section container">
      <SectionHeader
        center
        eyebrow="Why Newcastle"
        title="We make it. We stand behind it."
        subtitle="Every Newcastle product is designed and manufactured by us, so you get better quality control, fairer prices and real accountability."
      />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {(
          [
            [
              Factory,
              "30+ years of manufacturing",
              "Over three decades designing and building electronics. One brand, one standard, from design to delivery.",
            ],
            [CreditCard, "Factory-direct pricing", "No middlemen. Pay by card, transfer, USSD or QR via Paystack."],
            [Zap, "Built for Nigerian homes", "Products designed for Nigerian kitchens, homes and power conditions."],
            [
              ShieldCheck,
              "7-day swap policy",
              "Swap unused products in good condition within 7 days. Backed by the Newcastle manufacturer warranty.",
            ],
            [Truck, "Free delivery over ₦2M", "Free delivery on orders of ₦2,000,000+, and free pickup at our Iyana Iba, Ojo showroom."],
            [Headphones, "Real human support", "Call 0810 902 4035 or WhatsApp 0706 837 6168 to talk to our team directly."],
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

export function BrandStats() {
  return (
    <section className="section container" aria-labelledby="brand-h">
      <div className="reveal text-center">
        <p className="eyebrow">One brand</p>
        <h2 id="brand-h" className="mt-2 text-4xl font-semibold tracking-tightest sm:text-5xl">
          Newcastle. Made for Nigerian homes.
        </h2>
      </div>
      <dl className="mt-14 grid grid-cols-2 gap-y-10 text-center lg:grid-cols-4">
        {[
          ["30+", "Years in business"],
          ["70+", "Newcastle products"],
          ["₦2M+", "Orders ship free"],
          ["7 days", "Swap policy"],
        ].map(([v, l]) => (
          <div key={l} className="reveal">
            <dt className="sr-only">{l}</dt>
            <dd className="text-5xl font-semibold tracking-tightest sm:text-6xl">{v}</dd>
            <dd className="mt-2 text-muted-foreground">{l}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
