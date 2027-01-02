import type { SkinSpec } from "../skins";

/** Strawberry: berry red scattered with seeds, the leafy crown in the corner. */
export const strawberry: SkinSpec = {
  id: "strawberry",
  group: "fruit",
  build: "art",
  colors: {
    bg1: "#ff4d63",
    bg2: "#d61f45",
    ink: "#ffffff",
    inkMuted: "#ffeef1",
    accent: "#fff1a8",
    track: "#ffffff4d",
    seed: "#ffe48a8c",
    leaf: "#3aa648",
    leafDark: "#1f6b2a",
    shade: "#6b0a2052",
    chip: "#ffffff33",
    chipEdge: "#ffffffa6",
  },
  colorways: [
    { id: "berry", swatch: "#ff4d63", colors: {} },
    {
      id: "cream",
      swatch: "#ff8fa3",
      colors: {
        bg1: "#ff9aad",
        bg2: "#ff6384",
        accent: "#8a0f30",
        seed: "#fff6d68c",
        shade: "#00000000",
        ink: "#560718",
        inkMuted: "#560718",
        track: "#56071826",
        chip: "#ffffff59",
        chipEdge: "#56071859",
      },
    },
    { id: "jam", swatch: "#8f1239", colors: { bg1: "#a3173f", bg2: "#5a0b25", accent: "#ff8fa3", seed: "#ff8fa366" } },
  ],
};
