import type { SkinSpec } from "../skins";

/** Cycling: a bike and a water bottle sticker. */
export const cycle: SkinSpec = {
  id: "cycle",
  group: "sport",
  build: "art",
  colors: {
    outline: "#ffffff",
    shade: "#00000033",
    bg1: "#2ec4b6",
    bg2: "#138a8a",
    fill: "#0b3c49",
    small: "#ffd23f",
    smallDetail: "#0b3c49",
    ink: "#ffffff",
    inkMuted: "#e3fffb",
    accent: "#ffd23f",
    track: "#ffffff3d",
    chip: "#ffffff2e",
    chipEdge: "#ffffff40",
    dot: "#ffffff26",
  },
  colorways: [
    { id: "teal", swatch: "#20a7a0", colors: {} },
    {
      id: "sunset",
      swatch: "#e6627c",
      colors: { bg1: "#ff7e5f", bg2: "#c94b7c", accent: "#ffe66d", fill: "#2a1035", small: "#ffe66d", smallDetail: "#2a1035" },
    },
    {
      id: "night",
      swatch: "#1b1f3b",
      colors: {
        bg1: "#1f2446",
        bg2: "#0d0f1f",
        inkMuted: "#c9d2ff",
        accent: "#4cc9f0",
        track: "#ffffff2a",
        fill: "#4cc9f0",
        small: "#f72585",
        smallDetail: "#1b1f3b",
        dot: "#ffffff14",
      },
    },
  ],
};
