import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SectionHeader } from "@/components/ui/misc";
import type { getTopCategories } from "@/lib/catalog";
import { ART } from "@/lib/seed-data";
import { CAT_COPY } from "./copy";

export function CategoryTiles({ categories }: { categories: Awaited<ReturnType<typeof getTopCategories>> }) {
  return (
    <section className="section container">
      <SectionHeader center eyebrow="Shop by category" title="Everything for the modern home." />
      <div className="grid gap-5 md:grid-cols-2">
        {categories.map((c) => {
          const copy = CAT_COPY[c.slug];
          if (!copy) return null;
          return (
            <Link
              key={c.slug}
              href={copy.href}
              className="tile reveal group flex min-h-[460px] flex-col items-center px-6 pt-12 text-center sm:min-h-[540px]"
            >
              <h3 className="text-3xl font-semibold tracking-tightest sm:text-4xl">{copy.title}</h3>
              <p className="mt-2 text-lg text-ink-muted dark:text-white/70">{copy.line}</p>
              <span className="link-arrow mt-3">
                {copy.cta} <ChevronRight className="h-4 w-4" />
              </span>
              <div className="relative mt-auto aspect-square w-full max-w-[420px]">
                <Image
                  src={ART(copy.art)[0]}
                  alt=""
                  fill
                  sizes="(min-width:768px) 40vw, 90vw"
                  className="object-cover transition duration-700 ease-apple group-hover:scale-[1.04]"
                />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
