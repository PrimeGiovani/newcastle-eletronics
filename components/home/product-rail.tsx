import { ProductCard } from "@/components/product/product-card";
import type { Product } from "@/lib/types";

/** A swipeable row of product cards on phones; a normal grid from sm up. */
export function ProductRail({ products }: { products: Product[] }) {
  return (
    <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 md:grid-cols-3 xl:grid-cols-4">
      {products.map((p) => (
        <div key={p.id} className="flex w-[70%] shrink-0 snap-start sm:w-auto [&>*]:flex-1">
          <ProductCard p={p} />
        </div>
      ))}
    </div>
  );
}
