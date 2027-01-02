import type { SkinSpec } from "../skins";

/** Football: a striped field with yard lines and hash marks, the ball, and a yard number. */
export const gridiron: SkinSpec = {
  id: "gridiron",
  group: "sport",
  build: "font",
  colors: {
    bg1: "#1f7a3a",
    bg2: "#1a6c33",
    ink: "#ffffff",
    inkMuted: "#fffffff2",
    accent: "#ffd23f",
    track: "#ffffff3d",
    line: "#ffffff59",
    yard: "#ffffff40",
    labelBg: "#ffd23f",
    labelInk: "#15171c",
    chip: "#ffffff",
    ball: "#8a3b12",
    ballLine: "#3a1a08",
    lace: "#ffffff",
    ballShadow: "#00000059",
    textShadow: "#00000073",
  },
  colorways: [
    { id: "turf", swatch: "#1f7a3a", colors: {} },
    { id: "nightGame", swatch: "#0f3a22", colors: { bg1: "#0f3a22", bg2: "#0c301c", accent: "#ffffff", labelBg: "#ffffff" } },
    { id: "pigskin", swatch: "#7a431f", colors: { bg1: "#7a431f", bg2: "#713d1c", accent: "#ffffff", line: "#ffffff00" } },
  ],
};
