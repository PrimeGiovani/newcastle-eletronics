import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/misc";
import { CAT_COPY } from "@/components/home/copy";
import {
  DEFAULT_PRODUCT_SECTION_ORDER,
  HOME_IMAGE_SLOTS,
  HOME_PICK_MAX,
  HOME_SECTION_LABELS,
  PLACEMENT,
  type HomeImageKey,
  type HomePickSection,
  type HomeSection,
} from "@/lib/homepage-config";
import { ART, IMG } from "@/lib/seed-data";
import { isVideoUrl } from "@/lib/video";
import { setCategoryImage } from "../_actions/catalog";
import { saveCategoryTiles, saveSectionOrder, saveSectionPicks, setHomeImage, setSectionVisible } from "../_actions/homepage";
import { PageTitle } from "../ui";

type Option = { slug: string; name: string; category: string; photo: string | null };

export default async function HomepageAdmin() {
  const sb = await createClient();
  const [{ data: rows }, { data: products }, { data: cats }] = await Promise.all([
    sb.from("promotions").select("placement, link, image_url, subtitle, sort_order").like("placement", "home_%").order("sort_order"),
    sb.from("product_listing").select("slug, name, category_name, images, status").order("category_name").order("name"),
    sb.from("category_tree").select("id, slug, name, image_url, parent_slug").is("parent_slug", null).order("sort_order"),
  ]);
  const all = products ?? [];
  // Only active products can be chosen; archived ones never show on the site.
  const active: Option[] = all
    .filter((p) => p.status === "active")
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      category: p.category_name ?? "",
      photo: ((p.images as string[]) ?? []).find((u) => !isVideoUrl(u)) ?? null,
    }));
  const withPhoto = active.filter((p) => p.photo);
  const nameOf = (slug: string) => all.find((p) => p.slug === slug)?.name ?? slug;
  const isActive = (slug: string) => active.some((p) => p.slug === slug);

  const r = rows ?? [];
  const hidden = new Set(r.filter((x) => x.placement === PLACEMENT.hidden).map((x) => x.link as HomeSection));
  const picks = (k: HomePickSection) => r.filter((x) => x.placement === `${PLACEMENT.pickPrefix}${k}`).map((x) => String(x.link));
  const image = (k: HomeImageKey) => r.find((x) => x.placement === PLACEMENT.image && x.link === k);
  const saved = r.filter((x) => x.placement === PLACEMENT.sectionOrder).map((x) => x.link as HomePickSection);
  const productOrder = saved.length ? [...new Set([...saved, ...DEFAULT_PRODUCT_SECTION_ORDER])] : DEFAULT_PRODUCT_SECTION_ORDER;
  const tiles = r.filter((x) => x.placement === PLACEMENT.categoryTile).map((x) => String(x.link));
  const top = (cats ?? []).filter((c) => CAT_COPY[c.slug]);

  const defaults: Record<HomeImageKey, string> = {
    "hero:kitchen-appliances": top.find((c) => c.slug === "kitchen-appliances")?.image_url || ART("hob-5-glass")[0],
    "hero:air-conditioners": top.find((c) => c.slug === "air-conditioners")?.image_url || ART("ac-split-white")[0],
    "hero:solar-solutions": top.find((c) => c.slug === "solar-solutions")?.image_url || ART("ess")[0],
    "hero:sound-system": top.find((c) => c.slug === "sound-system")?.image_url || ART("soundbar")[0],
    "banner:gas-electric": "/products/photos/banner-nc-9001g.webp",
    "banner:installers": IMG.install,
    "banner:solar": IMG.solar2,
  };

  /* ───── Building blocks ───── */
  const productOptions = (list: Option[]) =>
    [...new Set(list.map((p) => p.category))].map((cat) => (
      <optgroup key={cat} label={cat || "Other"}>
        {list
          .filter((p) => p.category === cat)
          .map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.name}
            </option>
          ))}
      </optgroup>
    ));

  const VisibilitySwitch = ({ section }: { section: HomeSection }) => {
    const on = !hidden.has(section);
    return (
      <form action={setSectionVisible} className="flex items-center gap-3">
        <input type="hidden" name="section" value={section} />
        <input type="hidden" name="visible" value={String(!on)} />
        {on ? <Badge variant="success">Showing on homepage</Badge> : <Badge variant="secondary">Hidden from homepage</Badge>}
        <Button size="sm" variant={on ? "outline" : "default"}>
          {on ? "Hide section" : "Show section"}
        </Button>
      </form>
    );
  };

  const ImageSlot = ({ k, hint }: { k: HomeImageKey; hint?: string }) => {
    const cur = image(k);
    const fromProduct = cur?.subtitle ? String(cur.subtitle) : "";
    const stale = fromProduct && !isActive(fromProduct);
    const src = cur?.image_url && !stale ? String(cur.image_url) : defaults[k];
    return (
      <div className="rounded-2xl border p-4">
        <p className="text-sm font-semibold">{HOME_IMAGE_SLOTS[k]}</p>
        <div className="mt-3 flex items-start gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
          <img src={src} alt="" className="h-20 w-20 shrink-0 rounded-xl bg-cloud object-contain" />
          <p className="text-xs text-muted-foreground">
            {stale
              ? `Was the photo of ${nameOf(fromProduct)}, which is archived, so the standard picture shows.`
              : cur
                ? fromProduct
                  ? `Photo of ${nameOf(fromProduct)}.`
                  : "Your uploaded picture."
                : "Standard picture."}
            {hint && <span className="mt-1 block">{hint}</span>}
          </p>
        </div>
        <form action={setHomeImage} className="mt-3 space-y-2">
          <input type="hidden" name="key" value={k} />
          <Label htmlFor={`p-${k}`} className="sr-only">
            Product photo
          </Label>
          <Select id={`p-${k}`} name="product" defaultValue={fromProduct && !stale ? fromProduct : ""}>
            <option value="">— Use a product&apos;s photo —</option>
            {productOptions(withPhoto)}
          </Select>
          <Input
            name="file"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="pt-2.5"
            aria-label="…or upload a picture"
          />
          <div className="flex gap-2">
            <Button size="sm">Save picture</Button>
            {cur && (
              <Button size="sm" variant="ghost" name="restore" value="true">
                Use standard picture
              </Button>
            )}
          </div>
        </form>
      </div>
    );
  };

  const Picks = ({ section, note }: { section: HomePickSection; note: string }) => {
    const saved = picks(section);
    const gone = saved.filter((s) => !isActive(s));
    return (
      <form action={saveSectionPicks} className="mt-4 rounded-2xl border p-4">
        <input type="hidden" name="section" value={section} />
        <p className="text-sm font-semibold">Products in this section</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {saved.length - gone.length > 0 ? "Showing your picks, in this order. " : "Automatic right now. "}
          {note} Leave every box on &ldquo;Automatic&rdquo; to go back to automatic.
        </p>
        {gone.length > 0 && (
          <p className="mt-2 text-xs text-destructive">Archived, so not shown: {gone.map(nameOf).join(", ")}. Saving removes them.</p>
        )}
        <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: HOME_PICK_MAX[section] }, (_, i) => {
            const v = saved.filter(isActive)[i] ?? "";
            return (
              <div key={i}>
                <Label htmlFor={`${section}-${i}`}>{section === "best" && i === 0 ? "1 (big spotlight)" : `${i + 1}`}</Label>
                <Select id={`${section}-${i}`} name={`pick${i}`} defaultValue={v}>
                  <option value="">Automatic</option>
                  {productOptions(active)}
                </Select>
              </div>
            );
          })}
        </div>
        <Button size="sm" className="mt-3">
          Save products
        </Button>
      </form>
    );
  };

  const Section = ({ id, title, section, children }: { id: string; title: string; section?: HomeSection; children: React.ReactNode }) => (
    <section id={id} className="mb-8 rounded-3xl border p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">{title}</h2>
        {section && <VisibilitySwitch section={section} />}
      </div>
      {children}
    </section>
  );

  return (
    <>
      <PageTitle>Homepage</PageTitle>
      <p className="-mt-3 mb-6 max-w-3xl text-sm text-muted-foreground">
        Everything here is in the same order as the homepage. Changes show on the live site within about a minute. Archived products never
        appear on the site, even if they were picked here.
      </p>

      <Section id="hero" title="Top banner (hero): category pictures under the headline">
        <p className="mt-1 text-sm text-muted-foreground">
          The 4 round pictures under &ldquo;Smart Living Made Easy&rdquo;. Each still opens its category. The standard picture is the
          category picture (below, under Shop by category).
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2 2xl:grid-cols-4">
          {(Object.keys(HOME_IMAGE_SLOTS) as HomeImageKey[])
            .filter((k) => k.startsWith("hero:"))
            .map((k) => (
              <ImageSlot key={k} k={k} />
            ))}
        </div>
      </Section>

      <Section id="categories" title={HOME_SECTION_LABELS.categories} section="categories">
        <form action={saveCategoryTiles} className="mt-4 rounded-2xl border p-4">
          <p className="text-sm font-semibold">Which categories show, and in what order</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
            {top.map((c, i) => {
              const pos = tiles.indexOf(c.slug);
              const shown = tiles.length === 0 || pos >= 0;
              return (
                <div key={c.slug} className="flex items-center gap-2 rounded-xl bg-muted/40 p-3">
                  <input type="hidden" name="category" value={c.slug} />
                  <input id={`show-${c.slug}`} name={`show_${c.slug}`} type="checkbox" defaultChecked={shown} className="h-4 w-4" />
                  <Label htmlFor={`show-${c.slug}`} className="flex-1">
                    {c.name}
                  </Label>
                  <Input
                    name={`order_${c.slug}`}
                    type="number"
                    min={1}
                    max={20}
                    defaultValue={pos >= 0 ? pos + 1 : i + 1}
                    aria-label={`Position of ${c.name}`}
                    className="h-9 w-16"
                  />
                </div>
              );
            })}
          </div>
          <Button size="sm" className="mt-3">
            Save categories
          </Button>
        </form>
        <p className="mt-6 text-sm font-semibold">Category pictures</p>
        <p className="text-xs text-muted-foreground">Used on these tiles and at the top of each category page.</p>
        <div className="mt-3 grid gap-3 md:grid-cols-2 2xl:grid-cols-4">
          {top.map((c) => (
            <form key={c.id} action={setCategoryImage} className="space-y-2 rounded-2xl border p-4">
              <input type="hidden" name="id" value={c.id} />
              <p className="text-sm font-semibold">{c.name}</p>
              {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
              <img src={c.image_url || ART(CAT_COPY[c.slug].art)[0]} alt="" className="h-20 w-20 rounded-xl bg-cloud object-contain" />
              <Select name="product_image" defaultValue="" aria-label={`Product photo for ${c.name}`}>
                <option value="">— Use a product&apos;s photo —</option>
                {[...new Set(withPhoto.map((p) => p.category))].map((cat) => (
                  <optgroup key={cat} label={cat || "Other"}>
                    {withPhoto
                      .filter((p) => p.category === cat)
                      .map((p) => (
                        <option key={p.slug} value={p.photo!}>
                          {p.name}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </Select>
              <Input
                name="file"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="pt-2.5"
                aria-label="…or upload a picture"
              />
              <Button size="sm">Save picture</Button>
            </form>
          ))}
        </div>
      </Section>

      <form action={saveSectionOrder} className="mb-8 rounded-3xl border p-6">
        <h2 className="font-semibold">Order of the product sections</h2>
        <p className="mt-1 text-sm text-muted-foreground">Which comes first on the homepage after Shop by category: 1 = first.</p>
        <div className="mt-3 flex flex-wrap gap-3">
          {productOrder.map((k, i) => (
            <div key={k} className="flex items-center gap-2 rounded-xl bg-muted/40 p-3">
              <Label htmlFor={`order-${k}`}>{HOME_SECTION_LABELS[k]}</Label>
              <Input id={`order-${k}`} name={`order_${k}`} type="number" min={1} max={3} defaultValue={i + 1} className="h-9 w-16" />
            </div>
          ))}
        </div>
        <Button size="sm" className="mt-3">
          Save order
        </Button>
      </form>

      {productOrder.map((k) =>
        k === "deals" ? (
          <Section key={k} id="deals" title={HOME_SECTION_LABELS.deals} section="deals">
            <Picks section="deals" note="Automatic shows products with a sale price (compare-at price above the price)." />
          </Section>
        ) : k === "new" ? (
          <Section key={k} id="new" title={HOME_SECTION_LABELS.new} section="new">
            <Picks section="new" note="Automatic shows products ticked “New” in Products first, then the most recently added products." />
            <div className="mt-4 max-w-md">
              <ImageSlot k="banner:gas-electric" hint="The big dark banner under the New arrivals products." />
            </div>
          </Section>
        ) : (
          <Section key={k} id="best" title={HOME_SECTION_LABELS.best} section="best">
            <Picks
              section="best"
              note="Product 1 is the big spotlight with its photo; the others show as cards beside it. Automatic shows products ticked “Best seller”."
            />
          </Section>
        ),
      )}

      <Section id="banners" title="Banners lower down the page">
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <ImageSlot k="banner:installers" />
          <ImageSlot k="banner:solar" hint="Shown dimmed behind white text, so a bright, simple photo works best." />
        </div>
      </Section>
    </>
  );
}
