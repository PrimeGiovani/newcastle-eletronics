"use client";
import Image from "next/image";
import { Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { youTubeEmbed, youTubeId, youTubeThumb } from "@/lib/video";

type Slide = { kind: "image"; src: string } | { kind: "video"; id: string };

/**
 * Product photos, then any YouTube videos, as one swipeable strip.
 * Photos zoom on hover (desktop) or tap (mobile). A video starts muted and loops while its slide is showing.
 */
export function ProductGallery({ images, videos = [], name }: { images: string[]; videos?: string[]; name: string }) {
  const slides: Slide[] = [
    ...images.map((src): Slide => ({ kind: "image", src })),
    ...videos.flatMap((u): Slide[] => {
      const id = youTubeId(u);
      return id ? [{ kind: "video", id }] : [];
    }),
  ];
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const track = useRef<HTMLDivElement>(null);

  // Follow the slide the visitor swiped to
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => setActive(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const n = Math.max(0, Math.min(slides.length - 1, i));
    el.scrollTo({ left: n * el.clientWidth, behavior: "smooth" });
    setActive(n);
    setZoom(false);
  };

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <div className="flex flex-col-reverse gap-3 self-start lg:sticky lg:top-36 lg:flex-row lg:items-start">
      {slides.length > 1 && (
        <div className="no-scrollbar flex gap-3 overflow-x-auto lg:flex-col" role="tablist" aria-label="Product images and videos">
          {slides.map((s, i) => (
            <button
              key={i}
              role="tab"
              aria-selected={i === active}
              aria-label={s.kind === "video" ? `Video ${i + 1}` : `Image ${i + 1}`}
              onClick={() => go(i)}
              className={cn(
                "relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 bg-cloud transition dark:bg-muted",
                i === active ? "border-electric" : "border-transparent opacity-70 hover:opacity-100",
              )}
            >
              {s.kind === "image" ? (
                <Image src={s.src} alt="" fill sizes="80px" className="object-cover" />
              ) : (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element -- YouTube thumbnail, not worth optimising */}
                  <img src={youTubeThumb(s.id)} alt="" className="h-full w-full object-cover" loading="lazy" />
                  <span className="absolute inset-0 grid place-items-center bg-black/25">
                    <Play className="h-6 w-6 fill-white text-white" />
                  </span>
                </>
              )}
            </button>
          ))}
        </div>
      )}
      <div className="relative flex-1">
        <div
          ref={track}
          className="no-scrollbar flex aspect-square snap-x snap-mandatory overflow-x-auto overflow-y-hidden rounded-[28px] bg-cloud dark:bg-muted"
          aria-roledescription="carousel"
          aria-label={`${name} – ${slides.length} ${slides.length === 1 ? "slide" : "slides"}`}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(active + 1);
            if (e.key === "ArrowLeft") go(active - 1);
          }}
        >
          {slides.map((s, i) => (
            <div key={i} className="relative h-full w-full shrink-0 snap-center overflow-hidden">
              {s.kind === "image" ? (
                <div
                  className={cn("relative h-full w-full", zoom && i === active ? "cursor-zoom-out" : "cursor-zoom-in")}
                  onMouseEnter={() => i === active && setZoom(true)}
                  onMouseLeave={() => setZoom(false)}
                  onMouseMove={onMove}
                  onClick={() => setZoom((z) => !z)}
                  role="img"
                  aria-label={`${name} – image ${i + 1} of ${slides.length}. Click to zoom.`}
                >
                  <Image
                    src={s.src}
                    alt={name}
                    fill
                    priority={i === 0}
                    sizes="(min-width:1024px) 50vw, 100vw"
                    className="object-cover transition-transform duration-200"
                    style={{ transform: zoom && i === active ? "scale(2)" : "scale(1)", transformOrigin: origin }}
                  />
                </div>
              ) : i === active ? (
                <iframe
                  src={youTubeEmbed(s.id)}
                  title={`${name} – video`}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full bg-black"
                />
              ) : (
                // Only the slide on screen loads the player; others show the thumbnail
                // eslint-disable-next-line @next/next/no-img-element
                <img src={youTubeThumb(s.id)} alt="" className="h-full w-full object-cover" loading="lazy" />
              )}
            </div>
          ))}
        </div>
        {slides.length > 1 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center gap-1.5 lg:hidden" aria-hidden>
            {slides.map((_, i) => (
              <span key={i} className={cn("h-1.5 rounded-full transition-all", i === active ? "w-5 bg-ink/70" : "w-1.5 bg-ink/25")} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
