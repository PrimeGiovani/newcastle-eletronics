/**
 * Feature switches.
 * customerAccounts – customer sign-in / register (email + Google), "My account", saved addresses & cards.
 *   When off: guest checkout only, reviews are submitted with name + email and published after staff approval,
 *   and /auth/login becomes a hidden staff-only login for the admin dashboard.
 *   Override per deployment with NEXT_PUBLIC_CUSTOMER_ACCOUNTS=on|off (Vercel → Environment Variables).
 */
const ACCOUNTS_DEFAULT = "off"; // This build: guest checkout only (no customer sign-in)
export const features = {
  customerAccounts: (process.env.NEXT_PUBLIC_CUSTOMER_ACCOUNTS ?? ACCOUNTS_DEFAULT).toLowerCase() !== "off",
};

export const site = {
  name: "Newcastle Electronics",
  tagline: "Reliable Technology For Every Home",
  /** Kept under 160 characters so Google shows it in full */
  description:
    "Reliable inverter ACs, gas cookers and sound systems made for Nigerian homes, with solar coming soon. Visit our Ojo, Lagos showroom or order online.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.newcastleelectronics.com",
  /** Calls only */
  phone: "+234 810 902 4035",
  phoneLocal: "0810 902 4035",
  phoneHref: "tel:+2348109024035",
  /** WhatsApp only (no calls) */
  whatsappDisplay: "+234 706 837 6168",
  whatsappLocal: "0706 837 6168",
  email: "info@newcastleelectronics.com",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "2347068376168",
  address: { street: "18 Oba Daudu St, Iyana Iba", city: "Ojo", state: "Lagos", country: "NG", postalCode: "102101" },
  /** One-line display form used across the site */
  addressLine: "18 Oba Daudu St, Iyana Iba, Ojo, Lagos, Nigeria",
  hours: "Mon–Sat 8am – 6pm",
  /** Delivery time promised on the homepage – Lagos only, counted from when the WhatsApp delivery quote is given */
  deliveryPromise: "1–2 business days",
  /** Structured opening hours for search engines – keep in step with `hours` above */
  openingHours: [{ days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], opens: "08:00", closes: "18:00" }],
  /**
   * Showroom map pin and Google Business Profile link, used in structured data.
   * TODO: fill in from the Google Business Profile (left empty until confirmed, so no wrong pin is published).
   */
  geo: null as { latitude: number; longitude: number } | null,
  mapUrl: "",
  /** Where the showroom serves customers (delivery is nationwide) */
  areaServed: ["Lagos", "Nigeria"],
  /**
   * Official social accounts only – leave a network empty ("") until Newcastle has an account there; empty ones are hidden
   * in the footer and left out of search-engine data. (Checked 15 Dec 2026: no Instagram account yet; @newcastleng on X belongs
   * to an unrelated brand.)
   */
  social: {
    facebook: "https://www.facebook.com/profile.php?id=61597480772253",
    instagram: "",
    x: "",
  },
};

export const mainNav = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Kitchen Appliances", href: "/category/kitchen-appliances" },
  { label: "Air Conditioners", href: "/category/air-conditioners" },
  { label: "Solar Solutions", href: "/solar-solutions" },
  { label: "Sound System", href: "/category/sound-system" },
  { label: "Deals", href: "/deals" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

export type WaIntent = "sales" | "product" | "quote" | "support" | "updates";
const waTemplates: Record<WaIntent, string> = {
  sales: "Hello Newcastle Electronics, I'd like to speak with sales.",
  product: "Hello, I have a question about this product:",
  quote: "Hello, I'd like a quotation for:",
  support: "Hello, I need help with my order. Order number:",
  updates: "Hello, please send me Newcastle deals and new product updates on WhatsApp.",
};
/** Google Maps link to the showroom: the Business Profile link once set, otherwise directions to the street address */
export const mapsLink = () => site.mapUrl || `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(site.addressLine)}`;

export const waLink = (intent: WaIntent = "sales", extra = "") =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`${waTemplates[intent]} ${extra}`.trim())}`;
