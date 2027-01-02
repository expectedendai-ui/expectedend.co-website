import type { SkinSpec } from "../skins";

/** A dark face with the pride colours running through the whole widget. */
export const pride: SkinSpec = {
  id: "pride",
  group: "design",
  build: "easy",
  colors: {
    bg1: "#19142f",
    bg2: "#32245f",
    ink: "#ffffff",
    inkMuted: "#f1eafb",
    accent: "#ffe477",
    track: "#ffffff55",
    red: "#e63352",
    orange: "#ff9d3b",
    yellow: "#ffe45c",
    green: "#4bd68d",
    blue: "#4a9ff5",
    violet: "#ad75de",
    chipFill: "#ffffff24",
    chipBorder: "#ffffff99",
  },
  colorways: [
    { id: "rainbow", swatch: "#ec534d", colors: {} },
    { id: "sunset", swatch: "#ffaf73", colors: { bg1: "#40204f", bg2: "#522651", accent: "#ffd19a" } },
    { id: "sky", swatch: "#7dc9ff", colors: { bg1: "#132846", bg2: "#243a70", accent: "#a6e5ff" } },
  ],
};
