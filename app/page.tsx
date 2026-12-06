import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getBestSellers, getFeatured, getTopCategories, getTopReviews, searchProducts } from "@/lib/catalog";
import { ProductCard, ProductGrid } from "@/components/product/product-card";
import { SectionHeader } from "@/components/ui/misc";
import { Hero, TrustBadges } from "@/components/home/hero";
import { CategoryTiles } from "@/components/home/category-tiles";
import { NewArrivals } from "@/components/home/new-arrivals";
import { Spotlight } from "@/components/home/spotlight";
import { BrandStats, WhyNewcastle } from "@/components/home/why-newcastle";
import { InstallationPromo, Newsletter, SolarBanner } from "@/components/home/promos";
import { CustomerReviews } from "@/components/home/reviews";

export const revalidate = 300;

export default async function HomePage() {
  const [categories, featured, best, newRes, saleRes, topReviews] = await Promise.all([
    getTopCategories(),
    getFeatured(8),
    getBestSellers(3),
    searchProducts({ isNew: true, perPage: 8 }),
    searchProducts({ deals: true, perPage: 8 }),
    getTopReviews(3),
  ]);
  const newArrivals = newRes.items;
  const onSale = saleRes.items;
  const spotlight = best.find((p) => p.categorySlug === "gas-hobs") ?? best[0];

  return (
    <>
      <Hero />
      <TrustBadges />
      <CategoryTiles categories={categories} />
      <NewArrivals newArrivals={newArrivals} />

      {/* 3 ─ FEATURED */}
      <section className="section container">
        <SectionHeader
          eyebrow="Featured"
          title="The Newcastle line‑up."
          action={
            <Link href="/shop" className="link-arrow">
              View all products <ChevronRight className="h-4 w-4" />
            </Link>
          }
        />
        <ProductGrid products={featured} />
      </section>

      {/* 6 ─ ON SALE */}
      {onSale.length > 0 && (
        <section className="section bg-cloud dark:bg-[#1D1D1F]">
          <div className="container">
            <SectionHeader
              center
              eyebrow="On sale"
              title="15% off selected models."
              subtitle="Standing air conditioners, home theatre, gas hob and range hood, while stocks last."
            />
            <ProductGrid products={onSale} />
            <div className="mt-10 text-center">
              <Link href="/deals" className="link-arrow">
                See all deals <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 4 ─ BEST SELLERS */}
      <section className="section container">
        <SectionHeader
          eyebrow="Best sellers"
          title="Our top 3 best sellers."
          action={
            <Link href="/shop?best=1" className="link-arrow">
              Shop best sellers <ChevronRight className="h-4 w-4" />
            </Link>
          }
        />
        <div className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3">
          {best.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      </section>

      {spotlight && <Spotlight spotlight={spotlight} />}
      <WhyNewcastle />
      <InstallationPromo />
      <SolarBanner />
      <CustomerReviews topReviews={topReviews} />
      <BrandStats />
      <Newsletter />
    </>
  );
}
