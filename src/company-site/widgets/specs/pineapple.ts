import type { SkinSpec } from "../skins";

/** Pineapple: golden with its criss-cross skin, the spiky crown in the corner. */
export const pineapple: SkinSpec = {
  id: "pineapple",
  group: "fruit",
  build: "art",
  colors: {
    bg1: "#ffd84a",
    bg2: "#f2a81d",
    ink: "#ffffff",
    inkMuted: "#fff6dc",
    accent: "#1f7a3a",
    track: "#ffffff59",
    hatch: "#b8730f59",
    leaf: "#3aa648",
    leafDark: "#1f6b2a",
    shade: "#8a4a0059",
    chip: "#ffffff33",
    chipEdge: "#ffffffa6",
  },
  colorways: [
    {
      id: "golden",
      swatch: "#f9c93a",
      colors: {
        ink: "#4a2e05",
        inkMuted: "#4a2e05",
        accent: "#1f7a3a",
        track: "#4a2e0526",
        shade: "#00000000",
        chip: "#ffffff59",
        chipEdge: "#4a2e0559",
      },
    },
    {
      id: "tropic",
      swatch: "#159e9a",
      colors: { bg1: "#3fd1c4", bg2: "#159e9a", accent: "#ffd84a", hatch: "#0b5e5c59", shade: "#0b3a3a59" },
    },
    {
      id: "coconut",
      swatch: "#ffe6a8",
      colors: {
        bg1: "#fff3d6",
        bg2: "#ffd98a",
        ink: "#5a3a10",
        inkMuted: "#7a5420",
        accent: "#2f8f3a",
        track: "#5a3a1026",
        hatch: "#d9a54a59",
        chipEdge: "#5a3a1040",
        shade: "#00000000",
      },
    },
  ],
};
