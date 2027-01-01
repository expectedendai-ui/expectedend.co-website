/**
 * A picture as plain data: [tag, attributes, children]. The same picture can be written out as text (the first
 * paint, still pictures, the widget art) or laid over the one already on screen, changing only what moved.
 * Children given as text are fixed art, drawn once and never touched again.
 */
export type Attrs = Record<string, string | number>;
export type Node = readonly [tag: string, attrs: Attrs, children?: readonly Node[] | string];

export function toMarkup([tag, attrs, children]: Node): string {
  let out = `<${tag}`;
  for (const key in attrs) out += ` ${key}="${attrs[key]}"`;
  return `${out}>${typeof children === "string" ? children : (children?.map(toMarkup).join("") ?? "")}</${tag}>`;
}

/** Brings the elements on screen from one picture to the next. Both are always the same shape (same parts in the same order). */
export function patch(element: Element, next: Node, last: Node | null) {
  const attrs = next[1];
  const before = last?.[1];
  for (const key in attrs) if (!before || before[key] !== attrs[key]) element.setAttribute(key, String(attrs[key]));
  const children = next[2];
  if (!children || typeof children === "string") return;
  const old = last?.[2] as readonly Node[] | undefined;
  let child = element.firstElementChild;
  for (let i = 0; i < children.length && child; i += 1) {
    patch(child, children[i], old?.[i] ?? null);
    child = child.nextElementSibling;
  }
}

/** One decimal is finer than any screen shows, and keeps the picture small. */
export const f = (n: number) => Math.round(n * 10) / 10;
export const f2 = (n: number) => Math.round(n * 100) / 100;
export const rad = (deg: number) => (deg * Math.PI) / 180;
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));
/** Slides from 0 to 1 between two moments, soft at both ends. */
export const ramp = (from: number, to: number, t: number) => {
  const k = clamp((t - from) / (to - from), 0, 1);
  return k * k * (3 - 2 * k);
};

export const g = (attrs: Attrs, children?: readonly Node[] | string): Node => ["g", attrs, children];
export const path = (d: string, attrs: Attrs): Node => ["path", { ...attrs, d }];
/** A rounded line with no fill. */
export const line = (d: string, stroke: string, width: number, attrs: Attrs = {}): Node => [
  "path",
  { fill: "none", stroke, "stroke-width": f(width), "stroke-linecap": "round", "stroke-linejoin": "round", ...attrs, d },
];

export const HEART = "M0,.92C-1.75,-.15 -.9,-1.3 0,-.48C.9,-1.3 1.75,-.15 0,.92Z";
export const STAR = `M${Array.from({ length: 10 }, (_, i) => {
  const a = rad(-90 + i * 36);
  const k = i % 2 ? 0.5 : 1;
  return `${f2(Math.cos(a) * k)},${f2(Math.sin(a) * k)}`;
}).join("L")}Z`;
export const SPARK = "M0,-1Q.18,-.18 1,0Q.18,.18 0,1Q-.18,.18 -1,0Q-.18,-.18 0,-1Z";
export const DROP = "M0,-11C6,-2 8,2 8,6A8,8 0 0 1 -8,6C-8,2 -6,-2 0,-11Z";
