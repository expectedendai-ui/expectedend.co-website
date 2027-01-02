/**
 * The styles a widget can wear beyond Classic: their names, where they sit in the picker, and every
 * colour they draw with.
 *
 * Same rule as widgetAppearance.ts, and for the same reason: colours live here and nowhere else. The
 * preview reads them as CSS variables, the iPhone widget is sent them as JSON, and the Android widget
 * takes the six standard roles. What each platform keeps for itself is only the drawing: the CSS in
 * widgetSkins.css and the SwiftUI in WaterWidgetSkins*.swift say where the stripes go, never what colour
 * they are.
 *
 * Classic is not in this table. It is the widget the app already had, with its own six colour families
 * and its deep, fresh, app and system sides (widgetAppearance.ts), and it stays exactly that.
 */

import type { WidgetMeter, WidgetShape } from "./kinds";
import { SKIN_SPECS } from "./specs";

export const SKIN_GROUPS = ["design", "charge", "season", "sport", "place", "fruit"] as const;
export type SkinGroup = (typeof SKIN_GROUPS)[number];

/** How much it takes to build a style for real. Shown nowhere in the app; kept for planning and tests. */
export type SkinBuild = "easy" | "font" | "art";

/**
 * Every colour one colourway draws with, as 8-digit or 6-digit hex.
 *
 * Six roles are required, because they are what the Android widget and any generic fallback draw with:
 * a two-stop background, ink, a muted ink, the accent that fills progress, and the track behind it.
 * Anything else is named by the style for its own drawing (`c1`, `seam`, `sun`) and is only read by that
 * style's CSS and Swift.
 */
export type SkinColors = {
  bg1: string;
  bg2: string;
  ink: string;
  inkMuted: string;
  accent: string;
  track: string;
  [name: string]: string;
};

export type SkinColorway = {
  /** Stable key, also the translation key under `widgets.skins.<skin>.colorways`. */
  id: string;
  /** The dot shown in the picker. */
  swatch: string;
  /**
   * For a colourway that changes the drawing and not only the colours, such as Tennis's court instead
   * of the ball. CSS reads it as `data-variant`, Swift as `context.variant`.
   */
  variant?: string;
  /** What this colourway changes. Laid over the style's `colors`, the way a CSS rule overrides a base. */
  colors: Partial<SkinColors>;
};

export type SkinSpec = {
  id: string;
  group: SkinGroup;
  /**
   * A named set inside its group that the studio shows as its own labelled row, such as the girlypopslay
   * styles inside Designs. The group still decides everything else (unlock, order, platforms).
   */
  collection?: "girlypopslay";
  /**
   * Where the style starts when it is picked: Body fills a body, Spark fills a battery with today's
   * charge. Only a starting point; the layout and shape rows still change it afterwards.
   */
  starts?: { shape: WidgetShape; meter?: WidgetMeter };
  build: SkinBuild;
  /**
   * Shared by all three colourways, including the colours that never change (an outline that is
   * always black is still a colour, and still lives here rather than in the drawing code).
   */
  colors: SkinColors;
  colorways: readonly [SkinColorway, SkinColorway, SkinColorway, ...SkinColorway[]];
};

/** One colourway's full set: the style's colours with the colourway's laid over them. */
export function resolveSkinColors(spec: SkinSpec, colorway: number): SkinColors {
  return { ...spec.colors, ...spec.colorways[clampColorway(colorway, spec.colorways.length)].colors } as SkinColors;
}

export const CLASSIC_SKIN = "classic";

/** The order the picker shows them in: Classic first, then each group in turn. */
export const SKIN_IDS: readonly string[] = [CLASSIC_SKIN, ...SKIN_SPECS.map((spec) => spec.id)];

const SPEC_BY_ID = new Map(SKIN_SPECS.map((spec) => [spec.id, spec]));

export function skinSpec(id: string): SkinSpec | undefined {
  return SPEC_BY_ID.get(id);
}

export function isKnownSkin(id: unknown): id is string {
  return typeof id === "string" && (id === CLASSIC_SKIN || SPEC_BY_ID.has(id));
}

export function skinGroup(id: string): SkinGroup {
  return SPEC_BY_ID.get(id)?.group ?? "design";
}

/** A colourway index that exists, so a stored 7 from some future build cannot index past the end. */
/** The most colorways any style has (most have 3; Volleyball has 4; Electrolytes has 10). */
export const MAX_COLORWAYS = 10;

/** A saved colorway, or 0 when it is not one this style (or any style, without one) has. */
export function clampColorway(value: unknown, count = MAX_COLORWAYS): number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value < count ? value : 0;
}

/**
 * What crosses to the widget for a style other than Classic.
 *
 * Only the chosen colourway, already resolved. The widget never needs another style's colours: Edit
 * Widget's per-instance presets are all Classic, and those come from the palettes already sent.
 */
export type SkinPayload = {
  id: string;
  colorway: number;
  variant?: string;
  colors: SkinColors;
};

export function skinPayload(id: string, colorway: number): SkinPayload | undefined {
  const spec = SPEC_BY_ID.get(id);
  if (!spec) return undefined;
  const chosen = spec.colorways[clampColorway(colorway, spec.colorways.length)];
  return {
    id,
    colorway: clampColorway(colorway, spec.colorways.length),
    ...(chosen.variant ? { variant: chosen.variant } : {}),
    colors: resolveSkinColors(spec, colorway),
  };
}

/** The colours as CSS custom properties for the preview: `{ '--bg1': '#…', '--seam': '#…' }`. */
export function skinCssVars(colors: SkinColors): Record<string, string> {
  return Object.fromEntries(Object.entries(colors).map(([name, value]) => [`--${name}`, value]));
}

/**
 * Every family the preview draws with, in one stylesheet that ships inside the app (public/fonts, made by
 * scripts/fonts/fetch-fonts.mjs; DM Sans, Manrope and Rubik come with the app's own fonts).
 *
 * One stylesheet for all of them rather than one per style, because the stylesheet is only a list of
 * @font-face rules: a face is read the first time something on screen uses it, so the styles nobody
 * looks at cost nothing.
 */
export const SKIN_FONTS_HREF = "/fonts/widgets/skins.css";

/** Only what the tests and the picker need to know about the order: grouped, Classic leading Designs. */
export function skinsInGroup(group: SkinGroup): string[] {
  const ids = SKIN_SPECS.filter((spec) => spec.group === group).map((spec) => spec.id);
  return group === "design" ? [CLASSIC_SKIN, ...ids] : ids;
}
