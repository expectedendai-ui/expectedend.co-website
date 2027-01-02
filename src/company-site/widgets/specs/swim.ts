import type { SkinSpec } from "../skins";

/** Swimming: backstroke flags, lane ropes down both sides, a lane line on the pool floor and rippling water. */
export const swim: SkinSpec = {
  id: "swim",
  group: "sport",
  build: "easy",
  colors: {
    // The water: bg1 at the top, bg2 at the bottom.
    bg1: "#3fd0f5",
    bg2: "#0e8fd6",
    ink: "#ffffff",
    inkMuted: "#fffffff2",
    accent: "#ffe14d",
    track: "#ffffff4d",
    /** The light falling on the water from the top left. */
    shine: "#ffffff40",
    /** The ripples, drawn at 30% so they brighten where two of them cross. */
    ripple: "#ffffff",
    /** The lane ropes' floats, alternating. */
    rope1: "#e63946",
    rope2: "#ffffff",
    /** The backstroke flags: the line they hang from and the two colours of pennant. */
    flagLine: "#ffffff",
    flag1: "#e63946",
    flag2: "#ffffff",
    /** The lane line on the pool floor and its T at the wall. */
    laneLine: "#06284a33",
    /** The soft shadow under every piece of text. */
    textShadow: "#06386a80",
    chipFill: "#ffffff33",
    chipBorder: "#ffffffa6",
    /** No colour: the iPhone's invisible spacing boxes that set Manrope's lines where the showroom sets them. */
    clear: "#00000000",
  },
  colorways: [
    { id: "pool", swatch: "#3fd0f5", colors: {} },
    { id: "deepEnd", swatch: "#0f4c8a", colors: { bg1: "#0f4c8a", bg2: "#062244", accent: "#5ff0ff" } },
    { id: "openWater", swatch: "#12a08e", colors: { bg1: "#12a08e", bg2: "#0a5a5a", accent: "#ffffff", rope1: "#ff9f1c" } },
  ],
};
