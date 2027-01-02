import type { SkinSpec } from "../skins";

/** Groovy 70s: warm stripes round a cream card, and big curvy numbers. */
export const groovy: SkinSpec = {
  id: "groovy",
  group: "design",
  build: "font",
  colors: {
    // The face is the cream card; the stripes are only its frame. Android draws just these two stops, so
    // it gets the card, where the ink and the accent read the way they do on the iPhone.
    bg1: "#fbeccb",
    bg2: "#fbeccb",
    ink: "#7a2e0e",
    inkMuted: "#7a2e0e",
    accent: "#e2711d",
    track: "#7a2e0e24",
    // The card, and the label on the + buttons.
    paper: "#fbeccb",
    // The three stripes round the card, 14px each from the top down.
    band1: "#e2711d",
    band2: "#f4b942",
    band3: "#8a3b12",
    // No colour at all. On iPhone the line under a big figure is laid out in it and drawn a little higher,
    // where the showroom has it, and the boxes that nudge text into place are filled with it.
    clear: "#00000000",
  },
  colorways: [
    { id: "sunset", swatch: "#e2711d", colors: {} },
    {
      id: "avocado",
      swatch: "#6a8f2a",
      colors: {
        ink: "#3d4a1a",
        inkMuted: "#3d4a1a",
        accent: "#6a8f2a",
        track: "#3d4a1a24",
        band1: "#6a8f2a",
        band2: "#d9c545",
        band3: "#3d4a1a",
      },
    },
    {
      id: "disco",
      swatch: "#d6248a",
      colors: {
        ink: "#4a1466",
        inkMuted: "#4a1466",
        accent: "#d6248a",
        track: "#4a146624",
        band1: "#d6248a",
        band2: "#ff9a3d",
        band3: "#5b1a8a",
      },
    },
  ],
};
