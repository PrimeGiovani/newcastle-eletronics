import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SectionHeader } from "@/components/ui/misc";
import type { Product } from "@/lib/types";
import { discountPct } from "@/lib/utils";
import { ProductRail } from "./product-rail";

/** Heading is built from the products on sale, so it always matches the real discounts. */
export function Deals({ onSale }: { onSale: Product[] }) {
  if (onSale.length === 0) return null;
  const pcts = onSale
    .filter((p) => !p.priceOnRequest)
    .map((p) => discountPct(p.price, p.compareAtPrice))
    .filter((n) => n > 0);
  const max = pcts.length ? Math.max(...pcts) : 0;
  const title =
    max === 0
      ? "Deals on selected models."
      : pcts.every((n) => n === max)
        ? `${max}% off selected models.`
        : `Up to ${max}% off selected models.`;
  return (
    <section className="section bg-cloud dark:bg-[#1D1D1F]">
      <div className="container">
        <SectionHeader center eyebrow="On sale" title={title} subtitle="While stocks last." />
        <ProductRail products={onSale} />
        <div className="mt-8 text-center">
          <Link href="/deals" className="link-arrow">
            See all deals <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
