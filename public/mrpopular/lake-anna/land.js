// Lake Anna, Virginia: the real shoreline and hills around the Glenora Trail (hills 4 times taller). Baked by source/bake.py. x = west, z = north.
import * as T from 'three';
import { ss, clamp } from '../shared-2/kit.js';
import { noise } from '../test-hill/land.js';
import { deck } from '../test-hill/things.js';
import { path, ground as lay } from '../shared-2/path.js';
const get = async f => { const r = await fetch(f); if (!r.ok) throw Error(`${f}: ${r.status}`); return r; };
const [MAP, bin] = await Promise.all([get('map.json').then(r => r.json()), get('land.bin').then(r => r.arrayBuffer()).then(b => new Int16Array(b))]);
export { MAP, noise };
const mix = (a, b, t) => a + (b - a) * t, size = ([x0, x1, z0, z1, st]) => [Math.round((x1 - x0) / st) + 1, Math.round((z1 - z0) / st) + 1], [nw, nh] = size(MAP.near), NEAR = bin.subarray(0, nw * nh), FAR = bin.subarray(nw * nh);
const smooth = (G, [x0, , z0, , st], w, h, x, z) => { x = clamp((x - x0) / st, 1, w - 3); z = clamp((z - z0) / st, 1, h - 3); const i = x | 0, j = z | 0, f = x - i, g = z - j, B = t => [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t * t + 4) / 6, (-3 * t ** 3 + 3 * t * t + 3 * t + 1) / 6, t ** 3 / 6], a = B(f), b = B(g); let s = 0; for (let q = 0; q < 4; q++) for (let p = 0; p < 4; p++) s += G[(j + q - 1) * w + i + p - 1] * a[p] * b[q]; return s / 100; };
const [fw, fh] = size(MAP.far), inNear = (x, z, m = 20) => x > MAP.near[0] + m && x < MAP.near[1] - m && z > MAP.near[2] + m && z < MAP.near[3] - m;
export const land = (x, z) => inNear(x, z) ? smooth(NEAR, MAP.near, nw, nh, x, z) : smooth(FAR, MAP.far, fw, fh, x, z);

/* the trail: one point per meter */
const P = MAP.path; const Q = path(P), C = 48; export const { N, tr, where, heading, spot, level } = Q, RAMPS = [215, 345, 545, 735, 930, 1085, 1195];
export function H(x, z) {
  const { s, u: side } = where(x, z), u = Math.abs(side); let y = land(x, z); if (u > 60) return y;
  y += ss(1.5, 5, y) * ss(6, 40, u) * ((noise(x * .05 + 9, z * .05) - .5) * 3 + (noise(x * .13, z * .13) - .5) * 1.2);
  let t = level(s) + Math.sin(s * .16) * .28 * ss(20, 60, s) * (1 - ss(N - 90, N - 50, s)) + ss(3.6, 7, u) * .4;
  for (const r of RAMPS) { const d = (s - r) / 11 + 1; if (d > 0 && d < 1.09) t += 1.7 * (d < 1 ? d * d : 1 - (d - 1) / .09) * (1 - ss(2.2, 3.4, u)); }
  return mix(t, y, Math.max(ss(4.5, 24, u), ss(N - 1, N + 14, s), ss(0, -40, s)));
}
export const onDock = (s, u) => s > N - 3 && s < N + 46 && Math.abs(u) < 2.3;
export const G = (x, z) => { const h = H(x, z); return onDock(tr.s, tr.u) ? Math.max(h, deck(tr.s - N)) : h; };

export const ground = (U, tracks, wide, long) => lay(Q, H, U, tracks, { wide, long, reach: [-2, 2, -3, 1] });
const homes = MAP.homes, clear = (x, z) => homes.every(h => (h[0] - x) ** 2 + (h[1] - z) ** 2 > 2500);
export function woods() { // tree tops seen from far away, and the land across the lake
  const [x0, x1, z0, z1, st] = MAP.far, g = new T.PlaneGeometry(x1 - x0, z1 - z0, fw - 1, fh - 1); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2); const p = g.attributes.position, c = [], col = new T.Color(), a = new T.Color('#33521f'), b = new T.Color('#5f7434'), sand = new T.Color('#7d6246');
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = land(x, z), n = noise(x * .021, z * .021), inside = x > -2 * 12 * C && x < 2 * 12 * C && z > -36 * C && z < 12 * C, close = inside && Math.abs(where(x, z).u) < 105 && tr.s > -90, tall = y > 1.2 && !close ? ss(1.2, 3, y) : 0; p.setY(i, close || (inside && !tall) ? y - 7 : y + tall * (clear(x, z) ? 13 + n * 9 : 1)); col.copy(sand).lerp(col.clone().copy(a).lerp(b, n * .8), ss(.2, 2.5, y)); c.push(col.r, col.g, col.b); }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  m.onBeforeCompile = s => { s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;'); s.fragmentShader = `varying vec3 vW;vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
vec4 crowns(vec2 p){vec2 i=floor(p),f=fract(p),b=vec2(0.);float m=9.,id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),o=h2(i+g),r=g+o-f;float d=dot(r,r);if(d<m){m=d;b=r;id=o.x;}}return vec4(b,m,id);}
` + s.fragmentShader.replace('#include <normal_fragment_maps>', '{float tall=smoothstep(3.,9.,vW.y),far=1.-smoothstep(900.,3000.,length(vViewPosition));vec4 k=crowns(vW.xz/8.5);diffuseColor.rgb*=mix(1.,(.62+.75*k.w)*(1.3-1.1*min(k.z,.8)),tall*(.35+.65*far));normal=normalize(normal+(viewMatrix*vec4(-k.x,0.,-k.y,0.)).xyz*1.1*tall*far);}'); };
  return new T.Mesh(g, m);
}
export function wetMap(n = 256, w = 2600) { const o = [P[N][0] - w / 2, P[N][1] - w * .4], d = new Uint8Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) d[j * n + i] = 255 * ss(1, -2.5, land(o[0] + i / n * w, o[1] + j / n * w)); const t = new T.DataTexture(d, n, n, T.RedFormat); t.minFilter = t.magFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return { t, o: new T.Vector3(...o, w) }; }
export function minimap(c) { // the real shape of the point, north at the top
  const k = 2, x = c.getContext('2d'), Z0 = 150, W = 1240, L = 1720, cx = P[N][0] * .5; c.width = W / 8 * k; c.height = L / 8 * k; const f = 8 / k, im = x.createImageData(c.width, c.height), at = (a, b) => [(cx + W / 2 - a) / W, (Z0 - b) / L];
  for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) { const y = land(cx + W / 2 - i * f, Z0 - j * f), q = (j * c.width + i) * 4, v = y < 0 ? [58, 128, 168, 150] : y < 1.8 ? [255, 236, 200, 255] : [70 + y * .7, 108 + y * .7, 62 + y * .5, 235]; im.data.set(v, q); }
  x.putImageData(im, 0, 0); x.lineWidth = 2.4 * k; x.lineJoin = x.lineCap = 'round'; x.strokeStyle = '#fff3d6'; x.beginPath(); P.forEach(p => { const [a, b] = at(p[0], p[1]); x.lineTo(a * c.width, b * c.height); }); x.stroke(); return at;
}
