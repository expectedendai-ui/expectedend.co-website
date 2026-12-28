// The beach from Fort Lauderdale's jetties to South Pointe: the real coastline, squeezed. Baked by source/bake.py. x = west, z = north.
import * as T from 'three';
import { ss, clamp } from '../shared-2/kit.js';
import { noise, ridged } from '../test-hill/land.js';
import { deck } from '../test-hill/things.js';
import { path, ground as lay } from '../shared-2/path.js';
const get = async f => { const r = await fetch(f); if (!r.ok) throw Error(`${f}: ${r.status}`); return r; };
const [MAP, S] = await Promise.all([get('map.json').then(r => r.json()), get('shore.bin').then(r => r.arrayBuffer()).then(b => new Int16Array(b))]);
export { MAP, noise };
const [X0, X1, Z0, Z1, ST] = MAP.grid, w = Math.floor((X1 - X0) / ST) + 1, h = Math.floor((Z0 - Z1) / ST) + 1, M = MAP.marks, mix = (a, b, t) => a + (b - a) * t;
export const sea = (x, z) => { x = clamp((x - X0) / ST, 0, w - 1.001); z = clamp((Z0 - z) / ST, 0, h - 1.001); const i = x | 0, j = z | 0, k = j * w + i; return mix(mix(S[k], S[k + 1], x - i), mix(S[k + w], S[k + w + 1], x - i), z - j); }; // meters into the water, or minus meters onto land
const Q = path(MAP.path); export const { N, tr, where, heading, spot, level } = Q;
export const A = M.inlet0 - 75, B = M.inlet1 + 75, onBridge = s => s > A && s < B;
const PAVED = [[-40, M.beach + 6], [M.hollywood0, M.hollywood1], [A, B], [M.south0 - 20, N + 60]], ROLL = [[M.beach + 50, M.dania - 24], [M.dania + 30, M.hollywood0 - 25], [M.ball + 50, M.sunny0], [M.sunny1 - 20, A - 10], [B + 25, M.surfside + 60], [M.north + 40, M.south0 - 90]];
export const RAMPS = [290, 540, 765, 900, 1075, 1240, 1350, 1475, 1870, 1985, 2150, 2330, 2580, 2690], paved = s => PAVED.some(([a, b]) => s > a && s < b);
export function H(x, z) {
  const { s, u } = where(x, z), a = Math.abs(u), d = sea(x, z), on = ss(M.beach, M.beach + 30, s) * (1 - ss(N - 50, N - 20, s)); let y = d > 0 ? -Math.min(4.5, d * .085) : Math.min(2.2, -d * .115);
  if (a > 60) return y;
  if (u < 0 && d < -6 && !onBridge(s)) y += on * ss(-23, -17, u) * (1 - ss(-10, -6.5, u)) * ss(.42, .62, noise(s * .035, 3)) * (.5 + 2.4 * ridged(x * .035, z * .035)); // dunes
  let t = level(s) + ss(3.8, 7, a) * .15; for (const [p, q] of ROLL) if (s > p && s < q) t += 1.5 * (1 - Math.cos((s - p) * .12)) * Math.min(ss(p, p + 25, s), 1 - ss(q - 25, q, s));
  for (const r of RAMPS) { const e = (s - r) / 11 + 1; if (e > 0 && e < 1.09) t += 1.7 * (e < 1 ? e * e : 1 - (e - 1) / .09) * (1 - ss(2.2, 3.4, a)); }
  return mix(t, y, Math.max(ss(4.6, s < M.beach ? 12 : 15, a), ss(N - 1, N + 12, s), ss(0, -9, s), onBridge(s) ? ss(-16, -3, d) : 0));
}
export const onDock = (s, u) => paved(s) || (s > N - 3 && s < N + 46 && Math.abs(u) < 2.3); // hard ground: no dust, no tire marks
export const LIFT = level(N) - deck(0);
export const G = (x, z) => { const g = H(x, z), { s, u } = tr; return onBridge(s) && Math.abs(u) < 5.3 ? Math.max(g, level(s)) : s > N - 3 && s < N + 46 && Math.abs(u) < 2.3 ? Math.max(g, deck(s - N) + LIFT) : g; };
export const edge = s => { const b = ss(A - 45, A - 5, s) * (1 - ss(B + 5, B + 45, s)), c = ss(M.hollywood0 - 40, M.hollywood0, s) * (1 - ss(M.hollywood1, M.hollywood1 + 40, s)), land = ss(M.beach, M.beach + 40, s) * (1 - ss(N - 30, N, s)); return [mix(-42, -4.4, b), mix(mix(mix(42, 22, land), 9.5, c), 4.4, b)]; };
const f = v => v.toFixed(1), inside = L => L.map(([a, b]) => `smoothstep(${f(a - 3)},${f(a + 3)},s)*(1.-smoothstep(${f(b - 3)},${f(b + 3)},s))`).join('+');
const SKIN = `{vec2 t=tr(q);float s=t.y,U=t.x;vec3 sand=mix(vec3(.50,.39,.25),vec3(.66,.54,.37),a1*.6+a2*.4)*(.86+.28*a3);sand*=.93+.07*sin(q.x*2.6+q.y*.5+a2*5.);
 vec3 lawn=mix(vec3(.10,.19,.05),vec3(.20,.29,.09),a1)*(.7+.6*a3),slab=vec3(.42,.40,.37)*(.86+.2*a3);
 float town=smoothstep(7.,11.,U+a2*3.)*smoothstep(${f(M.beach)},${f(M.beach + 40)},s),rows=${inside([[M.south0 - 40, N - 20]])},walk=clamp(${inside([PAVED[1]])},0.,1.);
 vec3 g=mix(sand,mix(lawn,sand,smoothstep(.5,.8,n2(q*.09+3.))*.8),town);
 float road=rows*smoothstep(15.,15.4,U)*(1.-smoothstep(24.,24.4,U));vec3 tar=vec3(.055,.056,.062)*(.8+.4*a3);tar=mix(tar,vec3(.75,.55,.08),step(abs(U-19.7),.09)*step(.4,fract(s*.16)));g=mix(g,tar,road);g=mix(g,slab,rows*smoothstep(24.4,24.8,U)*(1.-smoothstep(60.,64.,U)));g=mix(g,slab,walk*smoothstep(8.,9.,U)*(1.-smoothstep(60.,64.,U)));
 vec2 br=vec2(U*2.,s*4.);br.x+=step(.5,fract(br.y*.5))*.5;vec2 e=abs(fract(br)-.5);float joint=smoothstep(.42,.47,max(e.x,e.y))*far,id=h2(floor(br));
 vec3 brick=mix(vec3(.46,.25,.18),vec3(.58,.40,.30),id)*(1.-.45*joint),cap=vec3(.40,.38,.35)*(.8+.35*a3)*(1.-.5*step(.96,fract(s*.2)));
 float hard=clamp(${inside(PAVED)},0.,1.),con=clamp(${inside([PAVED[0], PAVED[2]])},0.,1.);vec3 tread=mix(mix(sand,vec3(.47,.35,.24),.45),mix(brick,cap,con),hard);
 float way=1.-smoothstep(4.1,4.3,u+(a2-.5)*1.6*(1.-hard));vec3 k=mix(mix(g,vec3(.17,.155,.14)*(.6+.8*a3),con*(1.-walk)*smoothstep(4.4,5.2,u)*(1.-smoothstep(12.,16.,u))*(1.-smoothstep(${f(M.beach)},${f(M.beach + 12)},s))),tread,way);
 k*=1.-.3*tk*(1.-hard);k*=1.-.45*pud;k*=1.-.42*(1.-smoothstep(.15,.75,vW.y));c=mix(mix(vec3(.62,.5,.3),vec3(.5,.42,.36),way),k,noise);}`;
export const ground = (U, tracks, wide, long) => lay(Q, H, U, tracks, { wide, long, skin: SKIN, reach: [-1, 2, -6, 1] });
const d8 = new Uint8Array(w * h * 2); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i; d8[k * 2] = clamp((S[k] + 30) / 150) * 255; const { s, u } = where(X0 + i * ST, Z0 - j * ST); d8[k * 2 + 1] = u < 0 || s < 40 ? 255 : 0; }
const tex = new T.DataTexture(d8, w, h, T.RGFormat); tex.minFilter = tex.magFilter = T.LinearFilter; tex.unpackAlignment = 1; tex.needsUpdate = true;
export const shore = { head: 'uniform sampler2D tShore;uniform vec4 uShore;', u: { tShore: { value: tex }, uShore: { value: new T.Vector4(X0, Z0, w * ST, -h * ST) } } }; // red: how far from the beach, green: the open ocean side
export function minimap(c) { // the squeezed coast, north at the top
  const k = 2, x = c.getContext('2d'), W = 780, L = 3000, E = 620, T0 = 170; c.width = W / 13 * k; c.height = L / 13 * k; const n = 13 / k, im = x.createImageData(c.width, c.height), at = (a, b) => [(E - a) / W, (T0 - b) / L];
  for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) { const d = sea(E - i * n, T0 - j * n); im.data.set(d > 0 ? [40, 150, 176, 165] : d > -9 ? [255, 236, 200, 255] : [118, 150, 96, 235], (j * c.width + i) * 4); }
  x.putImageData(im, 0, 0); x.lineWidth = 2 * k; x.lineJoin = x.lineCap = 'round'; x.strokeStyle = '#fff'; x.beginPath(); MAP.path.forEach(p => { const [a, b] = at(p[0], p[1]); x.lineTo(a * c.width, b * c.height); }); x.stroke(); return at;
}
