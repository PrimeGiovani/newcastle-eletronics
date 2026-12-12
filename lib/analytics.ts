/**
 * Google Analytics 4 + Meta Pixel. Browser-only helpers; every call is a no-op until the visitor accepts analytics cookies
 * (CookieConsent) – Nigeria Data Protection Act 2023. IDs are public by nature; env vars can override them per environment.
 */
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-ZR3R93S91B";
export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "2422595348555958";
export const CURRENCY = "NGN";

export const CONSENT_KEY = "nce:consent:v1";
export const CONSENT_EVENT = "nce:consent";
export type Consent = "granted" | "denied";

export type TrackItem = { id: string; name: string; price: number; quantity?: number; brand?: string };

type Fn = ((...args: unknown[]) => void) & Record<string, unknown>;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: Fn;
    _fbq?: Fn;
    __nceTrackingInit?: boolean;
  }
}

export function getConsent(): Consent | null {
  if (typeof window === "undefined") return null;
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function setConsent(v: Consent | null) {
  try {
    if (v) localStorage.setItem(CONSENT_KEY, v);
    else localStorage.removeItem(CONSENT_KEY);
  } catch {
    /* storage unavailable – choice lasts for this page only */
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT));
}

const enabled = () => typeof window !== "undefined" && getConsent() === "granted";

/** Queue stubs so events sent before the vendor scripts finish loading are not lost. Runs once, only after consent. */
export function initTracking() {
  if (!enabled() || window.__nceTrackingInit) return;
  window.__nceTrackingInit = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function gtag() {
      // gtag.js expects the arguments object itself
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
  window.gtag("js", new Date());
  // Page views are sent by RouteTracker on every client-side navigation
  window.gtag("config", GA_ID, { send_page_view: false });

  if (!window.fbq) {
    const n = function (...args: unknown[]) {
      if (n.callMethod) (n.callMethod as (...a: unknown[]) => void)(...args);
      else (n.queue as unknown[]).push(args);
    } as Fn;
    n.push = n;
    n.loaded = true;
    n.version = "2.0";
    n.queue = [];
    window.fbq = n;
    window._fbq = window._fbq || n;
  }
  window.fbq("init", META_PIXEL_ID);
}

// Each call sets up the queues itself: on a full page load (e.g. the order confirmation after Paystack) page-level events fire
// before the Tracking component has read the consent choice, and would otherwise be dropped.
const ga = (...args: unknown[]) => {
  if (!enabled()) return;
  initTracking();
  window.gtag?.(...args);
};
const fb = (...args: unknown[]) => {
  if (!enabled()) return;
  initTracking();
  window.fbq?.(...args);
};

const gaItems = (items: TrackItem[]) =>
  items.map((i) => ({ item_id: i.id, item_name: i.name, item_brand: i.brand, price: i.price, quantity: i.quantity ?? 1 }));
const total = (items: TrackItem[]) => items.reduce((s, i) => s + i.price * (i.quantity ?? 1), 0);

export function trackPageView(path: string) {
  ga("event", "page_view", { page_location: window.location.href, page_path: path, page_title: document.title });
  fb("track", "PageView");
}

export function trackViewItem(item: TrackItem) {
  ga("event", "view_item", { currency: CURRENCY, value: item.price, items: gaItems([item]) });
  fb("track", "ViewContent", {
    content_ids: [item.id],
    content_name: item.name,
    content_type: "product",
    value: item.price,
    currency: CURRENCY,
  });
}

export function trackAddToCart(item: TrackItem) {
  const value = item.price * (item.quantity ?? 1);
  ga("event", "add_to_cart", { currency: CURRENCY, value, items: gaItems([item]) });
  fb("track", "AddToCart", {
    content_ids: [item.id],
    contents: [{ id: item.id, quantity: item.quantity ?? 1 }],
    content_type: "product",
    value,
    currency: CURRENCY,
  });
}

export function trackBeginCheckout(items: TrackItem[]) {
  const value = total(items);
  ga("event", "begin_checkout", { currency: CURRENCY, value, items: gaItems(items) });
  fb("track", "InitiateCheckout", {
    content_ids: items.map((i) => i.id),
    contents: items.map((i) => ({ id: i.id, quantity: i.quantity ?? 1 })),
    num_items: items.reduce((s, i) => s + (i.quantity ?? 1), 0),
    value,
    currency: CURRENCY,
  });
}

export function trackPurchase(reference: string, value: number, items: TrackItem[]) {
  ga("event", "purchase", { transaction_id: reference, currency: CURRENCY, value, items: gaItems(items) });
  // eventID = order reference, so a later server-side Conversions API event for the same order is de-duplicated
  fb(
    "track",
    "Purchase",
    {
      content_ids: items.map((i) => i.id),
      contents: items.map((i) => ({ id: i.id, quantity: i.quantity ?? 1 })),
      content_type: "product",
      num_items: items.reduce((s, i) => s + (i.quantity ?? 1), 0),
      value,
      currency: CURRENCY,
    },
    { eventID: reference },
  );
}

/** A sales enquiry: WhatsApp click, contact/installer form, "book ahead" for coming-soon products. */
export function trackLead(source: string) {
  ga("event", "generate_lead", { lead_source: source });
  fb("track", "Contact", { content_name: source });
}
