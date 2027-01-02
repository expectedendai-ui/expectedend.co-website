import type { SkinSpec } from "../skins";

/** Aurora: northern lights over dark peaks, under a sky of stars. */
export const aurora: SkinSpec = {
  id: "aurora",
  group: "place",
  build: "art",
  colors: {
    // The night sky: bg1 at the top, bg2 at the bottom.
    bg1: "#050a1f",
    bg2: "#0b2a3a",
    ink: "#ffffff",
    inkMuted: "#fffffff2",
    accent: "#7dffc4",
    track: "#ffffff33",
    /** The stars scattered over the sky. */
    star: "#ffffff",
    /** The northern lights: the colour the band starts with on the left, and the one it turns to on the right. */
    aurora1: "#3dffb0",
    aurora2: "#7a5cff",
    /** The dark peaks along the bottom. */
    ridge: "#03060f",
    /** The soft shadow under every piece of text. */
    shade: "#00000099",
    chipFill: "#ffffff26",
    chipBorder: "#ffffff80",
  },
  colorways: [
    { id: "green", swatch: "#3dffb0", colors: {} },
    { id: "violet", swatch: "#c77dff", colors: { aurora1: "#c77dff", aurora2: "#5ec8ff", accent: "#e0b8ff" } },
    { id: "rose", swatch: "#ff8ac0", colors: { aurora1: "#ff8ac0", aurora2: "#ffd98a", accent: "#ffd0e6" } },
  ],
};
