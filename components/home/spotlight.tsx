import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, ChevronRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import type { getBestSellers } from "@/lib/catalog";

export function Spotlight({ spotlight }: { spotlight: Awaited<ReturnType<typeof getBestSellers>>[number] }) {
  return (
    <section className="container">
      <div className="tile reveal grid items-center lg:grid-cols-2">
        <div className="p-10 text-center sm:p-16 lg:text-left">
          <p className="eyebrow">Best seller</p>
          <h2 className="mt-2 text-4xl font-semibold tracking-tightest sm:text-5xl">
            {spotlight.name.replace(/^Newcastle /, "").replace(/ \(.*$/, "")}
          </h2>
          <p className="mt-4 text-xl text-ink-muted dark:text-white/70">{spotlight.shortDescription}</p>
          <ul className="mx-auto mt-8 grid max-w-md grid-cols-1 gap-3 text-left text-[15px] sm:grid-cols-2 lg:mx-0">
            {spotlight.highlights.slice(0, 4).map((f) => (
              <li key={f} className="flex items-center gap-2">
                <BadgeCheck className="h-5 w-5 shrink-0 text-electric" strokeWidth={1.75} />
                {f}
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-6 lg:justify-start">
            <Link href={`/product/${spotlight.slug}`} className={buttonVariants({ variant: "electric", size: "lg" })}>
              Buy
            </Link>
            <Link href={`/category/${spotlight.categorySlug}`} className="link-arrow">
              Compare models <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <div className="relative aspect-square">
          <Image src={spotlight.images[0]} alt={spotlight.name} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
        </div>
      </div>
    </section>
  );
}
