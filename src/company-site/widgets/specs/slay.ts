import type { SkinSpec } from "../skins";

/** Slay: hot pink with glitter, a gold crown and a SLAY sticker. Part of the girlypopslay collection. */
export const slay: SkinSpec = {
  id: "slay",
  group: "design",
  collection: "girlypopslay",
  build: "art",
  colors: {
    bg1: "#ff2e93",
    bg2: "#ff8ccf",
    ink: "#ffffff",
    inkMuted: "#fff0f8",
    accent: "#fff36b",
    track: "#ffffff59",
    glitter: "#ffffff40",
    crown: "#ffd23f",
    slayInk: "#c3007a",
    sparkle: "#ffffff",
    outline: "#ffffff",
    shade: "#9b005266",
    chip: "#ffffff33",
    chipEdge: "#ffffffb3",
  },
  colorways: [
    { id: "hot", swatch: "#ff2e93", colors: {} },
    {
      id: "bubblegum",
      swatch: "#ff9ed8",
      colors: {
        bg1: "#ff9ed8",
        bg2: "#9fd8ff",
        accent: "#a8006a",
        slayInk: "#ff4fb0",
        shade: "#00000000",
        ink: "#5a1450",
        inkMuted: "#5a1450",
        track: "#5a145026",
        chip: "#ffffff66",
        chipEdge: "#5a145059",
      },
    },
    {
      id: "cherry",
      swatch: "#d6003a",
      colors: { bg1: "#d6003a", bg2: "#ff5c8a", accent: "#ffe1ec", crown: "#ffe066", slayInk: "#8a0026" },
    },
  ],
};
