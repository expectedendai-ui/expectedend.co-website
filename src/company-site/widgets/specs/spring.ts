import type { SkinSpec } from "../skins";

/** Spring: fresh greens fading to blush, with two little blossoms in the corner. */
export const spring: SkinSpec = {
  id: "spring",
  group: "season",
  build: "easy",
  colors: {
    bg1: "#e9f8dc",
    bg2: "#fde6ef",
    ink: "#2f5d3a",
    inkMuted: "#3f7049",
    accent: "#ff7fa8",
    track: "#2f5d3a1f",
    petal: "#ffb3cb",
    core: "#ffd23f",
    petalShadow: "#0000001f",
    chipInk: "#ffffff",
  },
  colorways: [
    { id: "blossom", swatch: "#ff7fa8", colors: {} },
    { id: "meadow", swatch: "#3fa34d", colors: { bg1: "#d6f1bd", bg2: "#f7f9d2", accent: "#3fa34d", petal: "#ffffff" } },
    {
      id: "lilac",
      swatch: "#9b7bff",
      colors: {
        bg1: "#ece3ff",
        bg2: "#fde4ee",
        ink: "#4a3a7a",
        inkMuted: "#5c4b90",
        accent: "#9b7bff",
        track: "#4a3a7a1f",
        petal: "#c9b6ff",
      },
    },
  ],
};
