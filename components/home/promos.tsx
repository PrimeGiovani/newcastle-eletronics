import Image from "next/image";
import Link from "next/link";
import { Calculator, Sun, Wrench } from "lucide-react";
import { NewsletterForm } from "@/components/forms/lead-forms";
import { buttonVariants } from "@/components/ui/button";
import { IMG } from "@/lib/seed-data";
import { cn } from "@/lib/utils";

export function InstallationPromo() {
  return (
    <section className="container">
      <div className="tile reveal grid items-center lg:grid-cols-2">
        <div className="relative aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[480px]">
          <Image
            src={IMG.install}
            alt="Newcastle technician installing equipment"
            fill
            sizes="(min-width:1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="p-10 sm:p-16">
          <p className="eyebrow">Installation services</p>
          <h2 className="mt-2 text-4xl font-semibold tracking-tightest sm:text-5xl">Trusted installers, on request.</h2>
          <p className="mt-4 text-lg text-ink-muted dark:text-white/70">
            Newcastle works with trusted installers for air conditioners, gas hobs, range hoods and ovens. Installation is a separate
            service with its own charge, contact us after purchase to arrange it.
          </p>
          <ul className="mt-6 space-y-3 text-[15px]">
            {["Installers vetted by Newcastle", "Charge confirmed before any work starts", "Book by WhatsApp, phone or online form"].map(
              (t) => (
                <li key={t} className="flex gap-3">
                  <Wrench className="h-5 w-5 shrink-0 text-electric" strokeWidth={1.5} />
                  {t}
                </li>
              ),
            )}
          </ul>
          <Link href="/installation" className={cn(buttonVariants({ size: "lg" }), "mt-8")}>
            Enquire about installation
          </Link>
        </div>
      </div>
    </section>
  );
}

export function SolarBanner() {
  return (
    <section className="section container">
      <div className="reveal relative overflow-hidden rounded-[28px] bg-ink text-white">
        <Image src={IMG.solar2} alt="" fill sizes="100vw" className="object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/10" />
        <div className="relative flex min-h-[520px] flex-col items-center justify-end p-10 text-center sm:p-16">
          <Sun className="h-10 w-10 text-flame" strokeWidth={1.5} />
          <p className="mt-4 text-sm font-semibold text-flame">Coming soon</p>
          <h2 className="mt-2 max-w-3xl text-4xl font-semibold tracking-tightest sm:text-6xl">Newcastle Solar.</h2>
          <p className="mt-4 max-w-xl text-lg text-white/75">
            Portable power stations, all-in-one ESS, lithium batteries, inverters, solar panels and street lights. Enquire now or book
            ahead, and size your system with our solar calculator.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/solar-solutions#calculator" className={buttonVariants({ variant: "electric", size: "lg" })}>
              <Calculator />
              Solar calculator
            </Link>
            <Link href="/solar-solutions" className={cn(buttonVariants({ size: "lg" }), "bg-white text-ink hover:bg-white/90")}>
              Enquire / book ahead
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Newsletter() {
  return (
    <section className="container">
      <div className="tile reveal flex flex-col items-center px-6 py-16 text-center sm:py-20">
        <h2 className="text-3xl font-semibold tracking-tightest sm:text-5xl">Be the first to know.</h2>
        <p className="mt-3 max-w-lg text-lg text-ink-muted dark:text-white/70">
          New Newcastle products, flash deals and energy-saving tips. No spam, unsubscribe anytime.
        </p>
        <div className="mt-8 w-full max-w-md">
          <NewsletterForm />
        </div>
      </div>
    </section>
  );
}
