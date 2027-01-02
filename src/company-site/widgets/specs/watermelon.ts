import type { SkinSpec } from "../skins";

/** Watermelon: the whole face is the slice, with seeds near the edges and the rind along the bottom. */
export const watermelon: SkinSpec = {
  id: "watermelon",
  group: "fruit",
  build: "art",
  colors: {
    bg1: "#f23b55",
    bg2: "#ff7f8a",
    ink: "#ffffff",
    inkMuted: "#fff0f1",
    accent: "#d6f7b0",
    track: "#ffffff4d",
    seed: "#2a1214",
    rindPale: "#e4f7c4",
    rind: "#3a9a43",
    rindDark: "#1f6129",
    shade: "#7a10204d",
    chip: "#ffffff33",
    chipEdge: "#ffffffa6",
  },
  colorways: [
    { id: "slice", swatch: "#f23b55", colors: {} },
    {
      id: "golden",
      swatch: "#ffc93c",
      colors: {
        bg1: "#f7b520",
        bg2: "#ffd96a",
        accent: "#1f6129",
        seed: "#3a2408",
        shade: "#00000000",
        ink: "#4a2a05",
        inkMuted: "#4a2a05",
        track: "#4a2a0526",
        chip: "#ffffff59",
        chipEdge: "#4a2a0559",
      },
    },
    {
      id: "night",
      swatch: "#1f6129",
      colors: {
        bg1: "#163d22",
        bg2: "#25633a",
        accent: "#ff7f8a",
        seed: "#0b1f10",
        rindPale: "#ff7f8a",
        rind: "#f23b55",
        rindDark: "#a3162d",
        shade: "#00000059",
      },
    },
  ],
};
