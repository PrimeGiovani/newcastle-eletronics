import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SectionHeader } from "@/components/ui/misc";
import type { searchProducts } from "@/lib/catalog";
import { ART } from "@/lib/seed-data";
import { ProductRail } from "./product-rail";

/** `bannerImage`: Gas + electric banner picture set in Admin → Homepage (the default is used when not set). */
export function NewArrivals({
  newArrivals,
  bannerImage,
}: {
  newArrivals: Awaited<ReturnType<typeof searchProducts>>["items"];
  bannerImage?: string;
}) {
  return (
    <section className="section container">
      <SectionHeader
        center
        eyebrow="New arrivals"
        title="Newcastle Gas Hobs."
        subtitle="2- to 5-burner hobs in flip-up glass and stainless steel, including gas + electric models with timers and flame-safety devices."
      />
      <Link
        href="/shop?category=gas-hobs&q=electric"
        className="reveal group relative grid items-center overflow-hidden rounded-[28px] bg-ink text-white md:grid-cols-2"
      >
        <div className="px-6 pt-10 text-center md:px-14 md:py-14 md:text-left">
          <p className="text-sm font-semibold text-flame">New</p>
          <h3 className="mt-1 text-3xl font-semibold tracking-tightest sm:text-5xl">Gas + electric</h3>
          <p className="mt-2 text-lg text-white/70">Cook through power cuts and gas shortages.</p>
          <span className="link-arrow mt-4 text-[#2997FF]">
            Shop gas + electric hobs <ChevronRight className="h-4 w-4" />
          </span>
        </div>
        <div className="relative mx-auto aspect-[4/3] w-full max-w-[420px] md:aspect-square">
          <Image
            src={bannerImage || ART("hob-5-glass-e1")[1]}
            alt="Newcastle gas and electric hob"
            fill
            sizes="(min-width:768px) 40vw, 90vw"
            className="object-cover transition duration-700 ease-apple group-hover:scale-[1.04]"
          />
        </div>
      </Link>
      <div className="mt-10">
        <ProductRail products={newArrivals} />
      </div>
      <div className="mt-8 text-center">
        <Link href="/category/gas-hobs" className="link-arrow">
          See all gas hobs <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
