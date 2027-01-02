import type { SkinSpec } from "../skins";

/** Autumn: falling leaves on warm flannel. */
export const autumn: SkinSpec = {
  id: "autumn",
  group: "season",
  build: "font",
  colors: {
    bg1: "#f8e3bd",
    bg2: "#f1c48a",
    ink: "#5a2a0c",
    inkMuted: "#74401c",
    accent: "#c8501e",
    track: "#5a2a0c24",
    plaid: "#5a2a0c0f",
    leaf1: "#c8501e",
    leaf2: "#e09a2b",
    leaf3: "#8a3b12",
    chipInk: "#fff8ee",
  },
  colorways: [
    { id: "harvest", swatch: "#c8501e", colors: {} },
    {
      id: "pumpkin",
      swatch: "#2b1a12",
      colors: {
        bg1: "#2b1a12",
        bg2: "#4a2814",
        ink: "#ffe3c2",
        inkMuted: "#f1cfa6",
        accent: "#ff8a2b",
        track: "#ffe3c226",
        plaid: "#ffffff0a",
        leaf1: "#ff8a2b",
        leaf2: "#ffc04d",
        leaf3: "#c8501e",
      },
    },
    {
      id: "forest",
      swatch: "#c9cf9c",
      colors: {
        bg1: "#e3e6c8",
        bg2: "#c9cf9c",
        ink: "#3a4a22",
        inkMuted: "#4c5e30",
        accent: "#9a5a1c",
        track: "#3a4a2224",
        plaid: "#3a4a220f",
        leaf1: "#9a5a1c",
        leaf2: "#c8862b",
        leaf3: "#5a6b2a",
      },
    },
  ],
};
