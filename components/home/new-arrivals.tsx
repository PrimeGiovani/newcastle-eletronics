import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SectionHeader } from "@/components/ui/misc";
import type { searchProducts } from "@/lib/catalog";
import { ProductRail } from "./product-rail";

/** `bannerImage`: Gas + electric banner picture set in Admin → Homepage (the default is used when not set). */
export function NewArrivals({
  newArrivals,
  bannerImage,
}: {
  newArrivals: Awaited<ReturnType<typeof searchProducts>>["items"];
  bannerImage?: string;
}) {
  if (newArrivals.length === 0) return null;
  return (
    <section className="section container">
      <SectionHeader center eyebrow="New arrivals" title="Just arrived at Newcastle." subtitle="The latest models in our showroom." />
      <ProductRail products={newArrivals} />
      <div className="mt-8 text-center">
        <Link href="/shop?sort=newest" className="link-arrow">
          See all new arrivals <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
      <Link
        href="/shop?category=gas-hobs&q=electric"
        className="reveal group relative mt-12 grid items-center overflow-hidden rounded-[28px] bg-ink text-white md:grid-cols-2"
      >
        <div className="px-6 pt-10 text-center md:px-14 md:py-14 md:text-left">
          <p className="text-sm font-semibold text-flame">New</p>
          <h3 className="mt-1 text-3xl font-semibold tracking-tightest sm:text-5xl">Gas + electric</h3>
          <p className="mt-2 text-lg text-white/70">Cook through power cuts and gas shortages.</p>
          <span className="link-arrow mt-4 text-[#2997FF]">
            Shop gas + electric hobs <ChevronRight className="h-4 w-4" />
          </span>
        </div>
        <div className="relative mx-auto aspect-[4/3] w-full max-w-[460px] bg-[radial-gradient(closest-side,rgba(255,255,255,0.22),transparent)] md:aspect-square">
          <Image
            src={bannerImage || "/products/photos/banner-nc-9001g.webp"}
            alt="Newcastle gas and electric hob"
            fill
            sizes="(min-width:768px) 40vw, 90vw"
            className="object-contain transition duration-700 ease-apple group-hover:scale-[1.04]"
          />
        </div>
      </Link>
    </section>
  );
}
