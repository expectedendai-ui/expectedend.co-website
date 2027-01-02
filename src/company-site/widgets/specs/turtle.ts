import type { SkinSpec } from "../skins";

/** Sea Turtle: a sea turtle over sand and surf, with a starfish. */
export const turtle: SkinSpec = {
  id: "turtle",
  group: "design",
  build: "art",
  colors: {
    outline: "#ffffff",
    shade: "#00000033",
    bg1: "#78dcf0",
    bg2: "#38b6d8",
    fill: "#3f9d5a",
    detail: "#a9e8b3",
    eye: "#08384a",
    small: "#ff8a65",
    ground: "#f6dca6",
    ink: "#08384a",
    inkMuted: "#0f4e66",
    accent: "#ffffff",
    track: "#ffffff4d",
    chip: "#ffffff59",
    chipEdge: "#08384a26",
    dot: "#ffffff33",
  },
  colorways: [
    { id: "beach", swatch: "#56c6e3", colors: {} },
    {
      id: "lagoon",
      swatch: "#3fd3b8",
      colors: { bg1: "#9af3dc", bg2: "#2fc0a8", fill: "#2d7a4f", detail: "#bdf2c4", small: "#ff6f91", ground: "#fff1c9" },
    },
    {
      id: "sunset",
      swatch: "#ff8f88",
      colors: {
        bg1: "#ffbb93",
        bg2: "#ff7a8a",
        ink: "#4a1530",
        inkMuted: "#6b2a48",
        chipEdge: "#4a153026",
        fill: "#2f7a52",
        detail: "#a5e0b0",
        eye: "#4a1530",
        small: "#ffe066",
        ground: "#ffd9a0",
      },
    },
  ],
};
