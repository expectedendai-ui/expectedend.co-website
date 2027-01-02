import type { SkinSpec } from "../skins";

/** Y2K: a pastel chrome gradient under a white grid, a glossy highlight, sparkles and outlined italic numbers. */
export const y2k: SkinSpec = {
  id: "y2k",
  group: "design",
  build: "font",
  colors: {
    bg1: "#ff9ad5",
    bg2: "#c9a8ff",
    bg3: "#7fd8ff",
    ink: "#4b1b7a",
    inkMuted: "#4b1b7a",
    accent: "#ff2e93",
    track: "#ffffff80",
    numInk: "#ff2e93",
    numShadow: "#37e2ff",
    outline: "#ffffff",
    grid: "#ffffff59",
    gloss: "#ffffffb3",
    glow: "#ffffffb3",
    sparkle: "#ffffff",
    chipTop: "#ffffff",
    chipBottom: "#ffe0f3",
    chipBorder: "#ffffff",
  },
  colorways: [
    { id: "bubblegum", swatch: "#ff9ad5", colors: {} },
    {
      id: "aqua",
      swatch: "#7fb8ff",
      colors: {
        bg1: "#7ff0e0",
        bg2: "#7fb8ff",
        bg3: "#b79cff",
        ink: "#1d2a80",
        inkMuted: "#1d2a80",
        accent: "#2b5bff",
        numInk: "#2b5bff",
        numShadow: "#ff7bd5",
      },
    },
    {
      id: "lime",
      swatch: "#d6ff6b",
      colors: {
        bg1: "#d6ff6b",
        bg2: "#7ff0c0",
        bg3: "#7fd8ff",
        ink: "#1d2a66",
        inkMuted: "#1d2a66",
        accent: "#ff3d9a",
        numInk: "#ff3d9a",
        numShadow: "#2b5bff",
      },
    },
  ],
};
