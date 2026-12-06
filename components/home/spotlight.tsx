import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import { buttonVariants } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/misc";
import type { getBestSellers } from "@/lib/catalog";
import { formatNaira } from "@/lib/utils";

type Best = Awaited<ReturnType<typeof getBestSellers>>;

/** Best sellers: one product in the spotlight, the rest as cards beside it. */
export function BestSellers({ best, spotlight }: { best: Best; spotlight?: Best[number] }) {
  if (!spotlight) return null;
  const rest = best.filter((p) => p.id !== spotlight.id);
  return (
    <section className="section container">
      <SectionHeader
        eyebrow="Best sellers"
        title="What Lagos homes are buying."
        action={
          <Link href="/shop?best=1" className="link-arrow">
            Shop best sellers <ChevronRight className="h-4 w-4" />
          </Link>
        }
      />
      <div className="tile reveal grid items-center lg:grid-cols-2">
        <div className="p-8 text-center sm:p-14 lg:text-left">
          <p className="eyebrow">Best seller</p>
          <h3 className="mt-2 text-3xl font-semibold tracking-tightest sm:text-5xl">
            {spotlight.name.replace(/^Newcastle /, "").replace(/ \(.*$/, "")}
          </h3>
          <p className="mt-4 text-lg text-ink-muted dark:text-white/70 sm:text-xl">{spotlight.shortDescription}</p>
          <ul className="mx-auto mt-6 grid max-w-md grid-cols-1 gap-3 text-left text-[15px] sm:grid-cols-2 lg:mx-0">
            {spotlight.highlights.slice(0, 4).map((f) => (
              <li key={f} className="flex items-center gap-2">
                <BadgeCheck className="h-5 w-5 shrink-0 text-electric" strokeWidth={1.75} />
                {f}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-6 lg:justify-start">
            <Link href={`/product/${spotlight.slug}`} className={buttonVariants({ variant: "electric", size: "lg" })}>
              {spotlight.priceOnRequest ? "View details" : `Buy – ${formatNaira(spotlight.price)}`}
            </Link>
            <Link href={`/category/${spotlight.categorySlug}`} className="link-arrow">
              Compare models <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <div className="relative aspect-[4/3] lg:aspect-square">
          <Image src={spotlight.images[0]} alt={spotlight.name} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
        </div>
      </div>
      {rest.length > 0 && (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-6">
          {rest.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      )}
    </section>
  );
}
