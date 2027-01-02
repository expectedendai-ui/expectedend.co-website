import type { SkinSpec } from "../skins";

/** Winter: falling snow, a soft snowbank along the bottom, and a snowflake in the corner. */
export const winter: SkinSpec = {
  id: "winter",
  group: "season",
  build: "easy",
  colors: {
    // The sky: bg1 at the top, bg2 at 70% of the way down, bg3 at the bottom.
    bg1: "#c6e2ff",
    bg2: "#e6f3ff",
    bg3: "#e6f3ff",
    ink: "#1d3b63",
    inkMuted: "#2f5080",
    accent: "#2f7df0",
    track: "#1d3b6326",
    /** The amount line that sits on the snowbank, the small face's hour marks, and the + buttons. */
    deep: "#1d3b63",
    /** The snowbank. */
    snow: "#ffffff",
    /** The falling snow. */
    flake: "#ffffff",
    chipInk: "#ffffff",
    /** Nothing: the iPhone's invisible spacing boxes, which only move text. */
    clear: "#00000000",
  },
  colorways: [
    { id: "frost", swatch: "#c6e2ff", colors: {} },
    {
      id: "night",
      swatch: "#27477a",
      colors: {
        bg1: "#0b1a3a",
        bg2: "#1f3a67",
        bg3: "#27477a",
        ink: "#ffffff",
        inkMuted: "#e3efff",
        accent: "#9fd8ff",
        track: "#ffffff33",
        snow: "#eef6ff",
      },
    },
    {
      id: "holiday",
      swatch: "#b8323f",
      colors: {
        bg1: "#8f1d2c",
        bg2: "#ac2c39",
        bg3: "#b8323f",
        ink: "#ffffff",
        inkMuted: "#ffecec",
        accent: "#ffe9c9",
        track: "#ffffff38",
        deep: "#7a1524",
      },
    },
  ],
};
