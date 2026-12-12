import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SectionHeader } from "@/components/ui/misc";
import type { searchProducts } from "@/lib/catalog";
import { ProductRail } from "./product-rail";

export function NewArrivals({ newArrivals }: { newArrivals: Awaited<ReturnType<typeof searchProducts>>["items"] }) {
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
    </section>
  );
}
