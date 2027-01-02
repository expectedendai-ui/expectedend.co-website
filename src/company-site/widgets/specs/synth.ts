import type { SkinSpec } from "../skins";

/** Synthwave: a striped neon sun over a glowing grid horizon. */
export const synth: SkinSpec = {
  id: "synth",
  group: "design",
  build: "font",
  colors: {
    bg1: "#160a36",
    bg2: "#3d0f6b",
    bg3: "#b0206f",
    ink: "#ffffff",
    inkMuted: "#ffd9f4",
    accent: "#37f3ff",
    track: "#ffffff30",
    glow: "#37f3ff",
    sun1: "#ffe14d",
    sun2: "#ff8a3d",
    sun3: "#ff2e88",
    shade: "#000000b3",
    chip: "#00000059",
  },
  colorways: [
    { id: "sunset", swatch: "#ff2e88", colors: {} },
    {
      id: "miami",
      swatch: "#37c8ff",
      colors: { bg1: "#071e3d", bg2: "#0f5a86", bg3: "#e0508f", accent: "#ffe14d", glow: "#ffe14d", inkMuted: "#d9f4ff" },
    },
    {
      id: "midnight",
      swatch: "#5b2bd6",
      colors: {
        bg1: "#05010f",
        bg2: "#1b0b4d",
        bg3: "#4a22b8",
        accent: "#ff5fd2",
        glow: "#ff5fd2",
        sun1: "#ff9be8",
        sun2: "#b05cff",
        sun3: "#4a22b8",
      },
    },
  ],
};
