// A coconut palm: a bent trunk and a separate crown of fronds.
import * as T from 'three';
import { build, ball, paint } from '../shared-2/models.js';
import { hash } from '../shared-2/kit.js';
import { tube, canvas, leafy } from '../test-hill/things.js';
const V = (...a) => new T.Vector3(...a);
export function palm(U) {
  const map = canvas(128, 256, x => { x.lineCap = 'round'; for (const s of [-1, 1]) for (let i = 0; i < 46; i++) { const t = i / 46, y = 250 - t * 236, l = 58 * Math.sin(Math.PI * (.12 + t * .82)) + 4; x.strokeStyle = `hsl(${78 + Math.random() * 22} ${42 + Math.random() * 16}% ${24 + Math.random() * 20}%)`; x.lineWidth = 4.4; x.beginPath(); x.moveTo(64, y); x.quadraticCurveTo(64 + s * l * .5, y - 10, 64 + s * l, y - 2 + Math.random() * 10); x.stroke(); } x.strokeStyle = '#a9a25a'; x.lineWidth = 5; x.beginPath(); x.moveTo(64, 256); x.lineTo(64, 6); x.stroke(); });
  const p = [], n = [], uv = [], c = [], top = V(1.3, 9.4, 0), STEPS = 4;
  for (let i = 0; i < 17; i++) { const a = i * 2.4, lift = .95 - (i / 17) * 1.35, L = 3.7 + hash(i) * .8, dir = V(Math.sin(a), 0, Math.cos(a)), side = V(dir.z, 0, -dir.x), at = t => top.clone().addScaledVector(dir, L * t * (1 - .12 * t)).add(V(0, L * (lift * t - (.75 + .2 * hash(i + 4)) * t * t), 0)), shade = .62 + .38 * (1 - i / 17) + hash(i + 9) * .12;
    for (let k = 0; k < STEPS; k++) { const t0 = k / STEPS, t1 = (k + 1) / STEPS, P = at(t0), R = at(t1), up = R.clone().sub(P).cross(side).normalize(); if (up.y < 0) up.negate(); for (const s of [-1, 1]) { const e = side.clone().multiplyScalar(s * .78).add(V(0, -.3, 0)), v = [P, P.clone().add(e), R.clone().add(e), R], q = [[.5, t0], [.5 + s * .5, t0], [.5 + s * .5, t1], [.5, t1]]; for (const j of [0, 1, 2, 0, 2, 3]) { p.push(...v[j].toArray()); n.push(up.x * .6, .8, up.z * .6); uv.push(...q[j]); c.push(shade, shade, shade); } } } }
  const g = new T.BufferGeometry(); for (const [k, a, s] of [['position', p, 3], ['normal', n, 3], ['uv', uv, 2], ['color', c, 3]]) g.setAttribute(k, new T.Float32BufferAttribute(a, s));
  const bend = t => [1.3 * t * t, -1 + 10.4 * t, 0], trunk = []; for (let i = 0; i < 9; i++) trunk.push(tube(bend(i / 9), bend((i + 1) / 9), .2 - i * .008, i % 2 ? '#8d7f6c' : '#9c8f7b', .165 - i * .006, 8)); for (let i = 0; i < 5; i++) trunk.push([ball(.17, 8, 6), '#6d7a35', [1.3 + Math.sin(i * 1.3) * .28, 9.15, Math.cos(i * 1.3) * .28]]);
  return { trunk: [build(...trunk), paint({ roughness: .95 })], crown: [g, leafy(U, map, '.12')] };
}
