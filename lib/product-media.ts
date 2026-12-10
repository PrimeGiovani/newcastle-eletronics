/**
 * Real product photos and the feature lists printed on Newcastle's product flyers.
 * Photos were cut out of the flyers in "NC Images/Product Images" and live in public/products/photos.
 * Keyed by SKU. Products not listed here keep their illustration (public/products/*.svg).
 */
export type ProductMedia = {
  /** Square product photos, first one is the main image (none = keep the illustration) */
  images?: string[];
  /** 1200×630 image for link previews (WhatsApp, Facebook, X) */
  og?: string;
  /** Replaces the generated description when set */
  description?: string;
  /** Replaces the generated highlights when set */
  highlights?: string[];
  /** Merged over the generated specs */
  specs?: Record<string, string>;
};

const photo = (file: string) => `/products/photos/${file}.webp`;
const og = (file: string) => `/products/photos/og/${file}.jpg`;
const m = (file: string, extra: Omit<ProductMedia, "images" | "og"> = {}, more: string[] = []): ProductMedia => ({
  images: [photo(file), ...more.map(photo)],
  og: og(file),
  ...extra,
});

/* ── Air conditioners (flyer features) ── */
const SPLIT = [
  "DC inverter compressor for lower power use",
  "Wide voltage range: works from 150V to 285V",
  "Quick cooling and low noise",
  "Copper pipes",
  "Automatic restart after a power cut",
  "Eco-friendly R410a refrigerant",
];
const STANDING = [
  "DC inverter compressor for lower power use",
  "Strong, quick cooling with low noise",
  "100% pure-copper condenser with golden fin",
  "Sleep mode and automatic restart after a power cut",
  "R32 refrigerant",
];

/* ── Gas hobs ── */
const HOB_4_GLASS = [
  "4-burner built-in gas hob",
  "Black tempered glass panel",
  "Heavy-duty cast iron pan supports",
  "Chinese Sabaf burners",
  "Burner power: 3.3 + 1.75 + 1.75 + 1.0 kW",
  "1.5V battery automatic ignition",
  "Black metal knobs",
];
const HOB_7506 = [
  "3-burner built-in gas hob",
  "8mm black tempered glass",
  "Automatic gas cut-off safety device",
  "Flip-top burners that are easy to clean",
  "5.2kW high-power, 10-cavity main burner",
];

export const productMedia: Record<string, ProductMedia> = {
  // Air conditioners
  "NC-09SCSINV-L": m("nc-09scsinv-l", { highlights: ["1HP cooling capacity", ...SPLIT] }),
  "NC-12SCSINV-L-Y": m("nc-12scsinv-l-y", { highlights: ["1.5HP cooling capacity", ...SPLIT] }),
  "NC-12SCSINV-BL": m("nc-12scsinv-bl", { highlights: ["1.5HP cooling capacity", ...SPLIT, "Black finish"] }),
  "NC-18SCSINV-Y": m("nc-18scsinv-y", { highlights: ["2HP cooling capacity", ...SPLIT] }),
  "NC-18CFINV-ST": m("nc-18cfinv-st", { highlights: ["2-ton floor-standing unit", ...STANDING] }),
  "NC-18CFIN-TB": m("nc-18cfin-tb", { highlights: ["2-ton round floor-standing unit", ...STANDING, "Black finish"] }),
  "NC-18CFIN-GT": m("nc-18cfin-gt", { highlights: ["2-ton round floor-standing unit", ...STANDING, "Rose gold finish"] }),
  // Photo only: the flyer in the folder is for an inverter model (NC18SCFINV/Q), so its features aren't used here
  "NC-24CF": m("nc-24cf"),

  // Range hoods (photo only: the folder has plain product shots, no flyers).
  // E010, E011 and 9-010 share one photo (the three files in the folder are identical).
  "NC-E010": m("nc-e010"),
  "NC-E011": m("nc-e011"),
  "NC-9-010": m("nc-9-010"),
  "NC-E015": m("nc-e015"),
  "NC-E016": m("nc-e016"),
  "NC-E017-T": m("nc-e017-t"),
  "NC-E018-P": m("nc-e018-p"),

  // Gas hobs
  "NC-7506-NEW": m("nc-7506-new", {
    highlights: [...HOB_7506, "One hob with two flame strengths (5.2kW and 1.5kW)"],
    specs: { Glass: "8mm black tempered glass", "Safety device": "Automatic gas cut-off", "Main burner": "5.2kW, 10-cavity" },
  }),
  "NC-7506-PREV": m("nc-7506-prev", {
    highlights: [...HOB_7506, "One hob with two flame strengths"],
    specs: { Glass: "8mm black tempered glass", "Safety device": "Automatic gas cut-off", "Main burner": "5.2kW, 10-cavity" },
  }),
  "NC-760G": m("nc-760g", {
    highlights: [
      "3-burner built-in gas hob",
      "Black tempered glass",
      "Enamel pan supports",
      "Easy to use and heats up fast",
      "1.5V DC battery ignition",
      "Classic, energy-saving design for stir-frying",
    ],
    specs: { "Pan supports": "Enamel", Ignition: "1.5V DC battery" },
  }),
  "NC-591G": m("nc-591g", {
    highlights: HOB_4_GLASS.map((h) => (h.startsWith("1.5V") ? "Automatic battery ignition" : h)),
    specs: { Power: "3.3 + 1.75 + 1.75 + 1.0 kW", "Pan supports": "Heavy-duty cast iron", Burners: "Chinese Sabaf" },
  }),
  "NC-590G-NEW": m("nc-590g", {
    highlights: HOB_4_GLASS,
    specs: { Power: "3.3 + 1.75 + 1.75 + 1.0 kW", "Pan supports": "Heavy-duty cast iron", Ignition: "1.5V battery, automatic" },
  }),
  "NC-590G-PREV": m("nc-590g", {
    highlights: HOB_4_GLASS,
    specs: { Power: "3.3 + 1.75 + 1.75 + 1.0 kW", "Pan supports": "Heavy-duty cast iron", Ignition: "1.5V battery, automatic" },
  }),
  "NC-590B": m("nc-590b", {
    highlights: [
      "4-burner built-in gas hob",
      "Black shine painted panel",
      "Heavy-duty cast iron pan supports",
      "Chinese Sabaf burners",
      "Burner power: 3.3 + 1.75 + 1.75 + 1.0 kW",
      "1.5V battery automatic ignition",
      "Black metal knobs",
    ],
    specs: { Power: "3.3 + 1.75 + 1.75 + 1.0 kW", "Pan supports": "Heavy-duty cast iron", Ignition: "1.5V battery, automatic" },
  }),
  "NC-592GE": m("nc-592ge", {
    highlights: [
      "3 gas burners plus 1 infrared hot plate",
      "Black tempered glass",
      "Cast iron pan supports",
      "Cook with gas or electricity on one hob",
      "Gas burners: 3.3 + 1.75 + 1.0 kW; infrared cooker: 1.2kW",
      "220V AC automatic ignition with BS plug",
    ],
    specs: { "Gas burners": "3.3 + 1.75 + 1.0 kW", "Hot plate": "1.2kW infrared", Ignition: "220V AC automatic, BS plug" },
  }),
  "NC-963SB": m("nc-963sb", {
    highlights: [
      "5-burner built-in gas hob",
      "Black stainless steel panel",
      "Heat-resistant aluminium strip",
      "Heavy-duty cast iron pan supports",
      "Chinese Sabaf burners",
      "Burner power: 3.3 + 2.75 + 1.75 + 1.75 + 1.0 kW",
      "Automatic battery ignition",
      "Black metal knobs",
    ],
    specs: { Power: "3.3 + 2.75 + 1.75 + 1.75 + 1.0 kW", "Pan supports": "Heavy-duty cast iron" },
  }),
  "NC-9001G": m("nc-9001g", {
    highlights: [
      "4 gas burners plus 1 electric hot plate",
      "8mm black tempered glass",
      "Automatic gas cut-off safety device",
      "Flip-top burners that are easy to clean",
      "5.2kW high-power, 10-cavity main burner",
      "Electric hot plate with touch control, timer and child lock",
    ],
    specs: { Glass: "8mm black tempered glass", "Safety device": "Automatic gas cut-off", "Hot plate": "Touch control, timer, child lock" },
  }),
  "NC-863": m("nc-863", {
    highlights: [
      "4 gas burners plus 1 ceramic hot plate",
      "Thick black tempered glass panel",
      "Cook with gas or electricity on one hob",
      "Heavy-duty cast iron pan supports",
      "Chinese Sabaf burners",
      "Gas burners: 2.75 + 1.75 + 1.75 + 1.0 kW; ceramic cooker: 1.2kW",
      "Automatic ignition with BS plug",
      "Black metal knobs",
    ],
    specs: { "Gas burners": "2.75 + 1.75 + 1.75 + 1.0 kW", "Hot plate": "1.2kW ceramic", Ignition: "Automatic, BS plug" },
  }),

  // Ovens and microwaves
  "NC-B060GE": m(
    "nc-b060ge",
    {
      highlights: [
        "75L built-in oven",
        "Automatic cooking programmes for bread, cakes and meat",
        "Simple one-knob menu setting",
        "Wireless temperature probe",
      ],
      specs: { Capacity: "75L" },
    },
    ["nc-b060ge-2"],
  ),
  "NC-6017": m("nc-6017", {
    highlights: [
      "70L built-in electric oven",
      "Automatic cooking programmes for bread, cakes and meat",
      "Simple one-knob menu setting",
      "Wireless temperature probe",
    ],
    specs: { Capacity: "70L" },
  }),
  "NC-6020": m("nc-6020", {
    highlights: [
      "70L built-in electric oven",
      "Touch control system",
      "Top and bottom heating in different combinations",
      "Rotisserie for chicken, kebabs and small to medium roasts",
      "Rear convection fan for even baking",
    ],
    specs: { Capacity: "70L", Controls: "Touch" },
  }),
  "NC-2020": m("nc-2020", {
    highlights: [
      "21L mechanical solo built-in microwave",
      "Fits in a cabinet with its outer frame",
      "35-minute manual timer",
      "Chrome mechanical control knobs",
      "Defrost and reheat functions",
    ],
    specs: { Capacity: "21L", Timer: "35 minutes, manual" },
  }),
  "NC-20MX89": m("nc-20mx89", {
    highlights: [
      "700W countertop microwave",
      "6 microwave power levels",
      "30-minute mechanical timer",
      "245mm glass turntable",
      "Defrost setting and cooking-end signal",
      "Black housing, grey cavity, glass door with chrome knobs",
      "BS plug",
    ],
    specs: { Power: "700W, 230V ~ 50Hz", Timer: "30 minutes, mechanical", Turntable: "245mm glass", "Power levels": "6" },
  }),

  // Small appliances
  "NC-1589": m("nc-1589", {
    highlights: ["Two-in-one with 2 cups", "Fast start", "Strong power", "6 blades", "Easy to clean"],
  }),
  // Features only: the flyer has text printed across the fryer, so it keeps its illustration until a clean photo arrives
  "NC-G31": {
    highlights: ["Extra-large 8.5L capacity", "2400W", "LCD touch control", "Fry with little or no oil for crispy food with less fat"],
    specs: { Capacity: "8.5L", Power: "2400W", Controls: "LCD touch" },
  },

  // Sound
  "NC-2036": m("nc-2036", {
    highlights: [
      "Soundbar with subwoofer",
      "Bluetooth, USB, FM radio",
      "HDMI (ARC) and optical inputs",
      "Remote control",
      "Wired soundbar",
      "Full black",
    ],
    specs: { Inputs: "Bluetooth, USB, HDMI (ARC), optical", Voltage: "220–240V ~ 50Hz", Colour: "Full black" },
  }),
  "NC-2038": m("nc-2038", {
    highlights: [
      "Wireless soundbar with subwoofer",
      "65W RMS",
      "Bluetooth, USB, FM radio",
      "HDMI (ARC) and optical inputs",
      "Remote control",
      "Full black",
    ],
    specs: { Output: "65W RMS", Inputs: "Bluetooth, USB, HDMI (ARC), optical", Voltage: "220–240V ~ 50Hz" },
  }),
  "NC-2041": m("nc-2041", {
    highlights: [
      "Wireless soundbar with subwoofer",
      "350W",
      "Bluetooth, USB, FM radio",
      "HDMI (ARC) and optical inputs",
      "Remote control",
      "Black and grey",
    ],
    specs: { Output: "350W", Inputs: "Bluetooth, USB, HDMI (ARC), optical", Voltage: "220–240V ~ 50Hz" },
  }),
  "NC-2042": m("nc-2042", {
    highlights: [
      "Wireless soundbar system with subwoofer",
      "350W output",
      "Bluetooth, USB, FM radio",
      "HDMI (ARC), AUX and optical inputs",
      "LED lights",
      "Remote control",
    ],
    specs: { Output: "350W", Inputs: "Bluetooth, USB, HDMI (ARC), AUX, optical", Voltage: "AC 220–240V ~ 50/60Hz" },
  }),
  "NC-2051": m("nc-2051", {
    highlights: [
      "Wireless soundbar system with subwoofer and 2 satellite speakers",
      "650W output",
      "Bluetooth, USB, FM radio",
      "HDMI (ARC) and optical inputs",
      "Remote control",
    ],
    specs: { Output: "650W", Inputs: "Bluetooth, USB, HDMI (ARC), optical", Voltage: "220–240V ~ 50Hz" },
  }),
  "NC-2053": m("nc-2053", {
    highlights: [
      "Soundbar system with subwoofer and RGB lights",
      "500W output",
      "Bluetooth, USB, FM radio",
      "HDMI (ARC) and optical inputs",
      "Remote control",
      "Wired soundbar",
    ],
    specs: { Output: "500W", Inputs: "Bluetooth, USB, HDMI (ARC), optical", Voltage: "220–240V ~ 50Hz" },
  }),
  "NC-2057": m("nc-2057", {
    highlights: [
      "Soundbar system with subwoofer",
      "500W output",
      "Bluetooth, USB, FM radio",
      "HDMI (ARC) and optical inputs",
      "Remote control",
      "Wired soundbar",
    ],
    specs: { Output: "500W", Inputs: "Bluetooth, USB, HDMI (ARC), optical", Voltage: "220–240V ~ 50Hz" },
  }),
  "NC-112": m("nc-112"),
  "NC-1515": m("nc-1515", {
    highlights: [
      "Pair of tower multimedia speakers with wireless microphone",
      "75W output (PMPO 50000W)",
      "Bluetooth, USB, card reader, FM radio",
      "Select MP3 tracks with number keys",
      "LED lights",
      "Full-function remote control",
    ],
    specs: { Output: "75W", Inputs: "Bluetooth, USB, SD card", Voltage: "AC 220–240V 50Hz" },
  }),
  "NC-1818": m("nc-1818", {
    highlights: [
      "Pair of tower multimedia speakers with wireless microphone",
      "180W output (PMPO 90000W)",
      "Bluetooth, USB, card reader, FM radio",
      "Select MP3 tracks with number keys",
      "LED lights",
      "Full-function remote control",
    ],
    specs: { Output: "180W", Inputs: "Bluetooth, USB, SD card", Voltage: "AC 220–240V 50Hz" },
  }),
};
