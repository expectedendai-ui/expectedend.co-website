import type { SkinSpec } from "../skins";

/** Coquette: soft pink with polka dots, a pearl trim, a satin bow and a little heart. Part of the girlypopslay collection. */
export const coquette: SkinSpec = {
  id: "coquette",
  group: "design",
  collection: "girlypopslay",
  build: "art",
  colors: {
    bg1: "#ffe3ec",
    bg2: "#ffc2d4",
    ink: "#6b1f3d",
    inkMuted: "#8a3a58",
    accent: "#e0477a",
    track: "#6b1f3d24",
    dot: "#ffffff99",
    pearl: "#fffaf2",
    bow: "#ff7aa6",
    heart: "#e0477a",
    outline: "#ffffff",
    chip: "#ffffff80",
    chipEdge: "#6b1f3d33",
  },
  colorways: [
    { id: "blush", swatch: "#ffc2d4", colors: {} },
    {
      id: "cream",
      swatch: "#f4e6d4",
      colors: { bg1: "#fff8ee", bg2: "#f4e6d4", bow: "#c8102e", heart: "#c8102e", accent: "#c8102e", dot: "#e8c9b399" },
    },
    {
      id: "lilac",
      swatch: "#dcc8ff",
      colors: {
        bg1: "#f1e6ff",
        bg2: "#dcc8ff",
        bow: "#a77bf3",
        heart: "#8a5ae0",
        accent: "#8a5ae0",
        ink: "#3d2466",
        inkMuted: "#5a3f88",
        track: "#3d246624",
        chipEdge: "#3d246633",
      },
    },
  ],
};
