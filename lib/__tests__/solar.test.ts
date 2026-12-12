import { test } from "node:test";
import assert from "node:assert/strict";
import { APPLIANCE_PRESETS, nominalVolts, parseKilo, recommendSolarPackages, sizeSolarSystem, type SolarProduct } from "../solar.ts";
import { normalizePhone, PHONE_PATTERN, shippingQuote, FREE_SHIPPING_THRESHOLD } from "../nigeria.ts";

test("sizes a typical home", () => {
  const r = sizeSolarSystem([
    { name: "AC", watts: 800, qty: 1, hours: 6, nightHours: 4 },
    { name: "Fridge", watts: 150, qty: 1, hours: 24, nightHours: 12 },
  ]);
  assert.equal(r.peakW, 950);
  assert.equal(r.inverterKva, 1.5);
});
test("validates Nigerian and international phones", () => {
  assert.equal(normalizePhone("0810 902 4035"), "+2348109024035");
  assert.equal(normalizePhone("+2347068376168"), "+2347068376168");
  assert.equal(normalizePhone("2347068376168"), "+2347068376168");
  assert.equal(normalizePhone("+44 7700 900123"), "+447700900123");
  assert.equal(normalizePhone("0044 7700 900123"), "+447700900123");
  assert.equal(normalizePhone("+1 (202) 555-0123"), "+12025550123");
  assert.equal(normalizePhone("+233 24 123 4567"), "+233241234567");
  assert.equal(normalizePhone("12345"), null);
  assert.equal(normalizePhone("+234 123"), null);
  assert.equal(normalizePhone("hello"), null);
});
test("phone pattern is valid with the v flag browsers use", () => {
  const re = new RegExp(PHONE_PATTERN, "v");
  for (const ok of ["+44 7700 900123", "0803 123 4567", "+1 (202) 555-0123", "+234.803.123.4567"]) assert.ok(re.test(ok), ok);
  assert.ok(!re.test("abc"));
});
test("free delivery is ₦1,000,000+ in Lagos only", () => {
  assert.equal(FREE_SHIPPING_THRESHOLD, 1_000_000);
  assert.equal(shippingQuote(999_999, "standard", "Lagos").arrangeLater, true);
  assert.equal(shippingQuote(1_000_000, "standard", "Lagos").free, true);
  assert.equal(shippingQuote(1_000_000, "standard", "Abuja (FCT)").free, false);
  assert.equal(shippingQuote(1_000_000, "standard", "Ogun").arrangeLater, true);
  assert.equal(shippingQuote(1_000_000).free, false);
  assert.equal(shippingQuote(1_000_000).freeInLagos, true);
});

const SOLAR: SolarProduct[] = [
  { slug: "inv-2-5", name: "Inverter 2.5kW", categorySlug: "inverters", specs: { "Rated power": "2.5kW", "Battery voltage": "12V" } },
  { slug: "inv-4", name: "Inverter 4kW", categorySlug: "inverters", specs: { "Rated power": "4kW", "Battery voltage": "24V" } },
  { slug: "bat-plain", name: "Lithium Battery", categorySlug: "lithium-batteries", specs: {} },
  { slug: "bat-5", name: "Battery 5.12kWh", categorySlug: "lithium-batteries", specs: { Capacity: "5.12kWh", Voltage: "25.6V" } },
  { slug: "pan-580", name: "Panel 580W", categorySlug: "solar-panels", specs: { "Peak power": "580W" } },
  { slug: "pan-620", name: "Panel 620W", categorySlug: "solar-panels", specs: { "Peak power": "620W" } },
  { slug: "aio-4", name: "ESS 4kW+5kWh", categorySlug: "all-in-one-ess", specs: { "Inverter power": "4kW", "Battery capacity": "5kWh" } },
  {
    slug: "aio-6",
    name: "ESS 6.5kW+16kWh",
    categorySlug: "all-in-one-ess",
    specs: { "Inverter power": "6.5kW", "Battery capacity": "16kWh" },
  },
  {
    slug: "pps-1",
    name: "Portable 1000W+2kWh",
    categorySlug: "portable-power-stations",
    specs: { "Output power": "1000W", "Battery capacity": "2kWh" },
  },
  { slug: "light", name: "Street light", categorySlug: "street-lights", specs: { "Rated power": "300W" } },
];

test("parseKilo reads W, kW and kWh", () => {
  assert.equal(parseKilo("4kW"), 4);
  assert.equal(parseKilo("500W"), 0.5);
  assert.equal(parseKilo("5.12kWh"), 5.12);
  assert.equal(parseKilo("1HP"), null);
});

test("recommends separate parts and an all-in-one package for a typical home", () => {
  const r = sizeSolarSystem(APPLIANCE_PRESETS);
  const [sep, aio] = recommendSolarPackages(r, SOLAR);
  assert.equal(sep.id, "separate");
  assert.equal(sep.lines[0].slug, "inv-4"); // smallest inverter that covers the load AND matches the 24V battery
  const bat = sep.lines.find((l) => l.role === "battery")!;
  assert.equal(bat.slug, "bat-5"); // battery without a capacity spec is skipped
  assert.ok(bat.qty * 5.12 >= r.needBatteryKwh);
  const pan = sep.lines.find((l) => l.role === "panel")!;
  assert.equal(pan.slug, "pan-620");
  assert.ok(pan.qty * 620 >= r.needPanelW);
  assert.equal(aio.id, "all-in-one");
  assert.equal(aio.lines[0].slug, "aio-4");
});

test("adds extra batteries when the all-in-one storage is short", () => {
  const r = sizeSolarSystem([{ name: "Fridge", watts: 150, qty: 2, hours: 24, nightHours: 24 }]);
  const aio = recommendSolarPackages(r, SOLAR).find((p) => p.id === "all-in-one")!;
  assert.equal(aio.lines[0].slug, "aio-4");
  assert.ok(aio.lines.some((l) => l.role === "battery"));
});

test("small loads can use a portable power station", () => {
  const r = sizeSolarSystem([{ name: "Bulbs", watts: 10, qty: 5, hours: 6, nightHours: 6 }]);
  const aio = recommendSolarPackages(r, SOLAR).find((p) => p.id === "all-in-one")!;
  assert.equal(aio.lines[0].slug, "pps-1");
  assert.ok(!aio.lines.some((l) => l.role === "battery"));
});

test("very large loads get no package (custom design)", () => {
  const r = sizeSolarSystem([{ name: "Big AC", watts: 3000, qty: 3, hours: 8, nightHours: 4 }]);
  assert.deepEqual(recommendSolarPackages(r, SOLAR), []);
});

test("nominalVolts groups lithium voltages into 12/24/48V classes", () => {
  assert.equal(nominalVolts("25.6V"), 24);
  assert.equal(nominalVolts("51.2V"), 48);
  assert.equal(nominalVolts("12V"), 12);
  assert.equal(nominalVolts(undefined), null);
});
