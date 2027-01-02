import type { SkinSpec } from "../skins";

/** Dolphin: a leaping dolphin and bubbles in open water. */
export const dolphin: SkinSpec = {
  id: "dolphin",
  group: "design",
  build: "art",
  colors: {
    outline: "#ffffff",
    shade: "#00000033",
    bg1: "#5ec8f2",
    bg2: "#1673c9",
    fill: "#8aa7c4",
    detail: "#eaf3fa",
    eye: "#0b2440",
    small: "#ffffff",
    ink: "#ffffff",
    inkMuted: "#e3f4ff",
    accent: "#ffffff",
    track: "#ffffff47",
    chip: "#ffffff2e",
    chipEdge: "#ffffff40",
    dot: "#ffffff26",
  },
  colorways: [
    { id: "ocean", swatch: "#3b9fe0", colors: {} },
    { id: "tropical", swatch: "#22c3c0", colors: { bg1: "#4ff0d0", bg2: "#0b8793", fill: "#6a8fb3", small: "#fffbe6" } },
    {
      id: "pink",
      swatch: "#ff86b8",
      colors: {
        bg1: "#ffb3d1",
        bg2: "#ff6fa8",
        ink: "#4a0f2e",
        inkMuted: "#6b1d44",
        chipEdge: "#4a0f2e26",
        chip: "#ffffff59",
        dot: "#ffffff40",
        fill: "#f6a5c0",
        detail: "#ffe5ef",
        eye: "#4a0f2e",
      },
    },
  ],
};
