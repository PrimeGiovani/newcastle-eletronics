import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { deleteCategory, saveBrand, saveCategory, setCategoryImage } from "../_actions/catalog";
import { isVideoUrl } from "@/lib/video";
import { PageTitle, Table, Td } from "../ui";

export default async function Categories() {
  const sb = await createClient();
  const [{ data: cats }, { data: brands }, { data: products }] = await Promise.all([
    sb.from("category_tree").select("*").order("sort_order"),
    sb.from("brands").select("*").order("name"),
    sb.from("product_listing").select("name, sku, images, category_slug, parent_category_slug").order("name"),
  ]);
  /** Product photos that can be used for a category: products in it or in its subcategories. */
  const photosFor = (slug: string) =>
    (products ?? []).flatMap((p) =>
      p.category_slug === slug || p.parent_category_slug === slug
        ? (p.images as string[])
            .filter((u) => !isVideoUrl(u) && !u.endsWith(".svg"))
            .map((url, i) => ({ url, label: `${p.name}${i ? ` (photo ${i + 1})` : ""}` }))
        : [],
    );
  const top = cats?.filter((c) => !c.parent_slug) ?? [];
  return (
    <>
      <PageTitle>Categories & brands</PageTitle>
      <div className="grid gap-8 xl:grid-cols-[1fr_340px]">
        <Table head={["Picture", "Category", "Slug", "Parent", "Order", ""]}>
          {top
            .flatMap((c) => [c, ...(cats?.filter((s) => s.parent_slug === c.slug) ?? [])])
            .map((c) => (
              <tr key={c.id}>
                <Td>
                  {c.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element -- admin thumbnail
                    <img src={c.image_url} alt="" className="h-12 w-12 rounded-lg bg-cloud object-contain" />
                  ) : (
                    <span className="text-xs text-muted-foreground">None</span>
                  )}
                </Td>
                <Td className={c.parent_slug ? "pl-10" : "font-semibold"}>{c.name}</Td>
                <Td>{c.slug}</Td>
                <Td>{c.parent_slug ?? "—"}</Td>
                <Td>{c.sort_order}</Td>
                <Td>
                  <form action={deleteCategory}>
                    <input type="hidden" name="id" value={c.id} />
                    <button className="text-xs text-destructive">Deactivate</button>
                  </form>
                </Td>
              </tr>
            ))}
        </Table>
        <div className="space-y-6">
          <form action={setCategoryImage} className="space-y-3 rounded-3xl border p-6">
            <p className="font-semibold">Change a category picture</p>
            <p className="text-xs text-muted-foreground">Shown on the homepage tiles and at the top of the category page.</p>
            <div>
              <Label htmlFor="pic-cat">Category</Label>
              <Select id="pic-cat" name="id" required>
                {top
                  .flatMap((c) => [c, ...(cats?.filter((s) => s.parent_slug === c.slug) ?? [])])
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.parent_slug ? `— ${c.name}` : c.name}
                    </option>
                  ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="pic-product">Use a product photo</Label>
              <Select id="pic-product" name="product_image" defaultValue="">
                <option value="">— Choose a photo —</option>
                {top.map((t) => (
                  <optgroup key={t.id} label={t.name}>
                    {photosFor(t.slug).map((o) => (
                      <option key={o.url} value={o.url}>
                        {o.label}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="pic-file">…or upload a picture (JPG/PNG/WebP, ≤5MB)</Label>
              <Input id="pic-file" name="file" type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="pt-2.5" />
              <p className="mt-1 text-xs text-muted-foreground">
                An upload is used instead of the chosen photo. Square, on a light grey or white background, looks best.
              </p>
            </div>
            <Button className="w-full">Save picture</Button>
          </form>
          <form action={saveCategory} className="space-y-3 rounded-3xl border p-6">
            <p className="font-semibold">Add category</p>
            <div>
              <Label htmlFor="cn">Name</Label>
              <Input id="cn" name="name" required />
            </div>
            <div>
              <Label htmlFor="cp">Parent</Label>
              <Select id="cp" name="parent_id">
                <option value="">— Top level —</option>
                {top.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="cd">Description</Label>
              <Input id="cd" name="description" />
            </div>
            <div>
              <Label htmlFor="ci">Image URL</Label>
              <Input id="ci" name="image_url" type="url" />
            </div>
            <div>
              <Label htmlFor="co">Sort order</Label>
              <Input id="co" name="sort_order" type="number" defaultValue={0} />
            </div>
            <Button className="w-full">Add category</Button>
          </form>
          <form action={saveBrand} className="space-y-3 rounded-3xl border p-6">
            <p className="font-semibold">Brands ({brands?.length})</p>
            <p className="text-sm text-muted-foreground">{brands?.map((b) => b.name).join(", ")}</p>
            <div>
              <Label htmlFor="bn">New brand</Label>
              <Input id="bn" name="name" required />
            </div>
            <Button variant="secondary" className="w-full">
              Add brand
            </Button>
          </form>
        </div>
      </div>
    </>
  );
}
