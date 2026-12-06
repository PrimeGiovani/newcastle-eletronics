import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { ProductGrid } from "@/components/product/product-card";
import { SectionHeader } from "@/components/ui/misc";
import type { searchProducts } from "@/lib/catalog";
import { ART } from "@/lib/seed-data";

export function NewArrivals({ newArrivals }: { newArrivals: Awaited<ReturnType<typeof searchProducts>>["items"] }) {
  return (
    <section className="section bg-cloud dark:bg-[#1D1D1F]">
      <div className="container">
        <SectionHeader
          center
          eyebrow="New arrivals"
          title="Newcastle Gas Hobs."
          subtitle="2- to 5-burner hobs in flip-up glass and stainless steel, including gas + electric models with timers and flame-safety devices."
        />
        <div className="grid gap-5 lg:grid-cols-2">
          <Link
            href="/category/gas-hobs"
            className="reveal group relative flex min-h-[500px] flex-col items-center overflow-hidden rounded-[28px] bg-white px-6 pt-12 text-center dark:bg-card"
          >
            <p className="text-sm font-semibold text-flame">New</p>
            <h3 className="mt-1 text-4xl font-semibold tracking-tightest sm:text-5xl">Flip-up glass hobs</h3>
            <p className="mt-2 text-lg text-ink-muted dark:text-white/70">Tempered glass. Flip-up lid. 2 to 5 burners.</p>
            <span className="link-arrow mt-4">
              Shop gas hobs <ChevronRight className="h-4 w-4" />
            </span>
            <div className="relative mt-auto aspect-square w-full max-w-[420px]">
              <Image
                src={ART("hob-5-glass")[0]}
                alt="Newcastle 5-burner flip-up glass gas hob"
                fill
                sizes="(min-width:1024px) 40vw, 90vw"
                className="object-cover transition duration-700 ease-apple group-hover:scale-[1.04]"
              />
            </div>
          </Link>
          <Link
            href="/shop?category=gas-hobs&q=electric"
            className="reveal group relative flex min-h-[500px] flex-col items-center overflow-hidden rounded-[28px] bg-ink px-6 pt-12 text-center text-white"
          >
            <p className="text-sm font-semibold text-flame">New</p>
            <h3 className="mt-1 text-4xl font-semibold tracking-tightest sm:text-5xl">Gas + electric</h3>
            <p className="mt-2 text-lg text-white/70">Cook through power cuts and gas shortages.</p>
            <span className="link-arrow mt-4 text-[#2997FF]">
              Shop gas + electric hobs <ChevronRight className="h-4 w-4" />
            </span>
            <div className="relative mt-auto aspect-square w-full max-w-[420px]">
              <Image
                src={ART("hob-5-glass-e1")[1]}
                alt="Newcastle gas and electric hob"
                fill
                sizes="(min-width:1024px) 40vw, 90vw"
                className="object-cover transition duration-700 ease-apple group-hover:scale-[1.04]"
              />
            </div>
          </Link>
        </div>
        <div className="mt-12">
          <ProductGrid products={newArrivals} />
        </div>
        <div className="mt-10 text-center">
          <Link href="/category/gas-hobs" className="link-arrow">
            See all gas hobs <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
