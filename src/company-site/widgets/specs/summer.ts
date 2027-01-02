import type { SkinSpec } from "../skins";

/** Summer: a big sun, blue sky and two rows of rolling waves. */
export const summer: SkinSpec = {
  id: "summer",
  group: "season",
  build: "font",
  colors: {
    bg1: "#149dff",
    bg2: "#7fdcff",
    ink: "#ffffff",
    inkMuted: "#fffffff2",
    accent: "#ffd93b",
    track: "#ffffff59",
    sun: "#ffd93b",
    waveFront: "#0a6fd0",
    waveBack: "#22b8e6",
    shade: "#0a4a8a73",
    chip: "#ffffff40",
    chipEdge: "#ffffffb3",
  },
  colorways: [
    {
      id: "beach",
      swatch: "#0b6cc4",
      colors: {
        bg1: "#0b6cc4",
        bg2: "#3493cf",
        waveFront: "#0a55a8",
      },
    },
    {
      id: "sunset",
      swatch: "#cf3447",
      colors: {
        bg1: "#cf3447",
        bg2: "#dd6c36",
        accent: "#fff3b0",
        sun: "#fff3b0",
        waveFront: "#a8325e",
        waveBack: "#d9567a",
      },
    },
    {
      id: "tropic",
      swatch: "#007f72",
      colors: {
        bg1: "#007f72",
        bg2: "#4a9a3a",
        accent: "#ffffff",
        sun: "#ffe14d",
        waveFront: "#04695e",
        waveBack: "#0a9383",
      },
    },
  ],
};
