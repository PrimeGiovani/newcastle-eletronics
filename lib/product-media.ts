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

/* ── Gas hobs (from the product description files) ── */
const HOB_4_GLASS = [
  "4-burner built-in gas hob",
  "Black tempered glass panel",
  "Heavy-duty cast iron pan supports",
  "Chinese Sabaf burners",
  "Burner power: 3.3 + 1.75 + 1.75 + 1.0 kW",
  "1.5V battery automatic ignition",
  "Black metal knobs",
];
const HOB_4_SPECS = {
  Power: "3.3 + 1.75 + 1.75 + 1.0 kW",
  "Pan supports": "Heavy-duty cast iron",
  Ignition: "1.5V battery, automatic",
  "Product size": "600 × 510mm",
};
const HOB_7506 = [
  "3-burner flip-top built-in gas hob",
  "8mm thick black tempered glass",
  "Automatic gas cut-off safety device",
  "One hob with two flame strengths",
  "Flip-top burners that are easy to clean",
  "5.2kW high power with 10-cavity strong flame",
  "Automatic battery ignition",
  "Black metal knobs with flame concentrator rings",
];
const HOB_7506_SPECS = {
  Glass: "8mm black tempered glass",
  "Safety device": "Automatic gas cut-off",
  "Main burner": "5.2kW, 10-cavity",
  Ignition: "Automatic (battery)",
  "Product size": "750 × 430mm",
};
const HOB_5_FLIP = [
  "4 gas burners plus 1 electric hot plate",
  "8mm thick black tempered glass",
  "Automatic gas cut-off safety device",
  "Flip-top burners that are easy to clean",
  "5.2kW high power with 10-cavity strong flame",
  "Electric hot plate with touch control, timer and child lock",
  "220V AC ignition with BS plug",
  "Black metal knobs with flame concentrator rings",
];
const HOB_5_FLIP_SPECS = {
  Glass: "8mm black tempered glass",
  "Safety device": "Automatic gas cut-off",
  "Hot plate": "Touch control, timer, child lock",
  Ignition: "220V AC, BS plug",
};

/* ── 70L built-in ovens (NC 6017, NC 6020) ── */
const OVEN_70L = [
  "Thermostat, oven lamp and cooling fan",
  "Top element 1800W inner / 1000W outer, bottom element 900W",
  "Double glass door with removable inner glass",
  "Stainless steel handle",
  "Comes with one grid and one tray",
];
const OVEN_70L_SPECS = { Capacity: "70L", Size: "60 × 60cm", Voltage: "220–240V, 50/60Hz, BS plug", "Product size": "595 × 547 × 595mm" };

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

  // Gas hobs: photos and descriptions from "01 Newcastle - Velmont 2026" (product description.docx in each folder)
  "NCT-17": m("nct-17", {
    highlights: [
      "2-burner table gas hob",
      "Black tempered glass panel",
      "90mm burner heads with gold-coloured steel caps",
      "Black 5-pronged pan supports",
      "Stainless steel drip tray",
      "Automatic ignition",
      "Easy to use, heats up fast and saves energy",
    ],
    specs: {
      Base: "690mm grey-painted frame",
      Burners: "90mm heads, gold-coloured steel caps",
      Ignition: "Automatic",
      "Product size": "700 × 350mm",
    },
  }),
  "NC-7506-NEW": m("nc-7506-new-v2", { highlights: HOB_7506, specs: HOB_7506_SPECS }),
  "NC-7506-PREV": m("nc-7506-prev-v2", { highlights: HOB_7506, specs: HOB_7506_SPECS }),
  "NC-760G": m("nc-760g-v2", {
    highlights: [
      "3-burner built-in gas hob",
      "Black tempered glass panel",
      "Enamel pan supports",
      "Burner power: 2 × 3.3kW and 1 × 1.75kW",
      "1.5V battery automatic ignition",
      "Black metal knobs",
      "Easy to use, heats up fast and saves energy",
    ],
    specs: { Power: "3.3 + 3.3 + 1.75 kW", "Pan supports": "Enamel", Ignition: "1.5V battery, automatic", "Product size": "760 × 450mm" },
  }),
  "NC-591G": m("nc-591g-v2", { highlights: HOB_4_GLASS, specs: HOB_4_SPECS }, ["nc-591g-2"]),
  "NC-590G-NEW": m("nc-590g-new", { highlights: HOB_4_GLASS, specs: HOB_4_SPECS }, ["nc-590g-new-2"]),
  // No new photo or description for the previous edition: keeps its flyer photo
  "NC-590G-PREV": m("nc-590g", { highlights: HOB_4_GLASS, specs: HOB_4_SPECS }),
  "NC-590B": m("nc-590b-v2", {
    highlights: HOB_4_GLASS.map((h) => (h === "Black tempered glass panel" ? "Black shine painted panel" : h)),
    specs: HOB_4_SPECS,
  }),
  "NC-592GE": m("nc-592ge-v2", {
    highlights: [
      "3 gas burners plus 1 electric hot plate",
      "Black tempered glass panel",
      "Heavy-duty cast iron pan supports",
      "Chinese Sabaf burners",
      "Gas burners: 3.3 + 1.75 + 1.0 kW; ceramic hot plate: 1.2kW",
      "220V AC automatic ignition with BS plug",
      "Black metal knobs",
    ],
    specs: {
      "Factory model": "NC692GE",
      "Gas burners": "3.3 + 1.75 + 1.0 kW",
      "Hot plate": "1.2kW ceramic",
      Ignition: "220V AC automatic, BS plug",
      "Product size": "600 × 510mm",
    },
  }),
  "NC-963SB": m("nc-963sb-v2", {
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
    specs: { Power: "3.3 + 2.75 + 1.75 + 1.75 + 1.0 kW", "Pan supports": "Heavy-duty cast iron", "Product size": "870 × 510mm" },
  }),
  "NC-9001G": m(
    "nc-9001g-v2",
    { highlights: ["Big 900 × 600mm size", ...HOB_5_FLIP], specs: { ...HOB_5_FLIP_SPECS, "Product size": "900 × 600mm" } },
    ["nc-9001g-2"],
  ),
  "NC-9012G": m("nc-9012g", { highlights: HOB_5_FLIP, specs: { ...HOB_5_FLIP_SPECS, "Product size": "900 × 510mm" } }, ["nc-9012g-2"]),
  "NC-863": m("nc-863-w", {
    highlights: [
      "4 gas burners plus 1 electric hot plate",
      "Black tempered glass panel",
      "Heavy-duty cast iron pan supports",
      "Chinese Sabaf burners",
      "Gas burners: 2.75 + 1.75 + 1.75 + 1.0 kW; ceramic hot plate: 1.2kW",
      "220V AC automatic ignition with BS plug",
      "Black metal knobs",
    ],
    specs: {
      "Factory model": "NRC863",
      "Gas burners": "2.75 + 1.75 + 1.75 + 1.0 kW",
      "Hot plate": "1.2kW ceramic",
      Ignition: "220V AC automatic, BS plug",
      "Product size": "860 × 510mm",
    },
  }),

  // Gas hobs from the manufacturer's catalogue (Dec 2026), matched by the Lagos team: white background, Newcastle logo
  // bottom-left; size and heat load from the catalogue spec sheets ("D" files)
  "NC-202G": m("nc-202g-w", {
    specs: { Power: "4.5 kW per burner (LPG), 5.0 kW (natural gas)", "Product size": "750 × 430mm", "Cut-out size": "630 × 330mm" },
  }),
  "NC-406G": m("nc-406g-w", {
    specs: { Power: "3.8 + 2.8 + 1.8 + 1.8 kW", "Product size": "600 × 520mm", "Cut-out size": "560 × 480mm" },
  }),
  "NC-5001-NEW": m("nc-5001-new-w", {
    specs: {
      "Gas burners": "4 × 4.5 kW",
      "Hot plate": "1.2kW electric",
      "Pan supports": "Large (bigger than NC 5001G)",
      "Product size": "880 × 520mm",
      "Cut-out size": "830 × 470mm",
    },
  }),
  // Same design and burners as NC 5001 (New Edition), with smaller pan supports – shares its photo
  "NC-5001G-PREV": m("nc-5001-new-w", {
    specs: {
      "Gas burners": "4 × 4.5 kW",
      "Hot plate": "1.2kW electric",
      "Pan supports": "Standard (smaller than NC 5001)",
      "Product size": "880 × 520mm",
      "Cut-out size": "830 × 470mm",
    },
  }),
  "NC-5002GS": m("nc-5002gs-w", {
    specs: { Power: "3.8 + 2.8 + 2.8 + 1.8 + 1.8 kW", "Product size": "880 × 520mm", "Cut-out size": "830 × 470mm" },
  }),
  "NC-7606GE": m("nc-7606ge-w", {
    specs: { "Gas burners": "4.5 + 4.5 kW", "Hot plate": "1.2kW electric", "Product size": "780 × 510mm", "Cut-out size": "730 × 470mm" },
  }),
  "NC-805G": m("nc-805g-w", {
    specs: { Power: "3.3 + 3.0 + 1.75 + 1.75 + 1.0 kW", "Product size": "880 × 520mm", "Cut-out size": "830 × 470mm" },
  }),
  "NC-860": m("nc-860-w", {
    specs: { Power: "3.3 + 3.0 + 1.75 + 1.75 + 1.0 kW", "Product size": "860 × 510mm", "Cut-out size": "830 × 470mm" },
  }),
  "NC-905G": m(
    "nc-905g-w",
    { specs: { Power: "3.3 + 3.0 + 1.75 + 1.75 + 1.0 kW", "Product size": "880 × 520mm", "Cut-out size": "830 × 470mm" } },
    ["nc-905g-2-w"],
  ),
  "NC-9001GE": m("nc-9001ge-w", {
    specs: { "Gas burners": "4 × 3.8 kW", "Hot plate": "1.2kW electric", "Product size": "880 × 520mm", "Cut-out size": "830 × 470mm" },
  }),
  "NC-9001GED": m("nc-9001ge-w", {
    specs: { "Gas burners": "4 × 3.8 kW", "Hot plate": "1.2kW electric", "Product size": "880 × 520mm", "Cut-out size": "830 × 470mm" },
  }),

  // Range hoods with descriptions
  "NC-E19SCMP2": m(
    "nc-e19scmp2",
    {
      highlights: [
        "T-shape range hood",
        "Heat auto-clean technology",
        "Front black glass panel",
        "Colour touch screen and hand-sensor switch",
        "Energy-saving LED lights",
        "3 black 2-layer baffle filters",
        "Multi-dimensional extraction system",
        "Matt black vent and oil collector",
        "Copper motor, noise under 59dB",
        "Suction power 1000m³/h, BS plug",
      ],
      specs: {
        Suction: "1000 m³/h",
        Noise: "Under 59 dB",
        Filters: "3 × 2-layer baffle (black)",
        Controls: "Colour touch screen + hand sensor",
        "Product size": "900 × 460 × 510mm",
      },
    },
    ["nc-e19scmp2-2"],
  ),
  // Coming soon; second photo is its remote control (comes with the hood)
  "NC-PT4SX": m(
    "nc-pt4sx",
    {
      highlights: [
        "90cm slim range hood",
        "0.5mm black powder-coated steel body with glass baffle",
        "3-speed touch control with hand sensor and remote control",
        "Double 100W copper motors",
        "3-layer aluminium filters plus activated carbon",
        "2 × 1.5W LED lights",
        "Airflow 1000m³/h",
        "Includes 1.5m × 120mm aluminium foil exhaust duct",
      ],
      specs: {
        Airflow: "1000 m³/h",
        Motor: "2 × 100W copper",
        Controls: "3-speed touch, hand sensor, remote control",
        Filters: "3-layer aluminium + activated carbon",
        Lighting: "2 × 1.5W LED",
        Voltage: "230V ~ 50Hz",
        "Product size": "895 × 130 × 495mm",
      },
    },
    ["nc-pt4sx-2"],
  ),

  // Ovens and microwaves
  "NC-B060GE": m(
    "nc-b060ge-v2",
    {
      highlights: [
        "75L built-in oven",
        "Automatic cooking programmes for bread, cakes and meat",
        "Simple one-knob menu setting",
        "Wireless temperature probe",
      ],
      specs: { "Factory model": "NRC75BE", Capacity: "75L", "Product size": "600 × 595mm" },
    },
    ["nc-b060ge-2-v2"],
  ),
  "NC-6017": m("nc-6017-v2", {
    highlights: [
      "70L, 60 × 60cm built-in electric oven",
      "Black tempered glass panel",
      "Mechanical controls with 2-hour timer",
      ...OVEN_70L,
    ],
    specs: { ...OVEN_70L_SPECS, Controls: "Mechanical, 2-hour timer, 3 metal knobs" },
  }),
  "NC-6020": m("nc-6020-v2", {
    highlights: [
      "70L, 60 × 60cm built-in electric oven",
      "Full touch control with 8 functions",
      "Convection fan and rotisserie",
      "Black tempered glass panel",
      ...OVEN_70L,
    ],
    specs: { ...OVEN_70L_SPECS, Controls: "Full touch, 8 functions" },
  }),
  "NC-2020": m("nc-2020-v2", {
    highlights: [
      "21L mechanical built-in microwave",
      "750W microwave output",
      "35-minute mechanical timer",
      "6 microwave power levels",
      "285mm glass turntable",
      "Cooking-end signal and defrost setting",
      "Black panel and frame, grey coated cavity",
      "Push button and white knobs, BS plug",
    ],
    specs: {
      "Factory model": "NCM2020",
      Capacity: "21L",
      Output: "750W",
      Voltage: "230V / 50Hz",
      Timer: "35 minutes, mechanical",
      Turntable: "285mm glass",
      "Product size": "595 × 337 × 385mm",
    },
  }),
  "NC-20MX89": m("nc-20mx89-v2", {
    highlights: [
      "20-litre microwave oven",
      "30-minute mechanical timer",
      "6 microwave power levels",
      "700W output (1150W input), 230V ~ 50Hz",
      "245mm glass turntable",
      "Cooking-end signal and defrost setting",
      "Black housing, grey cavity, glass door with chrome knob",
      "BS plug",
    ],
    specs: {
      Capacity: "20 litres",
      Power: "700W output, 1150W input, 230V ~ 50Hz",
      Timer: "30 minutes, mechanical",
      Turntable: "245mm glass",
      "Power levels": "6",
      "Product size": "440 × 280 × 260mm",
    },
  }),

  // Small appliances
  "NC-1589": m("nc-1589-v2", { highlights: ["Two-in-one with 2 cups", "Fast start", "Strong power", "6 blades", "Easy to clean"] }, [
    "nc-1589-2",
  ]),
  "NC-G31": m("nc-g31", {
    highlights: [
      "Extra-large 8.5L capacity",
      "2400W",
      "360° rapid air technology",
      "Adjustable time and temperature",
      "LCD touch control",
      "Fry with little or no oil for crispy food with less fat",
    ],
    specs: { Capacity: "8.5L", Power: "2400W", Controls: "LCD touch", "Product size": "310 × 240 × 250mm" },
  }),
  // Photo only: no description in the folder
  "NC-68CK": m("nc-68ck"),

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
