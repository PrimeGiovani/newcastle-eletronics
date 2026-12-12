import { getBestSellers, getTopCategories, getTopReviews, searchProducts } from "@/lib/catalog";
import { activeProductsBySlugs, getHomepageSettings, homeImage } from "@/lib/homepage";
import { IMG } from "@/lib/seed-data";
import { Hero, TrustBadges } from "@/components/home/hero";
import { CategoryTiles } from "@/components/home/category-tiles";
import { Deals } from "@/components/home/deals";
import { NewArrivals } from "@/components/home/new-arrivals";
import { BestSellers } from "@/components/home/spotlight";
import { CustomerReviews } from "@/components/home/reviews";
import { Showroom } from "@/components/home/showroom";
import { WhyNewcastle } from "@/components/home/why-newcastle";
import { Newsletter, ServicesPromos } from "@/components/home/promos";
import type { Product } from "@/lib/types";
import type { HomeImageKey } from "@/lib/homepage-config";
import type { Metadata } from "next";

export const revalidate = 300;
export const metadata: Metadata = { alternates: { canonical: "/" } };

/** Hand-picked products (Admin → Homepage) when there are any still active, otherwise the automatic list. */
async function pickedOr(slugs: string[], automatic: () => Promise<Product[]>) {
  const picked = await activeProductsBySlugs(slugs);
  return picked.length ? picked : automatic();
}

/** Products ticked "New" in Admin → Products, topped up with the most recently added products, up to 8. */
async function automaticNewArrivals() {
  const [ticked, latest] = await Promise.all([searchProducts({ isNew: true, perPage: 8 }), searchProducts({ sort: "newest", perPage: 8 })]);
  const seen = new Set<string>();
  return [...ticked.items, ...latest.items].filter((p) => !seen.has(p.id) && seen.add(p.id)).slice(0, 8);
}

export default async function HomePage() {
  const settings = await getHomepageSettings();
  const show = (k: "categories" | "deals" | "new" | "best") => !settings.hidden.has(k);
  const none = async () => [] as Product[];
  const [categories, best, newArrivals, onSale, topReviews] = await Promise.all([
    getTopCategories(),
    show("best") ? pickedOr(settings.picks.best, () => getBestSellers(3)) : none(),
    show("new") ? pickedOr(settings.picks.new, automaticNewArrivals) : none(),
    show("deals") ? pickedOr(settings.picks.deals, async () => (await searchProducts({ deals: true, perPage: 8 })).items) : none(),
    getTopReviews(3),
  ]);
  // Hand-picked best sellers: the first one is the spotlight. Automatic: a gas hob if there is one.
  const spotlight = settings.picks.best.length ? best[0] : (best.find((p) => p.categorySlug === "gas-hobs") ?? best[0]);
  // Category tiles: the admin's choice and order, or every top-level category.
  const tiles = settings.categoryTiles.length
    ? settings.categoryTiles.flatMap((slug) => categories.filter((c) => c.slug === slug))
    : categories;

  return (
    <>
      <Hero images={Object.fromEntries(categories.map((c) => [c.slug, homeImage(settings, `hero:${c.slug}` as HomeImageKey, c.image)]))} />
      <TrustBadges />
      {show("categories") && <CategoryTiles categories={tiles} />}
      {settings.productOrder.map((k) =>
        !show(k) ? null : k === "deals" ? (
          <Deals key={k} onSale={onSale} />
        ) : k === "new" ? (
          <NewArrivals key={k} newArrivals={newArrivals} bannerImage={settings.images["banner:gas-electric"]?.url} />
        ) : (
          <BestSellers key={k} best={best} spotlight={spotlight} />
        ),
      )}
      <CustomerReviews topReviews={topReviews} />
      <Showroom />
      <WhyNewcastle />
      <ServicesPromos
        images={{
          installers: homeImage(settings, "banner:installers", IMG.install),
          solar: homeImage(settings, "banner:solar", IMG.solar2),
        }}
      />
      <Newsletter />
    </>
  );
}
