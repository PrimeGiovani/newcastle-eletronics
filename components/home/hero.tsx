import Image from "next/image";
import Link from "next/link";
import { ChevronRight, CreditCard, BadgeCheck, MessageCircle, ShieldCheck, Sun, Truck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { site, waLink } from "@/lib/config";
import { ART } from "@/lib/seed-data";
import { CAT_COPY } from "./copy";

/** `images`: category picture by slug (Admin → Categories); the drawing is used when a category has none. */
export function Hero({ images = {} }: { images?: Record<string, string> }) {
  return (
    <section className="overflow-hidden bg-cloud dark:bg-[#1D1D1F]">
      <div className="container pt-10 sm:pt-16 lg:pt-20">
        <div className="mx-auto max-w-3xl text-center">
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
          <h1 className="mx-auto mt-3 max-w-3xl animate-fade-up text-[34px] font-semibold leading-[1.08] tracking-tightest [animation-delay:80ms] sm:text-5xl lg:text-6xl">
            Smart Living Made Easy.
          </h1>
          <p className="mx-auto mt-4 max-w-xl animate-fade-up text-lg text-ink-muted [animation-delay:160ms] dark:text-white/70 sm:mt-5 sm:text-xl sm:leading-snug">
            Air conditioners, gas hobs and sound systems from a brand Nigerian homes have trusted for over 30 years. Visit our showroom in
            Iyana Iba, Ojo, Lagos, or get it delivered anywhere in Nigeria, free on orders over ₦1M.
          </p>
          <div className="mt-7 flex animate-fade-up flex-col justify-center gap-3 [animation-delay:240ms] sm:flex-row">
            <Link href="/shop" className={buttonVariants({ variant: "electric", size: "lg" })}>
              Shop Now
            </Link>
            <a
              href={waLink("sales")}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "whatsappOutline", size: "lg" })}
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
            {/* Phones: four equal columns, so the icons are centred and always fit; larger screens: a centred row */}
            <ul className="grid grid-cols-4 gap-1 sm:flex sm:justify-center">
              {Object.entries(CAT_COPY).map(([slug, c]) => (
                <li key={slug} className="min-w-0 sm:shrink-0">
                  <Link
                    href={c.href}
                    className="group flex w-full flex-col items-center gap-2 rounded-3xl px-1 py-2 text-center transition hover:bg-white dark:hover:bg-white/5 sm:w-[84px]"
                  >
                    <span className="relative h-14 w-14 overflow-hidden rounded-2xl bg-white shadow-card dark:bg-card sm:h-16 sm:w-16">
                      <Image
                        src={images[slug] || ART(c.art)[0]}
                        alt=""
                        fill
                        sizes="64px"
                        className="object-contain transition duration-500 group-hover:scale-110"
                      />
                    </span>
                    <span className="text-xs font-medium leading-tight">{c.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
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
            [Truck, "Free delivery over ₦1M", `Anywhere in Nigeria · Lagos in ${site.deliveryPromise}`],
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
