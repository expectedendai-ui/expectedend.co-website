// Six islands we made up. Each one is a grid of heights: beach, hills, a mountain, and one trail up to a lookout and down the other side.
// x = west, z = north. Meters. The wheels read the same grid the picture is drawn from.
import * as T from 'three';
import { ss, clamp, hash } from '../shared-2/kit.js';
import { noise, ridged, dirt } from '../test-hill/land.js';
import { path, TR } from '../shared-2/path.js';
export { noise };
const mix = (a, b, t) => a + (b - a) * t, RING = 620, at = (deg, r = RING) => [Math.sin(deg / 57.2958) * r, Math.cos(deg / 57.2958) * r];
// R: size. top: how high the lookout is. peak: the mountain beside it. sides: more peaks, [degrees, how far out, width, height]
export const ISLES = [
  { name: 'Sky Peak', at: [0, 0], face: 0, R: 184, top: 84, peak: 160, sides: [[120, .72, 44, 120], [205, .8, 40, 150], [262, .7, 36, 95]] },
  { name: 'Tall Grass', at: at(36), R: 172, top: 46, peak: 62, sides: [[170, .86, 34, 88]] },
  { name: 'The Falls', at: at(108), R: 166, top: 66, peak: 118, sides: [[100, .84, 42, 142], [230, .82, 38, 126]] },
  { name: 'Twin Horns', at: at(180), R: 170, top: 60, peak: 150, sides: [[150, .74, 46, 172], [225, .9, 30, 90]] },
  { name: 'Palm Bay', at: at(252), R: 176, top: 40, peak: 84, sides: [[190, .9, 36, 112]] },
  { name: 'Lost Arch', at: at(324), R: 160, top: 56, peak: 104, sides: [[140, .84, 38, 132], [215, .8, 34, 98]] },
];
const HALF = 256, ST = 2, W = HALF * 2 / ST + 1;
ISLES.forEach((o, n) => { // its outline and its trail
  o.n = n; const f = (o.face ?? Math.atan2(-o.at[0], -o.at[1]) * 57.2958) / 57.2958, lobe = i => (hash(n * 7 + i) - .5) * 6.28; o.f = f;
  o.coast = a => o.R * (1 + .085 * Math.sin(2 * a + lobe(1)) + .07 * Math.sin(3 * a + lobe(2)) + .03 * Math.sin(7 * a + lobe(3)));
  o.sides = o.sides.map(([d, r, w, h]) => { const a = f + d / 57.2958, k = o.coast(a) * r; return [Math.sin(a) * k, Math.cos(a) * k, w, h]; });
  const rt = o.rt = o.R * .36, A1 = 3.55, A2 = 2.2, raw = [], put = (a, t, y) => { const c = o.coast(a), r = rt + (c * .74 - rt) * t + (c * .26 + 14) * Math.exp(-(1 - t) * 10); raw.push([o.at[0] + Math.sin(a) * r, o.at[1] + Math.cos(a) * r, y]); };
  for (let i = 0; i <= 900; i++) { const t = i / 900; put(f - .12 + t * A1, 1 - t, mix(.9, o.top, Math.pow(ss(.02, 1.5, t) / ss(.02, 1.5, 1), .9))); }
  o.peakAt = 0; for (let i = 1; i <= 600; i++) { const t = i / 600; put(f - .12 + A1 + t * A2, t, mix(o.top, .9, ss(-.12, .97, t))); }
  const P = [raw[0]]; let L = 0; for (let i = 1; i < raw.length; i++) { const a = raw[i - 1], b = raw[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); while (L + l >= P.length) { const k = (P.length - L) / l; P.push([0, 1, 2].map(j => mix(a[j], b[j], k))); } L += l; if (i === 900) o.peakAt = P.length; }
  const N = P.length - 1; for (const k of [.2, .4, .6, .8]) { const r = Math.round(mix(o.peakAt + 10, N - 40, k)); for (let s = r - 13; s < r; s++) P[s][2] += 2.3 * ((s - r + 13) / 12) ** 2; } // jumps on the way down
  o.Q = path(P); o.trail = P;
});
export const PATHS = ISLES.map(o => o.trail), starts = PATHS.map((_, i) => PATHS.slice(0, i).reduce((s, p) => s + p.length, 0)), LONG = PATHS.flat().length;
const all = path(PATHS.flat()); export const { N, tr, where, heading, spot } = all, onDock = () => false;

const bed = d => -Math.min(14, d * .055 + ss(18, 84, d) * 11); // the sea floor, d meters out
function height(o, x, z) { // building only; everything else reads the grid
  const dx = x - o.at[0], dz = z - o.at[1], r = Math.hypot(dx, dz), a = Math.atan2(dx, dz), c = o.coast(a), d = r - c, e = 1 - r / c; let y = d > 0 ? bed(d) : Math.min(2.6, -d * .085);
  if (d < 0) y += o.top * .93 * ss(.1, .66, e) + ss(.08, .3, e) * ((noise(x * .021 + 9, z * .021) - .4) * 16 + (noise(x * .07, z * .07) - .5) * 6);
  const wall = (px, pz, w, h) => { const q0 = Math.hypot(x - px, z - pz) / w; if (q0 > 1.5) return 0; const g = Math.atan2(x - px, z - pz), q = q0 * (.82 + .36 * noise(Math.sin(g) * 1.7 + px, Math.cos(g) * 1.7 + 3) + .12 * noise(x * .09, z * .09)), up = Math.pow(1 - ss(.26, 1, q), .64); return h * up * (.86 + .22 * ridged(x * .017 + 3, z * .017)) + ss(1, .5, q) * ss(.05, .3, up) * (ridged(x * .05, z * .05) - .5) * 14; };
  y += wall(o.at[0], o.at[1], o.rt * 1.06, o.peak); for (const s of o.sides) { const w = wall(o.at[0] + s[0], o.at[1] + s[1], s[2], s[3]); y = Math.max(y, w + mix(y, Math.max(y * .4, -6), ss(0, 10, w))); }
  const { s, u } = o.Q.where(x, z), m = Math.abs(u), wide = 5 + 8 * Math.exp(-(((s - o.peakAt) / 14) ** 2)), near = Math.hypot(x - o.trail[o.Q.tr.i][0], z - o.trail[o.Q.tr.i][1]); // a lookout at the top
  const k = (1 - ss(wide, wide + 13, near)) * (1 - ss(-6, 16, d)); y = mix(y, o.Q.level(s) + ss(3.5, wide + 2, m) * .25, k); return [y, near < 60 ? u : 60, s, o.Q.tr.i];
}
for (const o of ISLES) { const y = o.y = new Float32Array(W * W), t = o.t = new Float32Array(W * W * 4); for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const k = j * W + i, [h, u, s, q] = height(o, o.at[0] - HALF + i * ST, o.at[1] - HALF + j * ST); y[k] = h; t.set([u, s + starts[o.n], ...o.Q.dirs[q]], k * 4); } }
export const isle = (x, z) => ISLES.find(o => Math.abs(x - o.at[0]) < HALF && Math.abs(z - o.at[1]) < HALF);
export function G(x, z) { // the exact height of the drawn triangles
  const o = isle(x, z); if (!o) return -14; const p = (x - o.at[0] + HALF) / ST, q = (z - o.at[1] + HALF) / ST, i = Math.min(p | 0, W - 2), j = Math.min(q | 0, W - 2), f = p - i, g = q - j, k = j * W + i, y = o.y, b = y[k + 1], c = y[k + W];
  return f + g < 1 ? y[k] + (b - y[k]) * f + (c - y[k]) * g : y[k + W + 1] + (c - y[k + W + 1]) * (1 - f) + (b - y[k + W + 1]) * (1 - g);
}
export const off = (x, z) => { const o = isle(x, z); return o ? Math.abs(o.t[(Math.round((z - o.at[1] + HALF) / ST) * W + Math.round((x - o.at[0] + HALF) / ST)) * 4]) : 99; }; // meters from the trail
export const flat = (x, z) => 1 / Math.hypot((G(x + 1, z) - G(x - 1, z)) / 2, 1, (G(x, z + 1) - G(x, z - 1)) / 2); // 1 is level ground

const SKIN = `{float up=dot(normalize(vNormal),(viewMatrix*vec4(0.,1.,0.,0.)).xyz),y=vW.y;vec3 w=vW;
 vec3 sand=mix(vec3(.70,.60,.44),vec3(.86,.78,.62),a1*.6+a2*.4)*(.9+.2*a3);
 vec3 lush=mix(vec3(.045,.135,.022),vec3(.17,.30,.045),a1*.55+n2(q*.05)*.45)*(.66+.68*a3);lush=mix(lush,vec3(.30,.34,.07)*(.7+.6*a3),smoothstep(.55,.8,n2(q*.03+11.))*.7);
 float st=w.y*.16+n2(vec2(w.x+w.z,w.y)*.06)*2.4+n2(vec2(w.x-w.z,w.y)*.4)*.7,seam=smoothstep(.7,.99,abs(fract(st)-.5)*2.)*smoothstep(.45,.75,n2(vec2((w.x+w.z)*.09,w.y*.12))),rib=n2(vec2((w.x-w.z)*.32,w.y*.045))*.6+n2(vec2((w.x+w.z)*.9,w.y*.13))*.4,mossy=n2(vec2((w.x+w.z)*.11,w.y*.07)+5.)*.6+n2(vec2((w.x-w.z)*.5,w.y*.4))*.4;
 vec3 rock=mix(vec3(.13,.125,.115),vec3(.47,.44,.38),rib)*(1.-.5*seam)*(.8+.4*a3);rock=mix(rock,vec3(.075,.17,.035)*(.6+.8*a3),smoothstep(.42,.62,mossy+(up-.35)*.7));
 vec3 g=mix(lush,rock,smoothstep(.74,.56,up+(a2-.5)*.16));g=mix(sand,g,max(smoothstep(1.9,3.5,y+(a2-.5)*1.7+(a1-.5)*1.2),smoothstep(.62,.42,up)));
 pud*=smoothstep(.6,.68,n2(q*.045+3.));
 vec3 tread=mix(vec3(.40,.285,.17),vec3(.60,.46,.29),a1*.6+a2*.4)*(.82+.36*a3);tread=mix(tread,sand*.93,smoothstep(5.,2.,y));
 float way=1.-smoothstep(2.9,4.3,u+(a2-.5)*2.);vec3 k=mix(g,tread,way*smoothstep(-.4,.9,y));k*=1.-.3*tk;k*=1.-.4*pud;k*=1.-.34*(1.-smoothstep(.1,.7,y));
 c=mix(mix(vec3(.8,.7,.5),vec3(.2,.4,.12),smoothstep(2.,3.,y)),k,noise);}`;
export function ground(U, tracks, wide, long) { // tiles of 128 m, each with a light version for far away
  const m = dirt(U, tracks, { wide, long, skin: SKIN, ...TR }), C = 64, faces = st => { const k = [], w = C + 1; for (let j = 0; j < C; j += st) for (let i = 0; i < C; i += st) { const a = j * w + i, b = a + st * w; k.push(a, b, a + st, a + st, b, b + st); } return new T.BufferAttribute(new Uint16Array(k), 1); }, full = faces(1), light = faces(4), tiles = [], g = new T.Group();
  for (const o of ISLES) for (let J = 0; J < 4; J++) for (let I = 0; I < 4; I++) {
    const w = C + 1, pos = new Float32Array(w * w * 3), nor = new Float32Array(w * w * 3), t = new Float32Array(w * w * 4); let hi = -99; const Y = (i, j) => o.y[clamp(j, 0, W - 1) * W + clamp(i, 0, W - 1)];
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { const p = I * C + i, q = J * C + j, k = j * w + i, a = Y(p - 1, q) - Y(p + 1, q), b = Y(p, q - 1) - Y(p, q + 1), l = Math.hypot(a, 2 * ST, b); hi = Math.max(hi, Y(p, q)); pos.set([o.at[0] - HALF + p * ST, Y(p, q), o.at[1] - HALF + q * ST], k * 3); nor.set([a / l, 2 * ST / l, b / l], k * 3); t.set(o.t.subarray((q * W + p) * 4, (q * W + p) * 4 + 4), k * 4); }
    if (hi < -2.5) continue; const geo = ix => { const e = new T.BufferGeometry(); e.setAttribute('position', P); e.setAttribute('normal', Q); e.setAttribute('trail', R); e.setIndex(ix); return e; }, P = new T.BufferAttribute(pos, 3), Q = new T.BufferAttribute(nor, 3), R = new T.BufferAttribute(t, 4), near = new T.Mesh(geo(full), m), far = new T.Mesh(geo(light), m); near.receiveShadow = far.receiveShadow = near.castShadow = true; g.add(near, far); tiles.push({ near, far, o, x: pos[0] + 64, z: pos[2] + 64, hi });
  }
  return { g, tiles, m };
}
/* how deep the water is, for its color, its foam and the mist */
const S = 1024, SPAN = 2600, d8 = new Uint8Array(S * S); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const x = (i + .5) / S * SPAN - SPAN / 2, z = (j + .5) / S * SPAN - SPAN / 2, y = isle(x, z) ? G(x, z) : Math.max(...ISLES.map(o => { const a = x - o.at[0], b = z - o.at[1]; return bed(Math.max(0, Math.hypot(a, b) - o.coast(Math.atan2(a, b)))); })); d8[j * S + i] = clamp((y + 14) / 18) * 255; }
const tex = new T.DataTexture(d8, S, S, T.RedFormat); tex.minFilter = tex.magFilter = T.LinearFilter; tex.needsUpdate = true; export const deep = { tDeep: { value: tex } }, DEEP = `texture2D(tDeep,Q/${SPAN}.+.5).r*18.-14.`;
export function minimap(c) { const n = 260, L = 1880, x = c.getContext('2d'); c.width = c.height = n; const im = x.createImageData(n, n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = L / 2 - i / n * L, b = L / 2 - j / n * L, y = G(a, b); im.data.set(y < -9 ? [22, 116, 160, 175] : y < 0 ? [70, 205, 200, 205] : off(a, b) < 5 ? [255, 255, 255, 255] : y < 3 ? [255, 236, 196, 255] : [60 + y * .6, 140 - y * .15, 62 + y * .55, 255], (j * n + i) * 4); } x.putImageData(im, 0, 0); return (a, b) => [clamp(.5 - a / L), clamp(.5 - b / L)]; }
