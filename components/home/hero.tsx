import Image from "next/image";
import Link from "next/link";
import { CreditCard, Factory, ShieldCheck, Truck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ART } from "@/lib/seed-data";
import { CAT_COPY } from "./copy";

export function Hero() {
  return (
    <section className="overflow-hidden bg-cloud dark:bg-[#1D1D1F]">
      <div className="container pt-16 text-center sm:pt-24">
        <p className="animate-fade-up text-sm font-semibold text-flame sm:text-base">New arrivals · Newcastle Gas Hobs</p>
        <h1 className="mx-auto mt-3 max-w-4xl animate-fade-up text-5xl font-semibold tracking-tightest [animation-delay:80ms] sm:text-7xl lg:text-[88px] lg:leading-[1.02]">
          Smart Living Made Easy.
        </h1>
        <p className="mx-auto mt-5 max-w-2xl animate-fade-up text-lg text-ink-muted [animation-delay:160ms] dark:text-white/70 sm:text-2xl sm:leading-snug">
          Kitchen appliances, air conditioners and sound systems, designed and manufactured by Newcastle. Solar coming soon. Free delivery
          on orders over ₦2M.
        </p>
        <div className="mt-9 flex animate-fade-up flex-col justify-center gap-3 [animation-delay:240ms] sm:flex-row">
          <Link href="/shop" className={buttonVariants({ variant: "electric", size: "lg" })}>
            Shop Now
          </Link>
          <Link
            href="/deals"
            className={buttonVariants({
              variant: "outline",
              size: "lg",
              className: "border-electric text-electric hover:bg-electric/5 dark:border-electric dark:text-electric",
            })}
          >
            View Deals
          </Link>
        </div>
      </div>
      {/* 30+ years heritage */}
      <div className="container mt-16 sm:mt-20">
        <div className="mx-auto flex max-w-4xl animate-scale-in flex-col items-center gap-6 rounded-[28px] bg-white px-8 py-12 text-center shadow-card [animation-delay:200ms] dark:bg-card sm:flex-row sm:gap-10 sm:px-14 sm:text-left">
          <Image src="/emblem.png" alt="" width={256} height={256} className="h-20 w-20 shrink-0 dark:invert sm:h-24 sm:w-24" />
          <p className="shrink-0 text-7xl font-semibold leading-none tracking-tightest sm:text-8xl">
            30<span className="text-electric">+</span>
          </p>
          <div>
            <p className="text-2xl font-semibold tracking-tight sm:text-3xl">Years in business.</p>
            <p className="mt-2 text-lg text-ink-muted dark:text-white/70">
              For over three decades, Newcastle has been designing and manufacturing reliable electronics for Nigerian homes and businesses.
            </p>
          </div>
        </div>
      </div>
      {/* Samsung-style quick category rail */}
      <nav aria-label="Quick categories" className="container pb-12 pt-12">
        <ul className="no-scrollbar mx-auto flex max-w-4xl justify-start gap-3 overflow-x-auto sm:justify-center">
          {Object.entries(CAT_COPY).map(([slug, c]) => (
            <li key={slug} className="shrink-0">
              <Link
                href={c.href}
                className="group flex flex-col items-center gap-2 rounded-3xl px-4 py-3 transition hover:bg-white dark:hover:bg-white/5"
              >
                <span className="relative h-16 w-16 overflow-hidden rounded-2xl bg-white shadow-card dark:bg-card">
                  <Image
                    src={ART(c.art)[0]}
                    alt=""
                    fill
                    sizes="64px"
                    className="object-cover transition duration-500 group-hover:scale-110"
                  />
                </span>
                <span className="text-xs font-medium">{c.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}

export function TrustBadges() {
  return (
    <section aria-label="Why shop with Newcastle" className="border-b">
      <ul className="container grid grid-cols-2 gap-6 py-8 text-sm lg:grid-cols-4">
        {(
          [
            [Factory, "30+ years in business", "Designed & made by Newcastle"],
            [Truck, "Free delivery over ₦2M", "Free showroom pickup in Ojo"],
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
