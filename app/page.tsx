import { getBestSellers, getHeroTiles, getTopCategories, getTopReviews, searchProducts } from "@/lib/catalog";
import { Hero, TrustBadges } from "@/components/home/hero";
import { CategoryTiles } from "@/components/home/category-tiles";
import { Deals } from "@/components/home/deals";
import { NewArrivals } from "@/components/home/new-arrivals";
import { BestSellers } from "@/components/home/spotlight";
import { CustomerReviews } from "@/components/home/reviews";
import { Showroom } from "@/components/home/showroom";
import { WhyNewcastle } from "@/components/home/why-newcastle";
import { Newsletter, ServicesPromos } from "@/components/home/promos";
import type { Metadata } from "next";

export const revalidate = 300;
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const [categories, best, newRes, saleRes, topReviews, heroTiles] = await Promise.all([
    getTopCategories(),
    getBestSellers(3),
    searchProducts({ isNew: true, perPage: 4 }),
    searchProducts({ deals: true, perPage: 8 }),
    getTopReviews(3),
    getHeroTiles(),
  ]);
  const spotlight = best.find((p) => p.categorySlug === "gas-hobs") ?? best[0];

  return (
    <>
      <Hero tiles={heroTiles} />
      <TrustBadges />
      <CategoryTiles categories={categories} />
      <Deals onSale={saleRes.items} />
      <NewArrivals newArrivals={newRes.items} />
      <BestSellers best={best} spotlight={spotlight} />
      <CustomerReviews topReviews={topReviews} />
      <Showroom />
      <WhyNewcastle />
      <ServicesPromos />
      <Newsletter />
    </>
  );
}
