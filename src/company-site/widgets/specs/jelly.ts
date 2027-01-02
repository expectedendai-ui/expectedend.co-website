import type { SkinSpec } from "../skins";

/** Jellyfish: a glowing jellyfish drifting in the dark, with bubbles. */
export const jelly: SkinSpec = {
  id: "jelly",
  group: "design",
  build: "art",
  colors: {
    outline: "#ffffff",
    shade: "#00000033",
    bg1: "#2a1f66",
    bg2: "#0e0b2b",
    fill: "#ff8fe1",
    detail: "#ffd6f5",
    small: "#9fe8ff",
    ink: "#ffffff",
    inkMuted: "#d9ccff",
    accent: "#ff8fe1",
    track: "#ffffff2e",
    chip: "#ffffff1a",
    chipEdge: "#ffffff33",
    dot: "#ffffff1f",
  },
  colorways: [
    { id: "glow", swatch: "#ff8fe1", colors: {} },
    { id: "moon", swatch: "#c7b3ff", colors: { fill: "#c7b3ff", detail: "#efe8ff", accent: "#c7b3ff", small: "#ffffff" } },
    {
      id: "peach",
      swatch: "#ff9f8f",
      colors: {
        bg1: "#ffd2a6",
        bg2: "#ff8f8f",
        ink: "#4a1530",
        inkMuted: "#6b2a48",
        accent: "#4a1530",
        track: "#4a153024",
        chip: "#ffffff59",
        chipEdge: "#4a153026",
        dot: "#ffffff40",
        fill: "#ff5fa2",
        detail: "#ffd0e4",
        small: "#ffffff",
      },
    },
  ],
};
