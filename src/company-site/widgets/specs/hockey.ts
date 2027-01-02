import type { SkinSpec } from "../skins";

/** Hockey: the rink's blue lines and red line, the faceoff circle and the crease, and a puck in the corner. */
export const hockey: SkinSpec = {
  id: "hockey",
  group: "sport",
  build: "font",
  colors: {
    bg1: "#f4fafd",
    bg2: "#dfeef7",
    ink: "#0f2a4a",
    inkMuted: "#0f2a4a",
    accent: "#d7263d",
    track: "#0f2a4a1f",
    redLine: "#d7263d80",
    blueLine: "#1f5fbf80",
    crease: "#5ec8ff52",
    chipInk: "#ffffff",
    dots: "#00000000",
    puck: "#0b0b0d",
    puckTop: "#2a2b30",
    puckRing: "#ffffff40",
    puckShadow: "#00000040",
    puckGlow: "#00000000",
    /** Nothing: the fill of the invisible boxes the iPhone face uses only to fit Bebas Neue's tall lines. */
    clear: "#00000000",
  },
  colorways: [
    { id: "ice", swatch: "#dfeef7", colors: {} },
    {
      id: "arena",
      swatch: "#16294a",
      colors: {
        bg1: "#0f1d33",
        bg2: "#16294a",
        ink: "#ffffff",
        inkMuted: "#e6eefb",
        accent: "#5ec8ff",
        track: "#ffffff2b",
        redLine: "#ff5a6e80",
        blueLine: "#5ec8ff66",
        chipInk: "#0f1d33",
      },
    },
    {
      id: "puck",
      swatch: "#18181b",
      colors: {
        bg1: "#18181b",
        bg2: "#18181b",
        ink: "#ffffff",
        inkMuted: "#e8e8ea",
        accent: "#ffd23f",
        track: "#ffffff2b",
        redLine: "#ffffff1f",
        blueLine: "#ffffff1f",
        chipInk: "#18181b",
        dots: "#ffffff0f",
        puckShadow: "#00000000",
        puckGlow: "#ffffff",
      },
    },
  ],
};
