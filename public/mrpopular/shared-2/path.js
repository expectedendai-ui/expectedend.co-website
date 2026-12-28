// A trail drawn as one point per meter ([x, z, height]), and the ground around it.
import * as T from 'three';
import { clamp } from './kit.js';
import { dirt } from '../test-hill/land.js';
export const TR = { vert: ['attribute vec4 trail;varying vec4 vTr;\n', 'vTr=trail;'], tr: 'varying vec4 vTr;vec2 tr(vec2 p){vec2 d=p-vW.xz;return vTr.xy+vec2(-d.x*vTr.w+d.y*vTr.z,dot(d,vTr.zw));}' };
export function path(P) {
  const N = P.length - 1, dirs = P.map((_, i) => { const a = P[Math.max(0, i - 3)], b = P[Math.min(N, i + 3)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }), mix = (a, b, t) => a + (b - a) * t;
  const tr = { s: 0, u: 0, i: 0 }; // filled by where(): meters down the trail, meters to its right
  return { P, N, dirs, tr,
    where(x, z) { let b = 0, m = 1e12; const try_ = i => { const d = (P[i][0] - x) ** 2 + (P[i][1] - z) ** 2; if (d < m) { m = d; b = i; } }; for (let i = 0; i <= N; i += 14) try_(i); const c = b; for (let i = Math.max(0, c - 13); i <= Math.min(N, c + 13); i++) try_(i); const [tx, tz] = dirs[b], dx = x - P[b][0], dz = z - P[b][1]; tr.i = b; tr.s = b + dx * tx + dz * tz; tr.u = -dx * tz + dz * tx; return tr; },
    heading: s => { const [x, z] = dirs[clamp(Math.round(s), 0, N)]; return Math.atan2(x, -z); },
    spot: (s, u = 0) => { const i = clamp(Math.floor(s), 0, N - 1), f = s - i, [tx, tz] = dirs[clamp(Math.round(s), 0, N)]; return [mix(P[i][0], P[i + 1][0], f) - tz * u, mix(P[i][1], P[i + 1][1], f) + tx * u]; },
    level: s => { s = clamp(s, 0, N - .001); const i = s | 0; return mix(P[i][2], P[i + 1][2], s - i); } };
}
/* fine near the trail, coarser away from it. reach: how many big squares to lay out, [west, east, south, north] */
const C = 48, M = 8, L = 12 * C;
export function ground({ N, dirs, tr, spot }, H, U, tracks, { wide, long, skin, reach }) {
  const all = new T.Group(), near = new Set(), key = (i, j) => i + ',' + j, m = dirt(U, tracks, { wide, long, skin, ...TR });
  const patch = (x0, z0, n, st) => { const w = n + 1, pos = new Float32Array(w * w * 3), nor = new Float32Array(w * w * 3), t = new Float32Array(w * w * 4), W = w + 2, y = new Float32Array(W * W); for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const x = x0 + (i - 1) * st, z = z0 + (j - 1) * st; y[j * W + i] = H(x, z); if (i && j && i <= w && j <= w) t.set([tr.u, tr.s, ...dirs[tr.i]], ((j - 1) * w + i - 1) * 4); }
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { const k = (j * w + i) * 3, q = (j + 1) * W + i + 1, a = y[q - 1] - y[q + 1], c = y[q - W] - y[q + W], l = Math.hypot(a, 2 * st, c); pos.set([x0 + i * st, y[q], z0 + j * st], k); nor.set([a / l, 2 * st / l, c / l], k); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('trail', new T.BufferAttribute(t, 4)); return g; };
  const faces = (n, skip = () => false) => { const k = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (!skip(i, j)) { const a = j * (n + 1) + i, b = a + n + 1; k.push(a, b, a + 1, a + 1, b, b + 1); } return k; }, full = new T.BufferAttribute(new Uint16Array(faces(C)), 1);
  for (let s = -40; s <= N + 40; s += 12) for (const u of [-44, -22, 0, 22, 44]) { const [x, z] = spot(s, u); near.add(key(Math.floor(x / C), Math.floor(z / C))); }
  for (const k of near) { const [i, j] = k.split(',').map(Number), g = patch(i * C, j * C, C, 1); g.setIndex(full); const p = new T.Mesh(g, m); p.receiveShadow = true; all.add(p); }
  for (let X = reach[0] * L; X < reach[1] * L; X += L) for (let Z = reach[2] * L; Z < reach[3] * L; Z += L) { const n = L / M, g = patch(X, Z, n, M); g.setIndex(faces(n, (i, j) => near.has(key(Math.floor((X + i * M) / C), Math.floor((Z + j * M) / C))))); const p = new T.Mesh(g, m); p.receiveShadow = true; all.add(p); }
  return all;
}
