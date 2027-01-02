import type { SkinSpec } from "../skins";

/** Banana: sunny yellow with a few ripe spots, a cut slice in the corner. */
export const banana: SkinSpec = {
  id: "banana",
  group: "fruit",
  build: "art",
  colors: {
    bg1: "#ffe36e",
    bg2: "#f7c531",
    ink: "#3f2c0b",
    inkMuted: "#5c4417",
    accent: "#8a5a12",
    track: "#3f2c0b24",
    spot: "#8a5a1a59",
    flesh: "#fff6d6",
    core: "#d9b77a",
    peel: "#e3a81b",
    halo: "#ffffff40",
    chip: "#ffffff59",
    chipEdge: "#3f2c0b40",
  },
  colorways: [
    { id: "ripe", swatch: "#ffd84a", colors: {} },
    {
      id: "green",
      swatch: "#b5d84a",
      colors: { bg1: "#d4e77a", bg2: "#a8c93f", accent: "#3f6b12", peel: "#7da22a", spot: "#4f6b1a40" },
    },
    {
      id: "split",
      swatch: "#fff1c9",
      colors: { bg1: "#fff4d6", bg2: "#f6d48a", accent: "#c2410c", peel: "#f2b632", spot: "#c2410c33" },
    },
  ],
};
