import type { SkinSpec } from "../skins";

/** Soccer: a mown pitch with its lines, the center circle and the box, a real ball, and a pill for the title. */
export const pitch: SkinSpec = {
  id: "pitch",
  group: "sport",
  build: "font",
  colors: {
    bg1: "#2e9e4f",
    bg2: "#278c45",
    ink: "#ffffff",
    inkMuted: "#fffffff2",
    accent: "#ffffff",
    track: "#ffffff40",
    line: "#ffffff66",
    labelBg: "#ffffff",
    labelInk: "#15171c",
    chipFill: "#ffffff",
    chipInk: "#278c45",
    ball: "#ffffff",
    ballInk: "#15171c",
    ballShadow: "#00000059",
    textShadow: "#00000073",
    // Fully transparent: the iPhone face's spacing boxes, which only pad and draw nothing.
    clear: "#00000000",
  },
  colorways: [
    { id: "pitch", swatch: "#2e9e4f", colors: {} },
    { id: "floodlit", swatch: "#10315c", colors: { bg1: "#10315c", bg2: "#0d2a50", accent: "#b6ff5a", chipInk: "#0d2a50" } },
    { id: "derby", swatch: "#c8102e", colors: { bg1: "#c8102e", bg2: "#b50e29", chipInk: "#b50e29" } },
  ],
};
