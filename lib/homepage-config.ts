/** Shared by the homepage and Admin → Homepage (no server-only imports, so client components may use it too). */

export const PLACEMENT = {
  hidden: "home_section_hidden",
  categoryTile: "home_category_tile",
  image: "home_image",
  pickPrefix: "home_pick_",
  sectionOrder: "home_section_order",
} as const;

/** Homepage sections that can be hidden from Admin → Homepage. */
export const HOME_SECTIONS = ["categories", "deals", "new", "best"] as const;
export type HomeSection = (typeof HOME_SECTIONS)[number];
export const HOME_SECTION_LABELS: Record<HomeSection, string> = {
  categories: "Shop by category",
  deals: "On sale",
  new: "New arrivals",
  best: "Best sellers",
};

/** Sections whose products can be hand-picked. Max products per section. */
export const HOME_PICK_SECTIONS = ["deals", "new", "best"] as const;
export type HomePickSection = (typeof HOME_PICK_SECTIONS)[number];
export const HOME_PICK_MAX: Record<HomePickSection, number> = { deals: 8, new: 8, best: 3 };
/** Standard order of the three product sections on the homepage (Admin → Homepage can change it). */
export const DEFAULT_PRODUCT_SECTION_ORDER: HomePickSection[] = ["new", "deals", "best"];

/** Every homepage picture the admin can replace. Hero keys are the quick-category icons under the headline. */
export const HOME_IMAGE_SLOTS = {
  "hero:kitchen-appliances": "Hero icon: Kitchen Appliances",
  "hero:air-conditioners": "Hero icon: Air Conditioners",
  "hero:solar-solutions": "Hero icon: Solar Solutions",
  "hero:sound-system": "Hero icon: Sound System",
  "banner:gas-electric": "Gas + electric banner (New arrivals)",
  "banner:installers": "Installers banner (Trusted installers, on request)",
  "banner:solar": "Solar banner (Newcastle Solar)",
} as const;
export type HomeImageKey = keyof typeof HOME_IMAGE_SLOTS;
