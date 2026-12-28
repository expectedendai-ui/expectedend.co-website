// What stands around the lake: the real homes, docks and Route 208 bridge.
import * as T from 'three';
import { build, box, cyl, paint } from '../shared-2/models.js';
import { hash } from '../shared-2/kit.js';
import { MAP, land } from './land.js';
export function homes() {
  const roof = new T.CylinderGeometry(.62, .62, 1.06, 3); roof.rotateX(Math.PI / 2); roof.rotateZ(Math.PI); const g = build([box(1, 1, 1), '#ffffff', [0, .5, 0]], [roof, '#5b5a60', [0, 1.12, 0], [0, 0, 0], [1.02, .55, 1]]), m = new T.InstancedMesh(g, paint({ roughness: .9 }), MAP.homes.length), o = new T.Object3D(), c = new T.Color(), tint = ['#d9cdb8', '#b9c3c4', '#a98f74', '#e6e2d8', '#8f9a8c', '#b5745a'];
  MAP.homes.forEach(([x, z, w, l, a], i) => { o.position.set(x, land(x, z) - 1, z); o.rotation.set(0, -a, 0); o.scale.set(w, 7.5 + hash(i) * 3, l); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(tint[hash(i + 3) * 6 | 0])); }); m.frustumCulled = false; return m;
}
export function shoreWork() { // docks and the bridge, from the map
  const p = [], beam = (a, b, w, h, y, c) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > .5) p.push([box(w, h, l + w * .5), c, [(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2], [0, Math.atan2(b[0] - a[0], b[1] - a[1]), 0]]); };
  for (const d of MAP.piers) for (let i = 1; i < d.length; i++) { beam(d[i - 1], d[i], 2.4, .3, 1.1, '#8a7660'); p.push([cyl(.2, .2, 4, 6), '#5d4a3a', [d[i][0], 0, d[i][1]]]); }
  for (const b of MAP.bridge) for (let i = 1; i < b.length; i++) { const [A, B] = [b[i - 1], b[i]], l = Math.hypot(B[0] - A[0], B[1] - A[1]); beam(A, B, 13, 1.6, 10, '#a9a69c'); beam(A, B, 13.6, .5, 11.4, '#c9c6bb'); for (let k = 0; k < l; k += 24) for (const s of [-4, 4]) { const t = k / l, x = A[0] + (B[0] - A[0]) * t, z = A[1] + (B[1] - A[1]) * t, q = Math.atan2(B[0] - A[0], B[1] - A[1]); p.push([cyl(.8, .8, 16, 8), '#8f8c84', [x + Math.cos(q) * s, 2, z - Math.sin(q) * s]]); } }
  return new T.Mesh(build(...p), paint({ roughness: .9 }));
}
