import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SectionHeader } from "@/components/ui/misc";
import type { getTopCategories } from "@/lib/catalog";
import { ART } from "@/lib/seed-data";
import { CAT_COPY } from "./copy";

/** Compact 2 × 2 tiles on phones, large Apple-style tiles from md up. */
export function CategoryTiles({ categories }: { categories: Awaited<ReturnType<typeof getTopCategories>> }) {
  return (
    <section className="section container">
      <SectionHeader center eyebrow="Shop by category" title="Shop by what you need." />
      <div className="grid grid-cols-2 gap-3 md:gap-5">
        {categories.map((c) => {
          const copy = CAT_COPY[c.slug];
          if (!copy) return null;
          return (
            <Link
              key={c.slug}
              href={copy.href}
              className="tile reveal group flex min-h-[230px] flex-col items-center px-3 pt-5 text-center md:min-h-[540px] md:px-6 md:pt-12"
            >
              <h3 className="whitespace-nowrap text-[clamp(13px,4vw,18px)] font-semibold leading-tight tracking-tight md:text-4xl md:tracking-tightest">
                {copy.title}
              </h3>
              <p className="mt-2 hidden text-lg text-ink-muted dark:text-white/70 md:block">{copy.line}</p>
              <span className="link-arrow mt-1 text-[15px] md:mt-3 md:text-[17px]">
                {copy.cta} <ChevronRight className="h-4 w-4" />
              </span>
              {/* Bottom-aligned so cards line up even when a title wraps */}
              <div className="mt-auto w-full pt-5 md:pt-8">
                {/* Rounded photo card (like the hero's quick categories). The zoom stays inside it, so it never covers the text above. */}
                <div className="relative mx-auto mb-4 aspect-square w-full max-w-[150px] overflow-hidden rounded-[22px] bg-cloud shadow-card ring-1 ring-black/5 dark:ring-white/10 md:mb-10 md:max-w-[380px] md:rounded-[36px]">
                  <Image
                    src={c.image || ART(copy.art)[0]}
                    alt=""
                    fill
                    sizes="(min-width:768px) 380px, 150px"
                    className="object-contain transition duration-700 ease-apple group-hover:scale-[1.06]"
                  />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
