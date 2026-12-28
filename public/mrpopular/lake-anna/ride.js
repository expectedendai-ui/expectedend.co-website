// Lake Anna: the real Glenora Trail down to the water. The ride itself is shared-2/trail.js.
import * as T from 'three';
import { hash, touch } from '../shared-2/kit.js';
import { Many, box, cyl, build, paint } from '../shared-2/models.js';
import { ride, STEP } from '../shared-2/trail.js';
import { far } from '../test-hill/land.js';
import { pines, grass, rocks, oak, jetty, sign } from '../test-hill/things.js';
import * as land_ from './land.js';
import { homes, shoreWork } from './props.js';
const { N, H, land, where, tr, spot, heading, noise, ground, woods, wetMap } = land_, wetland = wetMap();

function build_({ scene, U, tracks, lampM, wide, long }) {
scene.add(ground(U, tracks, wide, long), woods(), homes(), shoreWork());
const [ex, ez] = spot(N), [ridge] = far(); ridge.scale.set(2.6, .62, 2.6); ridge.position.set(ex, 0, ez + 480 * 2.6); scene.add(ridge);
/* woods, grass and rocks, kept in 60 meter stretches so only the ones around you are drawn */
const K = touch ? .5 : 1, SECT = Math.ceil((N + 60) / STEP), P = pines(U), O = oak(U), [gg, gm] = grass(U), [, cracked] = rocks(), sects = [];
for (const c of [P.trunk, O.trunk]) c[1].color = new T.Color(1.25, 1.2, 1.1);
const VIEWS = [[455, 520], [880, 960], [1115, 1200]], open = s => VIEWS.some(([a, b]) => s > a && s < b); // gaps in the woods to see the lake
for (const c of [P.crown, O.crown]) c.depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: c[1].map, alphaTest: .42, side: T.DoubleSide });
for (let q = 0; q < SECT; q++) {
  const L = { solid: [], many: [] }, many = (part, n) => { const m = new Many(scene, part[0], n, part[1]); if (part.depth) m.m.customDepthMaterial = part.depth; L.many.push(m); return m; }, pt = many(P.trunk, 130), pc = many(P.crown, 130), ot = many(O.trunk, 130), oc = many(O.crown, 130), gr = many([gg, gm], 900), rk = many(cracked, 16), t = []; sects.push(L); gr.m.layers.set(1); gr.flat = true; if (q < SECT - 4) for (const m of [pt, pc, ot, oc, rk]) m.m.layers.set(1); // the lake mirrors only the woods beside it
  for (let i = 0; t.length < 175 * K && i < 700; i++) { const id = q * 700 + i, near = hash(id + .3) < .42, s = (q - .5 + hash(id)) * STEP, side = (hash(id + .5) < .5 ? -1 : 1) * (near ? 6.6 + hash(id + .7) * 11 : 16 + hash(id + .7) * 82), [x, z] = spot(s, side), y = H(x, z); if (y < 1.3 || Math.abs(tr.u) < 6.2 && tr.s > -8 || (tr.s > N - 45 && Math.abs(tr.u) < 12) || (open(tr.s) && hash(id + .6) < .93) || t.some(o => Math.hypot(o.x - x, o.z - z) < 2.8)) continue; const k = .66 + hash(id + .9) * .5, pine = noise(x * .012 + 3, z * .012) + hash(id + .2) * .5 < .74; t.push({ x, z, r: pine ? .32 : .38, s: k, y }); for (const m of pine ? [pt, pc] : [ot, oc]) m.put(x, y - .25, z, i * 1.7, k, (hash(i) - .5) * .08, (hash(i + 4) - .5) * .08); }
  for (let i = 0; i < 900 * K; i++) { const id = q * 900 + i, s = (q - .5 + hash(id + .11)) * STEP, [x, z] = spot(s, (i % 2 ? 1 : -1) * (4.4 + Math.pow(hash(id + .37), 2.2) * 24)), y = H(x, z); if (y > .15 && Math.abs(tr.u) > 4) gr.put(x, y, z, i, .5 + hash(id + .77) * .8 + noise(x * .2, z * .2) * .45); }
  const stone = (s, side, k) => { const [x, z] = spot(s, side), y = H(x, z); if (Math.abs(tr.u) < 4.6 + k || tr.s > N - 2 && Math.abs(tr.u) < 4) return; rk.put(x, y + k * .12, z, x * 3 + z, k, 0, (hash(x) - .5) * .5); L.solid.push({ x, z, r: k * .95, y }); };
  if (q % 2 && q < SECT - 2) { const side = hash(q) < .5 ? -1 : 1, k = 1.6 + hash(q + 5) * 2, s = (q + hash(q + 8) - .5) * STEP; stone(s, side * (5.2 + k), k); stone(s + k * 1.4, side * (6.4 + k), k * .5); }
  if (q >= SECT - 2) for (let i = 0; i < 14; i++) stone(N + hash(i + q) * 5 - 1, (i % 2 ? 1 : -1) * (4.5 + i * 1.6), .5 + hash(i + 5));
  L.solid.push(...t); for (const m of L.many) { m.done(); if (m.m.count) m.m.computeBoundingSphere(); m.m.frustumCulled = true; }
}
const shoreTrees = new Many(scene, P.plain[0], 3600, paint({ color: '#8a9a6a', roughness: 1 })); shoreTrees.m.castShadow = false; // the far shore's tree line
for (let i = 0, a = 0; a < 3600 * K && i < 60000; i++) { const x = ex + (hash(i) - .5) * 2900, z = ez + 700 - hash(i + .4) * 2300, y = land(x, z); if (y < 1 || y > 9) continue; where(x, z); if (Math.abs(tr.u) < 100 && tr.s < N + 60) continue; shoreTrees.put(x, y - .5, z, i, .75 + hash(i + .8) * .6); a++; } shoreTrees.done();
const near = (s, all) => { const at = s / STEP; sects.forEach((L, q) => { const d = q - at, y = all || d > -2.2 && d < 6; for (const m of L.many) { m.m.visible = y && m.m.count > 0 && (!m.flat || Math.abs(d) < 2.6); m.m.castShadow = !m.flat && d > -1.6 && d < 1.8; } }); }

const [boards, lanterns] = jetty(), pier = new T.Group(), pierM = new T.Mesh(boards, paint({ roughness: .8 })); pierM.castShadow = pierM.receiveShadow = true; pier.add(pierM, new T.Mesh(lanterns, lampM)); pier.position.set(ex, 0, ez); pier.rotation.y = -heading(N); scene.add(pier);
const posts = [], bulbs = []; for (const s of [22, 150, 290, 420, 560, 690, 830, 960, 1090, 1210, 1300]) for (const e of [-1, 1]) { const [x, z] = spot(s, e * 5.6), y = H(x, z); posts.push([cyl(.06, .08, 2.4, 7), '#4b3426', [x, y + 1.1, z]], [box(.3, .05, .3), '#2b2422', [x, y + 2.62, z]]); bulbs.push([box(.2, .28, .2), '#fff', [x, y + 2.44, z]]); }
const pm = new T.Mesh(build(...posts), paint()); pm.castShadow = true; scene.add(pm, new T.Mesh(build(...bulbs), lampM));
{ const b = sign(['Glenora Trail', 'Lake Anna, Virginia']), [x, z] = spot(13, 4.9); b.position.set(x, H(x, z), z); b.rotation.y = -heading(13) - .35; scene.add(b); }
return { solid: sects.map(q => q.solid), near };
}
ride({ id: 'lake-anna', name: 'Lake Anna', where: 'Glenora Trail, Virginia', label: 'A rider going down the Glenora Trail to Lake Anna', end: 'from the ridge to the lake', points: t => 2400 - t * 12, land: land_, long: 1400, build: build_,
  mist: { lake: 'texture2D(tWet,(q.xz-uWet.xy)/uWet.z).r', head: 'uniform sampler2D tWet;uniform vec3 uWet;', u: { tWet: { value: wetland.t }, uWet: { value: wetland.o } } } });
