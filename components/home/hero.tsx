import Image from "next/image";
import Link from "next/link";
import { ChevronRight, CreditCard, BadgeCheck, MessageCircle, ShieldCheck, Sun, Truck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { site, waLink } from "@/lib/config";
import { ART } from "@/lib/seed-data";
import type { HeroTile } from "@/lib/catalog";
import { CAT_COPY } from "./copy";

/** `tiles`: the four products in the 2 x 2 grid, chosen in Admin → Marketing → Homepage hero products. */
export function Hero({ tiles }: { tiles: HeroTile[] }) {
  return (
    <section className="overflow-hidden bg-cloud dark:bg-[#1D1D1F]">
      <div className="container grid items-center gap-8 pt-10 sm:pt-16 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:pt-20">
        <div className="text-center lg:text-left">
          <Link
            href="/solar-solutions"
            className="mb-4 inline-flex animate-fade-up items-center gap-2 rounded-full bg-ink px-4 py-1.5 text-sm font-medium text-white transition hover:bg-ink/90 dark:bg-white dark:text-ink"
          >
            <Sun className="h-4 w-4 text-flame" />
            <span>
              <span className="hidden sm:inline">Newcastle Solar is coming soon.</span>
              <span className="sm:hidden">Solar coming soon.</span> Book ahead
            </span>
            <ChevronRight className="h-4 w-4" />
          </Link>
          <p className="animate-fade-up text-sm font-semibold text-flame sm:text-base">Trusted Nigerian brand · Showroom in Ojo, Lagos</p>
          <h1 className="mx-auto mt-3 max-w-3xl animate-fade-up text-[34px] font-semibold leading-[1.08] tracking-tightest [animation-delay:80ms] sm:text-5xl lg:mx-0 lg:text-6xl">
            Smart Living Made Easy.
          </h1>
          <p className="mx-auto mt-4 max-w-xl animate-fade-up text-lg text-ink-muted [animation-delay:160ms] dark:text-white/70 sm:mt-5 sm:text-xl sm:leading-snug lg:mx-0">
            Air conditioners, gas hobs and sound systems from a brand Nigerian homes have trusted for over 30 years. Visit our showroom in
            Iyana Iba, Ojo, Lagos, or get delivery in {site.deliveryPromise}.
          </p>
          <div className="mt-7 flex animate-fade-up flex-col justify-center gap-3 [animation-delay:240ms] sm:flex-row lg:justify-start">
            <Link href="/shop" className={buttonVariants({ variant: "electric", size: "lg" })}>
              Shop Now
            </Link>
            <a
              href={waLink("sales")}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "whatsapp", size: "lg" })}
            >
              <MessageCircle />
              Chat on WhatsApp
            </a>
          </div>
          <p className="mt-4 animate-fade-up text-sm text-ink-muted [animation-delay:280ms] dark:text-white/70">
            or call{" "}
            <a href={site.phoneHref} className="font-medium text-electric hover:underline">
              {site.phoneLocal}
            </a>
          </p>
          {/* Quick category rail, directly under the buttons so it shows on the first phone screen */}
          <nav aria-label="Quick categories" className="mt-8">
            <ul className="no-scrollbar -mx-4 flex justify-start gap-1 overflow-x-auto px-4 sm:mx-0 sm:justify-center sm:px-0 lg:justify-start">
              {Object.entries(CAT_COPY).map(([slug, c]) => (
                <li key={slug} className="shrink-0">
                  <Link
                    href={c.href}
                    className="group flex w-[84px] flex-col items-center gap-2 rounded-3xl px-1 py-2 text-center transition hover:bg-white dark:hover:bg-white/5"
                  >
                    <span className="relative h-14 w-14 overflow-hidden rounded-2xl bg-white shadow-card dark:bg-card sm:h-16 sm:w-16">
                      <Image
                        src={ART(c.art)[0]}
                        alt=""
                        fill
                        sizes="64px"
                        className="object-cover transition duration-500 group-hover:scale-110"
                      />
                    </span>
                    <span className="text-xs font-medium leading-tight">{c.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mx-auto grid w-full max-w-xl animate-scale-in grid-cols-2 gap-3 [animation-delay:200ms] sm:gap-4">
          {tiles.map((t, i) => (
            <Link
              key={`${i}-${t.href}`}
              href={t.href}
              className="group relative aspect-square overflow-hidden rounded-[24px] bg-white shadow-card dark:bg-card"
            >
              <Image
                src={t.image}
                alt={t.name}
                fill
                priority={i < 2}
                sizes="(min-width:1024px) 22vw, 45vw"
                className="object-cover transition duration-500 group-hover:scale-105"
              />
            </Link>
          ))}
        </div>
      </div>
      <div className="pb-8 sm:pb-12" />
    </section>
  );
}

/** The one place the homepage states years, delivery, swap and payment facts. */
export function TrustBadges() {
  return (
    <section aria-label="Why shop with Newcastle" className="border-b">
      <ul className="container grid grid-cols-2 gap-6 py-8 text-sm lg:grid-cols-4">
        {(
          [
            [BadgeCheck, "30+ years in business", "A trusted Nigerian brand"],
            [Truck, `Delivery in ${site.deliveryPromise}`, "Free over ₦2M · free pickup in Ojo"],
            [ShieldCheck, "7-day swap policy", "Unused items in good condition"],
            [CreditCard, "Secure payments", "Card · Transfer · USSD"],
          ] as const
        ).map(([I, t, s]) => (
          <li key={t} className="flex items-center gap-3">
            <I className="h-6 w-6 shrink-0 text-ink-soft dark:text-white/70" strokeWidth={1.5} />
            <span>
              <b className="block font-semibold">{t}</b>
              <span className="text-muted-foreground">{s}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
