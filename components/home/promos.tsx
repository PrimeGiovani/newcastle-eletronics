import Image from "next/image";
import Link from "next/link";
import { Calculator, MessageCircle, Sun, Wrench } from "lucide-react";
import { NewsletterForm } from "@/components/forms/lead-forms";
import { buttonVariants } from "@/components/ui/button";
import { waLink } from "@/lib/config";
import { IMG } from "@/lib/seed-data";
import { cn } from "@/lib/utils";

/** Installation and Solar as two half-width cards on desktop, stacked on phones. */
/** `images`: pictures set in Admin → Homepage (the defaults are used when not set). */
export function ServicesPromos({ images = {} }: { images?: { installers?: string; solar?: string } }) {
  return (
    <section className="section container pt-0 sm:pt-0">
      <div className="grid gap-5 lg:grid-cols-2">
        <InstallationPromo image={images.installers} />
        <SolarBanner image={images.solar} />
      </div>
    </section>
  );
}

export function InstallationPromo({ image }: { image?: string }) {
  return (
    <div className="tile reveal flex flex-col">
      <div className="relative aspect-[16/9]">
        <Image
          src={image || IMG.install}
          alt="Newcastle technician installing equipment"
          fill
          sizes="(min-width:1024px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col p-8 sm:p-10">
        <p className="eyebrow">Installation services</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tightest sm:text-4xl">Trusted installers, on request.</h2>
        <p className="mt-3 text-ink-muted dark:text-white/70">
          For air conditioners, gas hobs, range hoods and ovens. Installation is a separate service with its own charge; contact us after
          purchase to arrange it.
        </p>
        <ul className="mt-5 space-y-2 text-[15px]">
          {["Installers vetted by Newcastle", "Charge confirmed before any work starts"].map((t) => (
            <li key={t} className="flex gap-3">
              <Wrench className="h-5 w-5 shrink-0 text-electric" strokeWidth={1.5} />
              {t}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-8">
          <Link href="/installation" className={buttonVariants({ size: "lg" })}>
            Enquire about installation
          </Link>
          <a
            href={waLink("sales", "I'd like to book installation.")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#128C7E] hover:underline dark:text-[#25D366]"
          >
            <MessageCircle className="h-4 w-4" />
            Book on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}

export function SolarBanner({ image }: { image?: string }) {
  return (
    <div className="reveal relative overflow-hidden rounded-[28px] bg-ink text-white">
      <Image src={image || IMG.solar2} alt="" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover opacity-40" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/10" />
      <div className="relative flex h-full min-h-[380px] flex-col items-center justify-end p-8 text-center sm:p-10">
        <Sun className="h-9 w-9 text-flame" strokeWidth={1.5} />
        <p className="mt-3 text-sm font-semibold text-flame">Coming soon</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tightest sm:text-5xl">Newcastle Solar.</h2>
        <p className="mt-3 max-w-md text-white/75">
          Power stations, all-in-one ESS, lithium batteries, inverters, panels and street lights. Size your system now and book ahead.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/solar-solutions#calculator" className={buttonVariants({ variant: "electric", size: "lg" })}>
            <Calculator />
            Solar calculator
          </Link>
          <Link href="/solar-solutions" className={cn(buttonVariants({ size: "lg" }), "bg-white text-ink hover:bg-white/90")}>
            Book ahead
          </Link>
        </div>
      </div>
    </div>
  );
}

export function Newsletter() {
  return (
    <section className="container">
      <div className="tile reveal flex flex-col items-center px-6 py-14 text-center sm:py-20">
        <h2 className="text-3xl font-semibold tracking-tightest sm:text-5xl">Get deals first.</h2>
        <p className="mt-3 max-w-lg text-lg text-ink-muted dark:text-white/70">
          New Newcastle products and flash deals, by email or WhatsApp. No spam, unsubscribe anytime.
        </p>
        <div className="mt-8 w-full max-w-md">
          <NewsletterForm />
        </div>
        <a
          href={waLink("updates")}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(buttonVariants({ variant: "whatsapp" }), "mt-4")}
        >
          <MessageCircle />
          Get deals on WhatsApp
        </a>
      </div>
    </section>
  );
}
