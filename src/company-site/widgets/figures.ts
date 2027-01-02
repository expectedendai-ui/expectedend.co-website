/**
 * The figures the Body and Battery progress shapes draw, in the face's 80 by 96 box (the same box as the
 * glass and the droplet), so the preview, the iPhone widget and the Android widget fill the same outline
 * to the same line.
 *
 * Plain strings on purpose: WaterWidgetViews.swift and FaceRenderer.kt carry exact copies, and
 * widgetFigures.test.ts checks they still match.
 */
import { type BodyShape, bodyPath } from "./body-outline";

/** How the 200 by 440 body outline sits in the 80 by 96 box: scaled to 0.205, centred, 3 from the top. */
const SCALE = 0.205;
const OFFSET_X = 40 - 100 * SCALE;
const OFFSET_Y = 3;

/** The body outline moved into the face's box. Every number in it is an x, y pair (M and C only). */
export function bodyFigurePath(shape: BodyShape): string {
  let axis = 0;
  return bodyPath(shape).replace(/-?\d+(\.\d+)?/g, (value) => {
    const n = Number(value) * SCALE + (axis === 0 ? OFFSET_X : OFFSET_Y);
    axis = 1 - axis;
    return String(Math.round(n * 10) / 10);
  });
}

/** Where the body fills from (its feet) and how tall the fillable part is, in the 80 by 96 box. */
export const BODY_FILL = { bottom: 91.5, height: 87.5 } as const;

/** A battery standing up: the cell and the cap on top. */
export const BATTERY_PATH =
  "M27 15H53Q60 15 60 22V85Q60 92 53 92H27Q20 92 20 85V22Q20 15 27 15ZM34 7H46Q49 7 49 10V15H31V10Q31 7 34 7Z";
export const BATTERY_FILL = { bottom: 92, height: 77 } as const;
/** The bolt drawn over the battery. */
export const BOLT_PATH = "M44 27L29 57H39L35 80L52 47H42L47 27Z";
