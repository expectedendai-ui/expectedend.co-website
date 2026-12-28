// What stands along the beach: coconut palms, glass towers, art deco hotels, lifeguard towers, umbrellas, the bridge, the pier and the beach ball water tower.
import * as T from 'three';
import { build, box, cyl, cone, ball, paint } from '../shared-2/models.js';
import { hash } from '../shared-2/kit.js';
import { tube, canvas, leafy } from '../test-hill/things.js';
import { MAP, N, A, B, spot, level, heading, sea, H } from './land.js';
const V = (...a) => new T.Vector3(...a);
export { palm } from './palm.js';

/* towers: floors, balconies and windows drawn in the shader, lit at random after dark */
const dusk = { value: 0 };
export function facade() {
  const m = new T.MeshStandardMaterial({ roughness: .75 });
  m.onBeforeCompile = s => { s.uniforms.uDusk = dusk; s.vertexShader = 'varying vec3 vF;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
 {float sx=length(instanceMatrix[0].xyz),sz=length(instanceMatrix[2].xyz),l=abs(normal.x)>.999?sz:abs(normal.z)>.999?sx:3.14*sx;vF=vec3(uv.x*l,(instanceMatrix*vec4(position,1.)).y,abs(normal.y)>.5?0.:1.);}`);
    s.fragmentShader = 'varying vec3 vF;uniform float uDusk;float hh(vec2 p){p=fract(p*vec2(.1234,.4561));p+=dot(p,p+45.32);return fract(p.x*p.y);}float win=0.,lit=0.;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
 {vec2 q=vec2(vF.x/3.6,vF.y/3.3),f=fract(q),id=floor(q);float k=smoothstep(.3,1.1,fwidth(q.y)),slab=smoothstep(.22,.18,f.y),post=smoothstep(.1,.07,f.x);win=mix(1.-max(slab,post),.68,k)*vF.z;float r=hh(id+.5);lit=win*mix(step(.7,r)*(.35+r*.6),.24,k);
 vec3 glass=mix(vec3(.16,.26,.29),vec3(.34,.48,.52),mix(hh(id+9.),.5,k));diffuseColor.rgb=mix(diffuseColor.rgb*mix(1.,.72+.28*smoothstep(.0,.2,f.y),1.-k),glass,win);}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.12,win);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=.75*win;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.70,.38)*lit*uDusk*1.15;'); };
  return m;
}
export function towers() { // the real towers by the beach, and downtown Miami across the bay
  const all = [...MAP.towers.map(t => [...t, 0]), ...MAP.city.map(t => [...t, 0])], near = MAP.towers.length, o = new T.Object3D(), c = new T.Color(), tint = ['#f4efe6', '#e9e4da', '#dfe6e6', '#f2e2d0', '#ffffff'], g = new T.Group(), mat = facade(), round = cyl(.5, .5, 1, 22); round.rotateY(.07);
  const kinds = [new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), mat, all.length * 2), new T.InstancedMesh(round, mat, all.length)]; for (const m of kinds) { m.count = 0; m.frustumCulled = false; g.add(m); }
  const put = (m, x, y, z, w, h, l, i) => { o.position.set(x, y + h / 2, z); o.scale.set(w, h, l); o.updateMatrix(); m.setColorAt(m.count, c.set(tint[hash(i + 2) * 5 | 0])); m.setMatrixAt(m.count++, o.matrix); };
  all.forEach(([x, z, w, l, h], i) => { const r = i < near && hash(i + 5) < .26; put(kinds[+r], x, 0, z, w, h, l, i); if (i < near) { put(kinds[0], x, h, z, w * .55, 5, l * .55, i); if (hash(i + 8) < .5 && [-1, 1].every(a => [-1, 1].every(b => sea(x + a * w * .7, z + b * l * .7) < -4))) put(kinds[0], x, 0, z, w * 1.35, 9, l * 1.35, i + 1); } }); return g;
}
export const night = v => { dusk.value = v; };

/* a three floor art deco hotel facing +z, and its neon */
export function deco() {
  const P = [[box(13, 10.6, 14), '#ffffff', [0, 5.3, 0]], [cyl(1.6, 1.6, 10.6, 14), '#ffffff', [-6, 5.3, 6]], [cyl(1.6, 1.6, 10.6, 14), '#ffffff', [6, 5.3, 6]], [box(2.6, 13.4, 1.4), '#ffffff', [0, 6.7, 7.2]], [box(1.5, 1.8, 1), '#ffffff', [0, 14.2, 7.1]], [box(9.6, 1, 10), '#ffffff', [0, 11.1, 0]], [box(8.4, .2, 3), '#ffffff', [0, 3.1, 8.6]], [box(2, 2.5, .2), '#31424b', [0, 1.3, 7.95]]], L = [];
  for (let f = 0; f < 3; f++) for (const s of [-1, 1]) { P.push([box(4.3, 1.5, .12), '#2e444e', [s * 3.7, 1.9 + f * 3.3, 7.02]], [box(4.9, .16, .8), '#ffffff', [s * 3.7, 2.9 + f * 3.3, 7.3]], [box(.12, 1.5, .16), '#ffffff', [s * 3.7, 1.9 + f * 3.3, 7.06]]); for (let k = 0; k < 4; k++) P.push([box(.08, 1.4, 1.7), '#2e444e', [s * 6.52, 1.9 + f * 3.3, 3 - k * 3]]); L.push([box(4.9, .1, .1), '#fff', [s * 3.7, 2.9 + f * 3.3, 7.74]]); }
  for (const s of [-1, 1]) { L.push([box(.12, 12, .12), '#fff', [s * .95, 7, 7.98]], [cyl(.12, .12, 3, 8), '#fff', [s * 3.6, 1.55, 9.8]]); } L.push([box(8.4, .12, .12), '#fff', [0, 3.1, 10.14]]);
  return [build(...P), build(...L)];
}
export const DECO = ['#f7b8b4', '#a9ded0', '#f8e3a4', '#b9d3f0', '#f6cfa6', '#fff6ea', '#cdb8e6'], NEON = ['#ff3d8a', '#22d8ff', '#ffb02a', '#7dff9a', '#c06bff'];

export function guard([a, b, c]) { // a lifeguard tower facing +z
  const P = []; for (const x of [-1.3, 1.3]) for (const z of [-1.2, 1.2]) P.push([box(.16, 2.4, .16), '#f7f3ea', [x, .8, z]]);
  P.push([box(4.2, .16, 4), c, [0, 2, .2]], [box(2.6, 2.1, 2.3), a, [0, 3.1, -.3]], [box(1.7, .9, .08), '#2e444e', [0, 3.35, .88]], [box(2.66, .3, 2.36), b, [0, 2.4, -.3]], [cone(2.6, 1.1, 4), b, [0, 4.75, -.3], [0, Math.PI / 4, 0]], [cyl(.03, .03, 1.6, 6), '#fff', [0, 5.8, -.3]], [box(.7, .42, .03), c, [.36, 6.3, -.3]]);
  for (const x of [-2, 2]) P.push([box(.07, .07, 4), b, [x, 2.95, .2]], ...[-1.7, .2, 2.1].map(z => [box(.07, .95, .07), '#f7f3ea', [x, 2.5, z]])); P.push([box(1.1, .1, 4.4), c, [0, 1, -3.8], [-.47, 0, 0]], [box(4, .07, .07), b, [0, 2.95, 2.15]]); return build(...P);
}
export const GUARDS = [['#ff8fa8', '#ffd24a', '#38c3c9'], ['#ffd24a', '#ff6f4e', '#3a86d6'], ['#5fd0c5', '#ff5fa0', '#fff1c4'], ['#a98be8', '#7be0a4', '#ffb14a']];
export function umbrella() { const P = [[cyl(.035, .035, 2.5, 6), '#ffffff', [0, 1.1, 0]]]; for (let i = 0; i < 8; i++) P.push([new T.ConeGeometry(1.5, .62, 2, 1, true, i * .7854, .7854), i % 2 ? '#ffffff' : '#8c8c8c', [0, 2.35, 0]]); for (const s of [-1, 1]) P.push([box(.62, .1, 1.3), '#ffffff', [s * .75, .38, .3]], [box(.62, .1, .75), '#ffffff', [s * .75, .62, -.62], [.7, 0, 0]]); return build(...P); }

export function bridge() { // Haulover Inlet: a deck that follows the ride
  const P = [], st = 4; for (let s = A; s < B; s += st) { const [x0, z0] = spot(s), [x1, z1] = spot(s + st), y0 = level(s), y1 = level(s + st), l = Math.hypot(x1 - x0, z1 - z0), mid = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]; if (level(s) < 3) continue;
    const add = (w, h, u, y, c) => { const [a, b] = spot(s + st / 2, u); P.push([box(w, h, Math.hypot(l, y1 - y0) * 1.03).rotateX(-Math.atan2(y1 - y0, l)).rotateY(Math.atan2(x1 - x0, z1 - z0)), c, [a, mid[1] + y, b]]); }; add(10.8, .9, 0, -.47, '#a9a59b'); add(.16, .02, 0, 0, Math.round((s - A) / st) % 2 ? '#f0ede2' : '#a9a59b'); add(.35, 1, 5.2, .5, '#ddd7c8'); add(.35, 1, -5.2, .5, '#ddd7c8'); add(.12, .12, 5.2, 1.3, '#5fb8b4'); add(.12, .12, -5.2, 1.3, '#5fb8b4');
    if (Math.round((s - A) / st) % 6 === 3) { const [a, b] = spot(s); P.push([box(9.5, 1.1, 1.8), '#8f8b82', [a, y0 - 1.4, b], [0, -heading(s), 0]]); for (const u of [-3.4, 3.4]) { const [p, q] = spot(s, u); P.push([cyl(.8, .8, y0 + 4, 12), '#a09c92', [p, (y0 - 5.8) / 2, q]]); } } }
  return new T.Mesh(build(...P), paint({ roughness: .9 }));
}
export function pier(solid) { // Dania Beach pier: the ride goes under it
  const s0 = MAP.marks.dania, [x0, z0] = spot(s0), r = -heading(s0), g = new T.Group(), P = [], Y = 6.4, along = u => { const [x, z] = spot(s0, u); return [x, z]; };
  for (let u = 13; u > -150; u -= 1) P.push([box(.94, .12, 5), ['#8a6a4c', '#96765a', '#7b5d43'][hash(u) * 3 | 0], [u, Y, 0]]);
  for (let u = 13; u > -150; u -= 9) for (const s of [-1, 1]) { P.push([cyl(.2, .22, 13, 8), '#6b5646', [u, Y - 6.4, s * 2.2]], [box(9, .09, .09), '#7b5d43', [u - 4.5, Y + 1.1, s * 2.4]], [box(9, .07, .07), '#7b5d43', [u - 4.5, Y + .6, s * 2.4]], [box(.12, 1.1, .12), '#5d4433', [u, Y + .6, s * 2.4]]); if (Math.abs(u) < 30) { const [x, z] = spot(s0 + s * 2.2, u); solid(x, z, .25, H(x, z)); } }
  P.push([box(9, 3.4, 4.4), '#e8dcc3', [-100, Y + 1.7, 0]], [box(10, .3, 5.6), '#3d8f95', [-100, Y + 3.5, 0]]); const m = new T.Mesh(build(...P), paint({ roughness: .9 })); m.castShadow = m.receiveShadow = true; g.add(m); g.position.set(x0, 0, z0); g.rotation.y = r; return g;
}
export function beachBall() { // Hallandale Beach's water tower
  const P = [[cyl(1.5, 2.6, 30, 18), '#f4f1e8', [0, 15, 0]], [cyl(4, 1.5, 4, 18), '#f4f1e8', [0, 31, 0]]], C = ['#e8372e', '#ffffff', '#ffc62b', '#ffffff', '#1f7fd1', '#ffffff']; for (let i = 0; i < 6; i++) P.push([new T.SphereGeometry(7.6, 8, 22, i * 1.0472, 1.0472), C[i], [0, 38, 0]]); P.push([cyl(1.5, 1.5, .3, 18), '#ffffff', [0, 45.6, 0]]); const m = new T.Mesh(build(...P), paint({ roughness: .5 })); m.castShadow = true; return m;
}
export function ship() { // a cruise ship offshore
  const P = [[box(26, 12, 190), '#ffffff', [0, 5, 0]], [new T.CylinderGeometry(13, 13, 12, 3), '#ffffff', [0, 5, 97], [0, 0, 0], [1, 1, 2.2]], [box(26.4, 2, 190), '#1f4f86', [0, .6, 0]]]; for (let i = 0; i < 7; i++) P.push([box(25 - i * .7, 3, 160 - i * 9), '#ffffff', [0, 13 + i * 3.4, -4]], [box(25.4 - i * .7, 1.1, 156 - i * 9), '#33505f', [0, 13 + i * 3.4, -4]]); P.push([box(9, 10, 16), '#1f4f86', [0, 40, -50]]); return new T.Mesh(build(...P), paint({ roughness: .6 }));
}
