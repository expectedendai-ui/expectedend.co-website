import type { SkinSpec } from "../skins";

/** Mountains: two ridgelines under a big sky, with the sun (or the moon) in the corner. */
export const envmtn: SkinSpec = {
  id: "envmtn",
  group: "place",
  build: "art",
  colors: {
    // The sky: bg1 at the top, bg2 at the bottom.
    bg1: "#2f86d6",
    bg2: "#9fd0f2",
    ink: "#ffffff",
    inkMuted: "#fffffff2",
    accent: "#ffffff",
    track: "#ffffff4d",
    /** The far ridgeline, paler, behind. */
    ridgeFar: "#7a93b8",
    /** The near ridgeline, darker, in front. */
    ridgeNear: "#2f4a6b",
    /** The sun or moon in the corner, and its halo. */
    orb: "#ffe9a8",
    /** The soft shadow under every piece of text. */
    shade: "#00000073",
    chipFill: "#ffffff38",
    chipBorder: "#ffffffa6",
  },
  colorways: [
    { id: "day", swatch: "#2f86d6", colors: {} },
    {
      id: "sunset",
      swatch: "#c9402f",
      colors: {
        bg1: "#c9402f",
        bg2: "#d66c36",
        ridgeFar: "#8f3d5a",
        ridgeNear: "#4a2440",
        accent: "#fff3b0",
      },
    },
    {
      id: "night",
      swatch: "#0b1a3a",
      colors: { bg1: "#0b1a3a", bg2: "#27477a", ridgeFar: "#1c2f55", ridgeNear: "#0a1226", accent: "#9fd8ff", orb: "#eef3ff" },
    },
  ],
};
