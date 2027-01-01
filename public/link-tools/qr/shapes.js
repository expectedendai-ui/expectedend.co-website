// Every shape is a list of drawing steps (M, L, C, Z), so the same code draws SVG, PDF and EPS.
const K = .5523;
export const poly = p => [...p.map((q, i) => [i ? 'L' : 'M', ...q]), ['Z']];
export const box = (x, y, w, h, r = 0) => {
  const [a, b, c, d] = (Array.isArray(r) ? r : [r, r, r, r]).map(v => Math.min(v, w / 2, h / 2)), q = 1 - K;
  return [['M', x + a, y], ['L', x + w - b, y], ['C', x + w - b * q, y, x + w, y + b * q, x + w, y + b], ['L', x + w, y + h - c], ['C', x + w, y + h - c * q, x + w - c * q, y + h, x + w - c, y + h], ['L', x + d, y + h], ['C', x + d * q, y + h, x, y + h - d * q, x, y + h - d], ['L', x, y + a], ['C', x, y + a * q, x + a * q, y, x + a, y], ['Z']];
};
const circle = (x, y, r) => box(x - r, y - r, 2 * r, 2 * r, r);
const around = (x, y, n, f, turn = -90) => poly(Array.from({ length: n }, (_, i) => { const a = (turn + i * 360 / n) * Math.PI / 180, r = f(i); return [x + Math.cos(a) * r, y + Math.sin(a) * r] }));
const star = (x, y, s) => around(x, y + s * .04, 10, i => s * (i % 2 ? .27 : .54)), spark = (x, y, s) => around(x, y, 8, i => s * (i % 2 ? .24 : .5)), hexa = (x, y, s) => around(x, y, 6, () => s * .5), octa = (x, y, s) => around(x, y, 8, () => s * .53, -67.5), dia = (x, y, s) => around(x, y, 4, () => s * .5);
const heart = (x, y, s) => { const p = (a, b) => [x + a * s, y + b * s]; return [['M', ...p(0, .47)], ['C', ...p(-.32, .22), ...p(-.5, .04), ...p(-.5, -.18)], ['C', ...p(-.5, -.5), ...p(-.1, -.54), ...p(0, -.24)], ['C', ...p(.1, -.54), ...p(.5, -.5), ...p(.5, -.18)], ['C', ...p(.5, .04), ...p(.32, .22), ...p(0, .47)], ['Z']] };
const plus = (x, y, s, t = .18) => poly([[-t, -.5], [t, -.5], [t, -t], [.5, -t], [.5, t], [t, t], [t, .5], [-t, .5], [-t, t], [-.5, t], [-.5, -t], [-t, -t]].map(([a, b]) => [x + a * s, y + b * s]));
const ex = (x, y, s) => { const c = Math.SQRT1_2; return plus(0, 0, s * 1.1, .2).map(([k, ...p]) => k === 'Z' ? [k] : [k, x + (p[0] - p[1]) * c, y + (p[0] + p[1]) * c]) };
const noise = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return v - Math.floor(v) };
// n(dx,dy): is that neighbour dark? r(size): round only the corners that touch nothing.
const free = (n, s, only = [1, 1, 1, 1]) => [[0, -1, -1, 0], [0, -1, 1, 0], [0, 1, 1, 0], [0, 1, -1, 0]].map(([a, b, c, d], i) => only[i] && !n(a, b) && !n(c, d) ? s : 0);
export const BODY = {
  Square: (x, y) => box(x, y, 1, 1), Liquid: (x, y, n) => box(x, y, 1, 1, free(n, .5)), Rounded: (x, y, n) => box(x, y, 1, 1, free(n, .5)), Soft: (x, y, n) => box(x, y, 1, 1, free(n, .25)),
  Dots: (x, y) => circle(x + .5, y + .5, .48), 'Small dots': (x, y) => circle(x + .5, y + .5, .38), Bubbles: (x, y) => circle(x + .5, y + .5, .36 + noise(x, y) * .14),
  Leaf: (x, y, n) => box(x, y, 1, 1, free(n, .5, [1, 0, 1, 0])), 'Leaf turned': (x, y, n) => box(x, y, 1, 1, free(n, .5, [0, 1, 0, 1])), Petal: (x, y) => box(x, y, 1, 1, [.5, 0, .5, 0]), Drop: (x, y) => box(x, y, 1, 1, [.5, .5, 0, .5]), Shield: (x, y) => box(x, y, 1, 1, [0, 0, .5, .5]),
  Tiles: (x, y) => box(x + .05, y + .05, .9, .9), 'Soft tiles': (x, y) => box(x + .05, y + .05, .9, .9, .28), Confetti: (x, y) => { const s = .76 + noise(x, y) * .24; return box(x + (1 - s) / 2, y + (1 - s) / 2, s, s, .1) },
  'Bars across': (x, y, n) => box(x, y + .08, 1, .84, [n(-1, 0) ? 0 : .42, n(1, 0) ? 0 : .42, n(1, 0) ? 0 : .42, n(-1, 0) ? 0 : .42]), 'Bars down': (x, y, n) => box(x + .08, y, .84, 1, [n(0, -1) ? 0 : .42, n(0, -1) ? 0 : .42, n(0, 1) ? 0 : .42, n(0, 1) ? 0 : .42]),
  Diamond: (x, y) => dia(x + .5, y + .5, 1.06), Hexagon: (x, y) => hexa(x + .5, y + .5, 1.04), Octagon: (x, y) => octa(x + .5, y + .5, 1), Star: (x, y) => star(x + .5, y + .5, 1.08), Spark: (x, y) => spark(x + .5, y + .5, 1.1), Plus: (x, y) => plus(x + .5, y + .5, 1, .22), Cross: (x, y) => ex(x + .5, y + .5, 1), Heart: (x, y) => heart(x + .5, y + .5, 1.06)
};
// Liquid also fills the inside corners, drawn from the empty squares.
export const fillet = (x, y, n) => [[0, 0, -1, -1], [1, 0, 1, -1], [1, 1, 1, 1], [0, 1, -1, 1]].flatMap(([cx, cy, dx, dy]) => { if (!(n(dx, 0) && n(0, dy) && n(dx, dy))) return []; const X = x + cx, Y = y + cy, r = .36, q = r * (1 - K); return [['M', X, Y], ['L', X - dx * r, Y], ['C', X - dx * q, Y, X, Y - dy * q, X, Y - dy * r], ['Z']] });
const ring = (o, i, t = 1) => [...box(0, 0, 7, 7, o), ...box(t, t, 7 - 2 * t, 7 - 2 * t, i)];
const edge = f => Array.from({ length: 49 }, (_, i) => [i % 7, i / 7 | 0]).filter(([x, y]) => x % 6 === 0 || y % 6 === 0).flatMap(([x, y]) => f(x, y));
// Drawn for the top left corner; the other two are mirrored so they all point inward.
export const FRAME = { Square: ring(0, 0), Soft: ring(1, .5), Rounded: ring(1.8, 1.1), 'Extra round': ring(2.7, 1.9), Circle: ring(3.5, 2.5), Leaf: ring([2.6, 0, 2.6, 0], [1.8, 0, 1.8, 0]), 'Leaf turned': ring([0, 2.6, 0, 2.6], [0, 1.8, 0, 1.8]), Drop: ring([3.5, 3.5, 0, 3.5], [2.5, 2.5, 0, 2.5]), 'Drop out': ring([0, 3.5, 3.5, 3.5], [0, 2.5, 2.5, 2.5]), Corner: ring([3, 0, 0, 0], [2, 0, 0, 0]), 'Inner corner': ring([0, 0, 3, 0], [0, 0, 2, 0]), Arch: ring([3.5, 3.5, 0, 0], [2.5, 2.5, 0, 0]), Shield: ring([0, 0, 3.5, 3.5], [0, 0, 2.5, 2.5]), 'Square in round': ring(1.8, 0), 'Round in square': ring(0, 2.5), Cut: [...octa(3.5, 3.5, 7), ...octa(3.5, 3.5, 5)], Dots: edge((x, y) => circle(x + .5, y + .5, .48)), Tiles: edge((x, y) => box(x + .06, y + .06, .88, .88, .15)) };
const nine = f => Array.from({ length: 9 }, (_, i) => f(i % 3, i / 3 | 0)).flat();
export const BALL = { Square: box(0, 0, 3, 3), Soft: box(0, 0, 3, 3, .45), Rounded: box(0, 0, 3, 3, .9), Circle: circle(1.5, 1.5, 1.5), Leaf: box(0, 0, 3, 3, [1.3, 0, 1.3, 0]), 'Leaf turned': box(0, 0, 3, 3, [0, 1.3, 0, 1.3]), Drop: box(0, 0, 3, 3, [1.5, 1.5, 0, 1.5]), 'Drop out': box(0, 0, 3, 3, [0, 1.5, 1.5, 1.5]), Corner: box(0, 0, 3, 3, [1.5, 0, 0, 0]), Shield: box(0, 0, 3, 3, [0, 0, 1.5, 1.5]), Diamond: dia(1.5, 1.5, 3.5), Hexagon: hexa(1.5, 1.5, 3.3), Octagon: octa(1.5, 1.5, 3), Star: star(1.5, 1.5, 3.5), Spark: spark(1.5, 1.5, 3.7), Heart: heart(1.5, 1.5, 3.3), Plus: plus(1.5, 1.5, 3, .25), Dots: nine((x, y) => circle(x + .5, y + .5, .48)), 'Bars across': [0, 1, 2].flatMap(i => box(0, i + .05, 3, .9, .2)), 'Bars down': [0, 1, 2].flatMap(i => box(i + .05, 0, .9, 3, .2)) };
export const place = (p, x, y, s, fx, fy) => p.map(([k, ...v]) => [k, ...v.map((n, i) => i % 2 ? y + (fy ? s - n : n) : x + (fx ? s - n : n))]);
const d = n => +n.toFixed(3);
export const svgPath = p => p.map(([k, ...v]) => k + v.map(d).join(' ')).join('');
export const pdfPath = (p, s, H) => p.map(([k, ...v]) => { const q = v.map((n, i) => d(i % 2 ? H - n * s : n * s)).join(' '); return k === 'M' ? q + ' m' : k === 'L' ? q + ' l' : k === 'C' ? q + ' c' : 'h' }).join('\n') + '\nf*';
export const epsPath = (p, s, H) => 'newpath\n' + p.map(([k, ...v]) => { const q = v.map((n, i) => d(i % 2 ? H - n * s : n * s)).join(' '); return k === 'M' ? q + ' moveto' : k === 'L' ? q + ' lineto' : k === 'C' ? q + ' curveto' : 'closepath' }).join('\n') + '\neofill';
