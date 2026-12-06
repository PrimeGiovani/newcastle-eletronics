/** Pure solar sizing logic – shared by the calculator UI and unit tests. */
export type Appliance = { name: string; watts: number; qty: number; hours: number; nightHours?: number };

export const APPLIANCE_PRESETS: Appliance[] = [
  { name: "LED bulb", watts: 10, qty: 10, hours: 8, nightHours: 6 },
  { name: "Ceiling / standing fan", watts: 75, qty: 3, hours: 10, nightHours: 8 },
  { name: 'TV (LED 55")', watts: 120, qty: 1, hours: 6, nightHours: 4 },
  { name: "Refrigerator", watts: 150, qty: 1, hours: 24, nightHours: 12 },
  { name: "1HP inverter AC", watts: 800, qty: 1, hours: 6, nightHours: 4 },
  { name: "1.5HP inverter AC", watts: 1100, qty: 0, hours: 6, nightHours: 4 },
  { name: "Laptop", watts: 65, qty: 2, hours: 8, nightHours: 2 },
  { name: "Wi-Fi router", watts: 15, qty: 1, hours: 24, nightHours: 12 },
  { name: "Washing machine", watts: 500, qty: 0, hours: 1, nightHours: 0 },
  { name: "Microwave", watts: 1000, qty: 0, hours: 0.5, nightHours: 0 },
];

const INVERTER_SIZES = [1.5, 2.5, 3.5, 5, 6, 8, 10, 12, 15, 20];
const BATTERY_MODULE_KWH = 5.12; // 51.2V 100Ah LiFePO4
const PANEL_W = 550;

export type SolarOptions = { sunHours?: number; autonomyNightOnly?: boolean; dod?: number; systemLoss?: number };

export function sizeSolarSystem(items: Appliance[], opts: SolarOptions = {}) {
  const { sunHours = 4.5, dod = 0.9, systemLoss = 0.8 } = opts;
  const active = items.filter((i) => i.qty > 0 && i.watts > 0);
  const peakW = active.reduce((s, i) => s + i.watts * i.qty, 0);
  const dailyWh = active.reduce((s, i) => s + i.watts * i.qty * i.hours, 0);
  const nightWh = active.reduce((s, i) => s + i.watts * i.qty * (i.nightHours ?? i.hours / 2), 0);

  const needKva = (peakW * 1.25) / 1000; // 25% surge headroom
  const inverterKva = INVERTER_SIZES.find((s) => s >= needKva) ?? Math.ceil(needKva);
  const batteryKwh = nightWh / 1000 / dod;
  const batteryModules = Math.max(1, Math.ceil(batteryKwh / BATTERY_MODULE_KWH));
  const panelW = dailyWh / sunHours / systemLoss;
  const panels = Math.max(1, Math.ceil(panelW / PANEL_W));

  return {
    /** Raw needs before rounding to product sizes – used to pick Newcastle products. */
    needKw: +needKva.toFixed(2),
    needBatteryKwh: +batteryKwh.toFixed(2),
    needPanelW: Math.round(panelW),
    peakW: Math.round(peakW),
    dailyKwh: +(dailyWh / 1000).toFixed(2),
    nightKwh: +(nightWh / 1000).toFixed(2),
    inverterKva,
    batteryKwh: +(batteryModules * BATTERY_MODULE_KWH).toFixed(2),
    batteryModules,
    panels,
    arrayKw: +((panels * PANEL_W) / 1000).toFixed(2),
  };
}

export type SolarSizing = ReturnType<typeof sizeSolarSystem>;

/** The product fields the recommender needs (a subset of the catalogue Product). */
export type SolarProduct = { slug: string; name: string; categorySlug: string; specs: Record<string, string> };

export type PackageLine = {
  role: "inverter" | "all-in-one" | "battery" | "panel";
  slug: string;
  name: string;
  qty: number;
  detail: string;
};
export type SolarPackage = { id: "separate" | "all-in-one"; title: string; lines: PackageLine[] };

/** Reads "4kW", "500W", "5.12kWh", "6.5 kW" etc. Returns kW (or kWh) or null. */
export function parseKilo(value: string | undefined): number | null {
  const m = value?.replace(/,/g, "").match(/(\d+(?:\.\d+)?)\s*(k?)w/i);
  if (!m) return null;
  const n = parseFloat(m[1]);
  return m[2] ? n : n / 1000;
}

/** Battery-bank voltage class: 12.8V → 12, 25.6V → 24, 51.2V → 48. Null when unknown. */
export function nominalVolts(value: string | undefined): number | null {
  const m = value?.match(/(\d+(?:\.\d+)?)\s*v/i);
  return m ? Math.round(parseFloat(m[1]) / 12) * 12 || null : null;
}

const spec = (p: SolarProduct, ...keys: string[]) => {
  for (const k of keys) {
    const v = parseKilo(p.specs[k]);
    if (v) return v;
  }
  return null;
};
const fmt = (n: number) => +n.toFixed(2);

/**
 * Turns a sizing result into Newcastle product packages:
 *  - "separate": inverter + lithium batteries + panels
 *  - "all-in-one": all-in-one unit (or portable power station) + panels, with extra batteries if its built-in storage is short.
 * A package is left out when no product is big enough; an empty list means the system needs a custom design.
 */
export function recommendSolarPackages(r: SolarSizing, products: SolarProduct[]): SolarPackage[] {
  const by = (cat: string) => products.filter((p) => p.categorySlug === cat);
  const smallestFit = <T extends { size: number }>(xs: T[], need: number) =>
    xs.filter((x) => x.size >= need).sort((a, b) => a.size - b.size)[0];

  const panel = by("solar-panels")
    .map((p) => ({ p, size: spec(p, "Peak power") ?? 0 }))
    .filter((x) => x.size > 0)
    .sort((a, b) => b.size - a.size)[0];
  const batteries = by("lithium-batteries")
    .map((p) => ({ p, size: spec(p, "Capacity", "Battery capacity") ?? 0, volts: nominalVolts(p.specs["Voltage"]) }))
    .filter((x) => x.size > 0)
    .sort((a, b) => b.size - a.size);
  const inverters = by("inverters").map((p) => ({
    p,
    size: spec(p, "Rated power", "Inverter power", "Output power") ?? 0,
    volts: nominalVolts(p.specs["Battery voltage"]),
  }));
  // Pair the biggest battery with the smallest inverter that covers the load and runs on that battery's voltage.
  let battery = batteries[0];
  let inverter: (typeof inverters)[number] | undefined;
  for (const b of batteries) {
    inverter = smallestFit(
      inverters.filter((i) => !i.volts || !b.volts || i.volts === b.volts),
      r.needKw,
    );
    if (inverter) {
      battery = b;
      break;
    }
  }

  const panelLine = (): PackageLine[] => {
    if (!panel) return [];
    const qty = Math.max(1, Math.ceil(r.needPanelW / 1000 / panel.size));
    return [{ role: "panel", slug: panel.p.slug, name: panel.p.name, qty, detail: `${fmt(qty * panel.size)} kWp of panels` }];
  };
  const batteryLine = (kwh: number): PackageLine[] => {
    if (!battery || kwh <= 0) return [];
    const qty = Math.max(1, Math.ceil(kwh / battery.size));
    return [{ role: "battery", slug: battery.p.slug, name: battery.p.name, qty, detail: `${fmt(qty * battery.size)} kWh of storage` }];
  };

  const packages: SolarPackage[] = [];

  if (inverter && battery && panel)
    packages.push({
      id: "separate",
      title: "Inverter, batteries and panels",
      lines: [
        { role: "inverter", slug: inverter.p.slug, name: inverter.p.name, qty: 1, detail: `${inverter.size} kW inverter` },
        ...batteryLine(r.needBatteryKwh),
        ...panelLine(),
      ],
    });

  // All-in-one units can take extra batteries; portable power stations only fit when their own storage is enough.
  const units = [
    ...by("all-in-one-ess").map((p) => ({ p, expandable: true })),
    ...by("portable-power-stations").map((p) => ({ p, expandable: false })),
  ]
    .map((u) => ({
      ...u,
      size: spec(u.p, "Inverter power", "Output power", "Rated power") ?? 0,
      kwh: spec(u.p, "Battery capacity", "Capacity") ?? 0,
    }))
    .filter((u) => (u.expandable ? !!battery || u.kwh >= r.needBatteryKwh : u.kwh >= r.needBatteryKwh));
  const unit = smallestFit(units, r.needKw);
  if (unit && panel) {
    const shortfall = r.needBatteryKwh - unit.kwh;
    packages.push({
      id: "all-in-one",
      title: shortfall > 0 ? "All-in-one unit, extra batteries and panels" : "All-in-one unit and panels",
      lines: [
        { role: "all-in-one", slug: unit.p.slug, name: unit.p.name, qty: 1, detail: `${unit.size} kW with ${unit.kwh} kWh built in` },
        ...batteryLine(shortfall > 0.05 ? shortfall : 0),
        ...panelLine(),
      ],
    });
  }
  return packages;
}
