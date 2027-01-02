import type { SkinSpec } from "../skins";

/** Pixel Art: 8-bit blocks, a ring cut into twenty blocks, bricked bars and a pixel heart. */
export const pixel: SkinSpec = {
  id: "pixel",
  group: "design",
  build: "font",
  colors: {
    bg1: "#f1f1ff",
    bg2: "#f1f1ff",
    ink: "#2a2ae0",
    inkMuted: "#2a2ae0",
    accent: "#2a2ae0",
    track: "#2a2ae02e",
    check: "#00000009",
    heart: "#ff3b6b",
    chipFill: "#2a2ae0",
    chipInk: "#f1f1ff",
  },
  colorways: [
    { id: "cobalt", swatch: "#2a2ae0", colors: {} },
    {
      id: "handheld",
      swatch: "#9bbc0f",
      colors: {
        bg1: "#9bbc0f",
        bg2: "#9bbc0f",
        ink: "#0f380f",
        inkMuted: "#0f380f",
        accent: "#306230",
        track: "#0f380f33",
        heart: "#0f380f",
        chipFill: "#306230",
        chipInk: "#9bbc0f",
      },
    },
    {
      id: "arcade",
      swatch: "#ff4fd8",
      colors: {
        bg1: "#0d0d1a",
        bg2: "#0d0d1a",
        ink: "#ff4fd8",
        inkMuted: "#ff9be8",
        accent: "#4dfff3",
        track: "#ffffff24",
        heart: "#ff4fd8",
        chipFill: "#4dfff3",
        chipInk: "#0d0d1a",
      },
    },
  ],
};
