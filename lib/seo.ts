import type { Metadata } from "next";
import { site } from "./config";
import type { Product, Review } from "./types";

/** Shorten text to `max` characters at a word boundary, adding an ellipsis when cut */
export function clip(text: string, max = 158): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,.;:–-]+$/, "") + "…";
}

/** Route of the generated site-wide link-preview image (app/opengraph-image.tsx) */
export const DEFAULT_SHARE_IMAGE = "/opengraph-image";

export function buildMetadata({
  title,
  description,
  path,
  images,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  images?: string[];
  /** Skip the " | Newcastle Electronics" suffix (for titles that already name the brand) */
  absoluteTitle?: boolean;
}): Metadata {
  // Pages without their own picture share the site-wide link-preview image (app/opengraph-image.tsx), so WhatsApp/Facebook shares always show one
  const shareImages = images?.length ? images : [DEFAULT_SHARE_IMAGE];
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: site.name,
      locale: "en_NG",
      type: "website",
      images: shareImages.map((url) => ({ url })),
    },
    twitter: { card: "summary_large_image", title, description, images: shareImages },
  };
}

/** E.164 form (no spaces), as search engines expect in structured data */
const e164 = (phone: string) => phone.replace(/[^\d+]/g, "");

/** The Newcastle brand / company */
export const organizationJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${site.url}/#org`,
  brand: { "@type": "Brand", name: "Newcastle" },
  name: site.name,
  url: site.url,
  logo: `${site.url}/logo.png`,
  telephone: e164(site.phone),
  email: site.email,
  contactPoint: [
    { "@type": "ContactPoint", telephone: e164(site.phone), contactType: "sales", areaServed: "NG", availableLanguage: "en" },
    {
      "@type": "ContactPoint",
      telephone: e164(site.whatsappDisplay),
      contactType: "customer service",
      contactOption: "WhatsApp only",
      areaServed: "NG",
    },
  ],
  sameAs: Object.values(site.social).filter(Boolean),
});

/** The Ojo, Lagos showroom – the local business that appears in map results */
export const storeJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "ElectronicsStore",
  "@id": `${site.url}/#store`,
  name: site.name,
  url: site.url,
  parentOrganization: { "@id": `${site.url}/#org` },
  // TODO: replace with a photo of the showroom front once available
  image: `${site.url}/logo.png`,
  logo: `${site.url}/logo.png`,
  telephone: e164(site.phone),
  email: site.email,
  priceRange: "₦₦",
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address.street,
    addressLocality: site.address.city,
    addressRegion: site.address.state,
    postalCode: site.address.postalCode,
    addressCountry: "NG",
  },
  openingHoursSpecification: site.openingHours.map((h) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: h.days,
    opens: h.opens,
    closes: h.closes,
  })),
  areaServed: site.areaServed.map((name) => ({ "@type": name === "Nigeria" ? "Country" : "State", name })),
  ...(site.geo && { geo: { "@type": "GeoCoordinates", latitude: site.geo.latitude, longitude: site.geo.longitude } }),
  ...(site.mapUrl && { hasMap: site.mapUrl }),
  sameAs: Object.values(site.social).filter(Boolean),
});

export const websiteJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  url: site.url,
  name: site.name,
  potentialAction: {
    "@type": "SearchAction",
    target: `${site.url}/shop?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
});

export const productJsonLd = (p: Product, reviews: Review[]) => ({
  "@context": "https://schema.org",
  "@type": "Product",
  name: p.name,
  sku: p.sku,
  image: p.images,
  description: p.description,
  brand: { "@type": "Brand", name: p.brand },
  category: p.category,
  ...(p.reviewCount > 0 && { aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: p.reviewCount } }),
  review: reviews.slice(0, 5).map((r) => ({
    "@type": "Review",
    author: { "@type": "Person", name: r.author },
    reviewRating: { "@type": "Rating", ratingValue: r.rating },
    reviewBody: r.body,
    datePublished: r.createdAt,
  })),
  ...(!p.priceOnRequest && {
    offers: {
      "@type": "Offer",
      url: `${site.url}/product/${p.slug}`,
      priceCurrency: "NGN",
      price: p.price,
      itemCondition: "https://schema.org/NewCondition",
      availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: { "@id": `${site.url}/#org` },
      shippingDetails: { "@type": "OfferShippingDetails", shippingDestination: { "@type": "DefinedRegion", addressCountry: "NG" } },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "NG",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 7,
        refundType: "https://schema.org/ExchangeRefund",
        itemCondition: "https://schema.org/NewCondition",
      },
    },
  }),
});

export const breadcrumbJsonLd = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: site.url + it.path })),
});

export const faqJsonLd = (faqs: { q: string; a: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});
