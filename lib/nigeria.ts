/** Nigerian states, LGAs, shipping rules and phone validation. */
export type Zone = "lagos" | "south-west" | "fct" | "south" | "north";

export const STATES: { name: string; zone: Zone }[] = [
  ["Abia", "south"],
  ["Adamawa", "north"],
  ["Akwa Ibom", "south"],
  ["Anambra", "south"],
  ["Bauchi", "north"],
  ["Bayelsa", "south"],
  ["Benue", "north"],
  ["Borno", "north"],
  ["Cross River", "south"],
  ["Delta", "south"],
  ["Ebonyi", "south"],
  ["Edo", "south"],
  ["Ekiti", "south-west"],
  ["Enugu", "south"],
  ["FCT - Abuja", "fct"],
  ["Gombe", "north"],
  ["Imo", "south"],
  ["Jigawa", "north"],
  ["Kaduna", "north"],
  ["Kano", "north"],
  ["Katsina", "north"],
  ["Kebbi", "north"],
  ["Kogi", "north"],
  ["Kwara", "north"],
  ["Lagos", "lagos"],
  ["Nasarawa", "north"],
  ["Niger", "north"],
  ["Ogun", "south-west"],
  ["Ondo", "south-west"],
  ["Osun", "south-west"],
  ["Oyo", "south-west"],
  ["Plateau", "north"],
  ["Rivers", "south"],
  ["Sokoto", "north"],
  ["Taraba", "north"],
  ["Yobe", "north"],
  ["Zamfara", "north"],
].map(([name, zone]) => ({ name, zone: zone as Zone }));

/** LGAs for the highest-volume delivery states. Other states fall back to free-text LGA entry.
 *  To add a state, extend this map (full list: 774 LGAs – NBS / INEC). */
export const LGAS: Record<string, string[]> = {
  Lagos: [
    "Agege",
    "Ajeromi-Ifelodun",
    "Alimosho",
    "Amuwo-Odofin",
    "Apapa",
    "Badagry",
    "Epe",
    "Eti-Osa",
    "Ibeju-Lekki",
    "Ifako-Ijaiye",
    "Ikeja",
    "Ikorodu",
    "Kosofe",
    "Lagos Island",
    "Lagos Mainland",
    "Mushin",
    "Ojo",
    "Oshodi-Isolo",
    "Shomolu",
    "Surulere",
  ],
  "FCT - Abuja": ["Abaji", "Abuja Municipal (AMAC)", "Bwari", "Gwagwalada", "Kuje", "Kwali"],
  Rivers: [
    "Abua/Odual",
    "Ahoada East",
    "Ahoada West",
    "Akuku-Toru",
    "Andoni",
    "Asari-Toru",
    "Bonny",
    "Degema",
    "Eleme",
    "Emohua",
    "Etche",
    "Gokana",
    "Ikwerre",
    "Khana",
    "Obio/Akpor",
    "Ogba/Egbema/Ndoni",
    "Ogu/Bolo",
    "Okrika",
    "Omuma",
    "Opobo/Nkoro",
    "Oyigbo",
    "Port Harcourt",
    "Tai",
  ],
  Oyo: [
    "Akinyele",
    "Egbeda",
    "Ibadan North",
    "Ibadan North-East",
    "Ibadan North-West",
    "Ibadan South-East",
    "Ibadan South-West",
    "Ido",
    "Ogbomosho North",
    "Ogbomosho South",
    "Oluyole",
    "Ona Ara",
    "Oyo East",
    "Oyo West",
    "Saki East",
    "Saki West",
  ],
  Kano: [
    "Dala",
    "Fagge",
    "Gwale",
    "Kano Municipal",
    "Kumbotso",
    "Nasarawa",
    "Tarauni",
    "Ungogo",
    "Dawakin Kudu",
    "Gezawa",
    "Kura",
    "Madobi",
    "Minjibir",
    "Warawa",
  ],
  Ogun: [
    "Abeokuta North",
    "Abeokuta South",
    "Ado-Odo/Ota",
    "Ifo",
    "Ijebu Ode",
    "Obafemi Owode",
    "Sagamu",
    "Ewekoro",
    "Ikenne",
    "Remo North",
  ],
};

/** Orders at or above this subtotal get free delivery anywhere in Nigeria. */
export const FREE_SHIPPING_THRESHOLD = 1_000_000;
/**
 * Delivery promises (set by Newcastle, 15 Dec 2026):
 *  • Free delivery anywhere in Nigeria on orders of ₦1M+.
 *  • Under ₦1M there are no fixed fees (Nigerian shipping is too unpredictable): Newcastle sends a WhatsApp quote within 2 business hours.
 *  • Lagos only: delivered 1–2 business days after the delivery quote is given. Outside Lagos the time comes with the quote.
 */
export const DELIVERY_QUOTE_PROMISE =
  "Newcastle will send you a delivery quote on WhatsApp within 2 business hours of your order. You can accept it, switch to free showroom pickup, or cancel for a full refund.";
export const LAGOS_DELIVERY_TIME = "1–2 business days";
export const DELIVERY_TIME_NOTE = `In Lagos, delivery takes ${LAGOS_DELIVERY_TIME} after your delivery quote is given. Outside Lagos, we confirm the delivery time with your quote.`;
export const FREE_DELIVERY_TIME_NOTE = `We'll confirm your delivery on WhatsApp within 2 business hours of your order. In Lagos, it arrives ${LAGOS_DELIVERY_TIME} after that. Outside Lagos, we confirm the delivery time on WhatsApp.`;

/** "standard" = delivery to the customer's address; "pickup" = collect from the Newcastle showroom. */
export type DeliveryMethod = "standard" | "pickup";
export const DELIVERY_METHODS: Record<DeliveryMethod, { label: string; note: string }> = {
  standard: {
    label: "Delivery to my address",
    note: `Free anywhere in Nigeria on orders of ₦1,000,000 and above. Otherwise you get a WhatsApp delivery quote within 2 business hours. Lagos: ${LAGOS_DELIVERY_TIME} after the quote.`,
  },
  pickup: { label: "Pick up at our showroom", note: "Free – 18 Oba Daudu St, Iyana Iba, Ojo, Lagos. We'll call when your order is ready." },
};

/**
 * Shipping rules (set by Newcastle):
 *  • Pickup – always free.
 *  • Delivery anywhere in Nigeria, subtotal ≥ ₦1M – free.
 *  • Any other delivery – not charged online; Newcastle sends a WhatsApp quote within 2 business hours (DELIVERY_QUOTE_PROMISE).
 */
export function shippingQuote(subtotal: number, method: DeliveryMethod = "standard") {
  if (method === "pickup") return { fee: 0, free: true, arrangeLater: false };
  const free = subtotal >= FREE_SHIPPING_THRESHOLD;
  return { fee: 0, free, arrangeLater: !free };
}

export const shippingLabel = (q: ReturnType<typeof shippingQuote>, method: DeliveryMethod) =>
  method === "pickup" ? "Free pickup" : q.free ? "FREE" : "To be arranged";

/**
 * International phone numbers → E.164 ("+<country code><number>").
 *  • "+44 7700 900123", "0044 7700 900123", "+1 (202) 555-0123" – any country, 8–15 digits
 *  • Nigerian local format is still accepted: "0803 123 4567" → "+2348031234567", "234803…" → "+234803…"
 * Returns null if it doesn't look like a real phone number.
 */
export function normalizePhone(input: string): string | null {
  let d = input.trim().replace(/[\s().\-/]/g, "");
  if (d.startsWith("00")) d = "+" + d.slice(2);
  if (/^0[789][01]\d{8}$/.test(d)) return "+234" + d.slice(1); // Nigerian mobile, local format
  if (/^0[1-9]\d{7,9}$/.test(d)) return "+234" + d.slice(1); // Nigerian landline, local format
  if (/^234\d{8,10}$/.test(d)) d = "+" + d; // 234… without "+"
  if (!/^\+[1-9]\d{7,14}$/.test(d)) return null; // E.164: 8–15 digits
  if (d.startsWith("+234") && !/^\+234[1-9]\d{7,9}$/.test(d)) return null; // sanity-check Nigerian numbers
  return d;
}
/** @deprecated use normalizePhone – kept for compatibility */
export const normalizeNgPhone = normalizePhone;
/** Browser-side pattern (loose); the server does the precise check above. */
export const PHONE_PATTERN = "^\\+?[0-9\\s\\(\\)\\.\\-]{7,22}$"; // escaped for the "v" regex flag browsers use for pattern=""
export const NG_PHONE_PATTERN = PHONE_PATTERN;
export const PHONE_HINT = "Include your country code if outside Nigeria, e.g. +44 7700 900123";
