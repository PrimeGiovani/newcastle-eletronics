import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Rating } from "@/components/product/rating";
import { SectionHeader } from "@/components/ui/misc";
import type { getTopReviews } from "@/lib/catalog";

export function CustomerReviews({ topReviews }: { topReviews: Awaited<ReturnType<typeof getTopReviews>> }) {
  return (
    <section className="section bg-cloud dark:bg-[#1D1D1F]">
      <div className="container">
        <SectionHeader center eyebrow="Customer reviews" title="What our customers say." />
        {topReviews.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-3">
            {topReviews.map((r) => (
              <figure key={r.id} className="reveal flex flex-col rounded-[28px] bg-white p-8 shadow-card dark:bg-card">
                <Rating value={r.rating} />
                {r.title && <p className="mt-4 font-semibold">{r.title}</p>}
                <blockquote className="mt-2 text-lg leading-relaxed tracking-tight">“{r.body}”</blockquote>
                <figcaption className="mt-auto pt-6 text-sm">
                  <b className="font-semibold">{r.author}</b>
                  {r.verified && <span className="ml-2 text-emerald-600">✓ Verified purchase</span>}
                  <Link href={`/product/${r.productSlug}#reviews`} className="block text-muted-foreground hover:text-electric">
                    {r.productName.replace(/^Newcastle /, "")}
                  </Link>
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <div className="reveal mx-auto max-w-xl rounded-[28px] bg-white p-10 text-center shadow-card dark:bg-card">
            <p className="text-lg">Bought a Newcastle product? We'd love to hear from you.</p>
            <p className="mt-2 text-muted-foreground">Open your product's page and choose “Write a review”.</p>
            <Link href="/shop" className="link-arrow mt-4">
              Find your product <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
