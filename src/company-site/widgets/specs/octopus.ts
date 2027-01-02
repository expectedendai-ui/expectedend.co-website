import type { SkinSpec } from "../skins";

/** Octopus: a curly octopus waving all its arms, with bubbles. */
export const octopus: SkinSpec = {
  id: "octopus",
  group: "design",
  build: "art",
  colors: {
    outline: "#ffffff",
    shade: "#00000033",
    bg1: "#0f6f74",
    bg2: "#073b4c",
    fill: "#ff7b6b",
    eye: "#3a0d14",
    small: "#9ff4e8",
    ink: "#ffffff",
    inkMuted: "#c8f5ef",
    accent: "#ff8fab",
    track: "#ffffff33",
    chip: "#ffffff1f",
    chipEdge: "#ffffff33",
    dot: "#ffffff1a",
  },
  colorways: [
    { id: "coral", swatch: "#ff7b6b", colors: {} },
    { id: "violet", swatch: "#b388ff", colors: { fill: "#b388ff", accent: "#d4bbff", small: "#ffd6ff", eye: "#2a1050" } },
    {
      id: "ink",
      swatch: "#ef476f",
      colors: { bg1: "#2b2d42", bg2: "#14151f", fill: "#ef476f", accent: "#ffd166", small: "#ffd166" },
    },
  ],
};
