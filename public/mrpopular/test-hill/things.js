// Pines, grass, rocks, the dock, the bike and the R-Scooter. Each has a plain version (what you get without the switch).
import * as T from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { build, box, cyl, cone, ball, paint } from '../shared-2/models.js';
import { hash, ss } from '../shared-2/kit.js';
import { noise } from './land.js';
const V = (...a) => new T.Vector3(...a), UP = V(0, 1, 0);
export const tube = (a, b, r, c, r2 = r, n = 10) => { const A = V(...a), B = V(...b), g = cyl(r2, r, A.distanceTo(B), n); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(UP, B.clone().sub(A).normalize())); g.translate(...A.add(B).multiplyScalar(.5).toArray()); return [g, c]; };
export const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };

/* leaves: light glows through them when the sun is behind */
export function leafy(U, map, sway) {
  const m = new T.MeshStandardMaterial({ map, alphaTest: .42, side: T.DoubleSide, roughness: .9, vertexColors: true });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = 'uniform float uT;varying vec3 vL;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nvec4 wp=instanceMatrix*vec4(position,1.);transformed.xz+=vec2(sin(uT*1.6+wp.x*.4+wp.z*.3),cos(uT*1.3+wp.z*.5))*${sway};`);
    s.fragmentShader = 'uniform float sss,noise;\n' + s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);').replace('#include <opaque_fragment>', '{vec3 L=directionalLights[0].direction;float b=pow(max(dot(-normalize(vViewPosition),L),0.),3.);outgoingLight+=diffuseColor.rgb*directionalLights[0].color*vec3(.95,1.1,.5)*(b*.62+.07)*sss;}\n#include <opaque_fragment>'); };
  return m;
}
export function pines(U) { // Virginia pines: a long bare trunk with the green up high
  const map = canvas(256, 256, (x, w) => { x.lineCap = 'round'; for (let i = 0; i < 900; i++) { const t = Math.random(), bx = 128 + (Math.random() - .5) * 20, by = 246 - t * 200, a = -Math.PI / 2 + (Math.random() - .5) * 2.7, l = 26 + Math.random() * 46 * (1 - t * .4); x.strokeStyle = `hsl(${78 + Math.random() * 26} ${34 + Math.random() * 18}% ${20 + Math.random() * 24}%)`; x.lineWidth = 1.6 + Math.random() * 1.8; x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx + Math.cos(a) * l * .6, by + Math.sin(a) * l * .6, bx + Math.cos(a) * l, by + Math.sin(a) * l + 9); x.stroke(); } x.strokeStyle = '#4a3020'; x.lineWidth = 5; x.beginPath(); x.moveTo(128, 256); x.lineTo(128, 70); x.stroke(); });
  const p = [], n = [], uv = [], c = [], q = new T.Quaternion(), e = new T.Euler(), limbs = [];
  for (let i = 0; i < 46; i++) { const t = i / 45, y = 7.2 + t * 9.6, a = i * 2.4, L = (1 - t * .75) * (2.5 + hash(i) * 1.5), tilt = .25 + t * .75 - hash(i + 7) * .3, mid = V(Math.sin(a) * L * .55, y + tilt * L * .4, Math.cos(a) * L * .55); if (i % 3 === 0) limbs.push(tube([0, y - .3, 0], [Math.sin(a) * L * .9, y + tilt * L * .5, Math.cos(a) * L * .9], .06, '#4a3426', .02, 5));
    for (const roll of [0, 1.57]) { const s = 1.5 + L * .42; q.setFromEuler(e.set(1.2 - tilt * .5, a, 0, 'YXZ')).multiply(new T.Quaternion().setFromAxisAngle(UP, roll)); const v = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, yy]) => V(x * s * .8, yy * s, 0).applyQuaternion(q).add(mid)), shade = .62 + .38 * t + hash(i + roll) * .15; for (const k of [0, 1, 2, 0, 2, 3]) { p.push(...v[k].toArray()); const nn = v[k].clone().sub(V(0, 10.5, 0)).normalize().lerp(UP, .3).normalize(); n.push(nn.x, nn.y, nn.z); uv.push(k === 0 || k === 3 ? 0 : 1, k < 2 ? 0 : 1); c.push(shade, shade, shade); } } }
  const g = new T.BufferGeometry(); for (const [k, a, s] of [['position', p, 3], ['normal', n, 3], ['uv', uv, 2], ['color', c, 3]]) g.setAttribute(k, new T.Float32BufferAttribute(a, s));
  const trunk = build(tube([0, -1, 0], [.12, 9, 0], .27, '#6b4a38', .19, 9), tube([.12, 9, 0], [0, 17, 0], .19, '#7a4f38', .05, 8), ...limbs);
  const bark = paint({ roughness: .95 }); bark.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = 'varying vec3 vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;'); s.fragmentShader = 'uniform float noise;varying vec3 vO;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n{float a=atan(vO.x,vO.z);vec2 q=vec2(a*2.546,vO.y*3.1);q+=vec2(sin(vO.y*7.+a*2.)*.28,sin(a*3.+vO.y*2.3)*.55+sin(a*7.)*.3);q.x+=step(.5,fract(q.y*.5))*.5;vec2 f=abs(fract(q)-.5);float id=fract(sin(dot(floor(q),vec2(12.9,78.2)))*43758.5);diffuseColor.rgb*=mix(1.,(.62+.5*id)*(.5+.5*smoothstep(.5,.34,max(f.x,f.y))),noise);}'); };
  return { trunk: [trunk, bark], crown: [g, leafy(U, map, '.05')], plain: [build([cyl(.25, .3, 6, 7), '#6d452f', [0, 3, 0]], [cone(3.2, 7, 7), '#2f8a45', [0, 8, 0]], [cone(2.5, 6, 7), '#35994d', [0, 11.5, 0]], [cone(1.6, 5, 7), '#3ba755', [0, 14.6, 0]]), paint({ flatShading: true })] };
}
export function grass(U) {
  const map = canvas(128, 128, x => { for (let i = 0; i < 70; i++) { const b = 14 + Math.random() * 100, h = 50 + Math.random() * 72, l = (Math.random() - .5) * 46; x.fillStyle = `hsl(${58 + Math.random() * 42} ${26 + Math.random() * 20}% ${20 + Math.random() * 24}%)`; x.beginPath(); x.moveTo(b - 2.6, 128); x.quadraticCurveTo(b, 128 - h * .6, b + l, 128 - h); x.quadraticCurveTo(b + 3, 128 - h * .5, b + 2.6, 128); x.fill(); } });
  const p = [], n = [], uv = [], c = []; for (const a of [0, 1.05, 2.1]) for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) { p.push(Math.cos(a) * x * .55, y * .75 - .04, Math.sin(a) * x * .55); n.push(0, 1, 0); uv.push(x * .5 + .5, y); const s = .55 + y * .5; c.push(s, s, s); }
  const g = new T.BufferGeometry(); for (const [k, a, s] of [['position', p, 3], ['normal', n, 3], ['uv', uv, 2], ['color', c, 3]]) g.setAttribute(k, new T.Float32BufferAttribute(a, s)); return [g, leafy(U, map, '.07*position.y')];
}
export function rocks(fine = 28) { // the same rock twice: smooth, and pushed into ledges and cracks
  const mk = (detail, crack) => { let g = new T.IcosahedronGeometry(1, detail); if (crack) { g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g); } const P = g.attributes.position, v = V(), c = []; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const s = 1 + (noise(v.x * 1.3 + 5, v.y * 1.3 + v.z * 1.7) - .5) * .7; v.multiplyScalar(s); let shade = .85; if (crack) { const w = noise(v.x * 1.4 + 3, v.z * 1.4), y = v.y * 2.4 + w * 2.6 + v.x * .5, ledge = Math.abs(y - Math.floor(y) - .5) * 2, j = noise(v.x * 6 + v.y * 2, v.z * 6 - v.y), cut = 1 - Math.min(1, Math.abs(noise(v.x * 2.6 + 8, v.z * 2.6 + v.y * 1.1) - .5) * 14); v.multiplyScalar(1 - .10 * Math.pow(ledge, 6) - .15 * cut + (j - .5) * .2); shade = .8 - .4 * Math.pow(ledge, 6) - .5 * cut + (j - .5) * .7; } v.y *= .8; P.setXYZ(i, v.x, v.y, v.z); c.push(shade * .30, shade * .265, shade * .235); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g; };
  return [[mk(3, false), paint()], [mk(fine, true), paint({ roughness: .85 })]];
}
export function dock() {
  const p = [], n = 46; for (let i = 0; i < n; i++) p.push([box(4.5, .1, .92), ['#8a6a4c', '#7b5d43', '#96765a', '#846349'][hash(i) * 4 | 0], [0, 0, 544.5 + i]]); const wood = [];
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) wood.push([cyl(.14, .16, 7, 8), '#5d4433', [s * 2.35, -2.6, 545 + i * 5.5]]);
  return { planks: p, wood };
}

/* the rides. +z is forward, y=0 is the ground */
const metal = '#c9ced6', dark = '#23262c', tire = '#17181b';
function wheel(r, knobs, w) {
  const t = [[new T.TorusGeometry(r - w, w, 10, 44), tire, [0, 0, 0], [0, Math.PI / 2, 0]]], m = [[new T.TorusGeometry(r - w * 2.1, w * .45, 6, 40), dark, [0, 0, 0], [0, Math.PI / 2, 0]]];
  if (knobs) { for (let i = 0; i < 40; i++) { const a = i / 40 * 6.2832; for (const x of i % 2 ? [-.018, .018] : [-.032, 0, .032]) t.push([box(.014, .012, .022), tire, [x, Math.cos(a) * (r + .001), Math.sin(a) * (r + .001)], [a, 0, 0]]); } for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832, s = i % 2 ? .035 : -.035, b = a + (i % 4 < 2 ? .28 : -.28); m.push(tube([s, Math.cos(b) * .03, Math.sin(b) * .03], [0, Math.cos(a) * (r - w * 2), Math.sin(a) * (r - w * 2)], .0022, metal, .0022, 4)); } m.push([cyl(.032, .032, .1, 12), dark, [0, 0, 0], [0, 0, Math.PI / 2]], [new T.TorusGeometry(.085, .009, 4, 26), metal, [.05, 0, 0], [0, Math.PI / 2, 0]]); }
  else m.push([cyl(r - w * 2.1, r - w * 2.1, .05, 28), '#3a3e46', [0, 0, 0], [0, 0, Math.PI / 2]], [cyl(.035, .035, .066, 16), metal, [0, 0, 0], [0, 0, Math.PI / 2]], ...Array.from({ length: 6 }, (_, i) => [box(.056, .02, .034), dark, [0, Math.cos(i * 1.047) * .058, Math.sin(i * 1.047) * .058], [i * 1.047, 0, 0]]));
  return [build(...t), build(...m)];
}
export function rides(U) {
  const color = new T.MeshStandardMaterial({ color: '#ffb01a', roughness: .28, metalness: .1 }), hard = paint({ roughness: .3, metalness: .75 }), soft = paint({ roughness: .95 }), light = new T.MeshStandardMaterial({ color: '#fff6de', emissive: '#ffe9b8', emissiveIntensity: 1 }), red = new T.MeshStandardMaterial({ color: '#ff3020', emissive: '#ff2010', emissiveIntensity: 1 }), glowC = new T.MeshStandardMaterial({ color: '#7af5ff', emissive: '#22d8ff', emissiveIntensity: 1 }), flat = paint({ flatShading: true });
  const add = (g, geo, mat) => { const m = new T.Mesh(geo, mat); m.castShadow = true; g.add(m); return m; }, group = (parent, ...p) => { const g = new T.Group(); g.position.set(...p); parent.add(g); return g; };
  const make = ({ wb, wf, r, knobs, w, pivot, tilt }) => { const all = new T.Group(), real = group(all, 0, 0, 0), plain = group(all, 0, 0, 0), deck = group(real, ...pivot), body = group(deck, ...pivot.map(v => -v)), front = group(real, ...pivot); front.rotation.order = 'XYZ'; const inner = group(front, ...pivot.map(v => -v)), [tg, mg] = wheel(r, knobs, w), wheels = [group(body, 0, r, wb), group(inner, 0, r, wf)]; for (const q of wheels) { add(q, tg, soft); add(q, mg, hard); } return { all, real, plain, deck, body, front, inner, wheels, tilt, r }; };

  /* bike */
  const B = make({ wb: -.62, wf: .64, r: .37, knobs: true, w: .036, pivot: [0, .9, .34] });
  add(B.body, build(tube([0, .4, -.1], [0, .86, .31], .034, '#fff', .042), tube([0, .72, -.2], [0, .92, .32], .024, '#fff', .03), tube([0, .4, -.1], [0, .75, -.22], .022, '#fff'), ...[-1, 1].flatMap(s => [tube([s * .035, .42, -.12], [s * .06, .37, -.62], .017, '#fff', .012), tube([s * .03, .72, -.2], [s * .06, .37, -.62], .014, '#fff', .011)]), tube([0, .83, .295], [0, .97, .35], .036, '#fff')), color);
  add(B.body, build([cyl(.028, .028, .16, 12), metal, [0, .4, -.1], [0, 0, Math.PI / 2]], tube([0, .5, -.12], [0, .74, .04], .026, '#e8472b'), tube([0, .46, -.115], [0, .56, -.05], .034, dark), tube([0, .74, -.21], [0, .87, -.27], .015, metal), ...[-1, 1].map(s => tube([s * .02, .885, -.36], [s * .02, .885, -.2], .004, metal))), hard);
  add(B.body, build([ball(.1, 14, 8), dark, [0, .905, -.33], [0, 0, 0], [.8, .28, 1.2]], [ball(.07, 12, 8), dark, [0, .905, -.2], [0, 0, 0], [.4, .25, 1.5]]), soft);
  const crank = group(B.body, 0, .4, -.1); add(crank, build([cyl(.085, .085, .012, 24), dark, [.055, 0, 0], [0, 0, Math.PI / 2]], tube([.075, 0, 0], [.085, 0, .165], .012, metal), tube([-.075, 0, 0], [-.085, 0, -.165], .012, metal), [box(.1, .018, .09), dark, [.14, 0, .165]], [box(.1, .018, .09), dark, [-.14, 0, -.165]]), hard); B.crank = crank;
  add(B.inner, build(...[-1, 1].flatMap(s => [tube([s * .07, .72, .42], [s * .07, .37, .64], .024, '#fff')]), [box(.18, .03, .05), '#fff', [0, .76, .4], [.55, 0, 0]], [new T.CylinderGeometry(.41, .41, .1, 18, 1, true, -.5, 1.25), '#fff', [0, .37, .64], [0, 0, Math.PI / 2]]), color);
  add(B.inner, build(...[-1, 1].flatMap(s => [tube([s * .07, .92, .3], [s * .07, .7, .43], .017, metal), tube([s * .03, 1.005, .36], [s * .2, 1.03, .34], .013, dark), tube([s * .2, 1.03, .34], [s * .4, 1.045, .3], .012, dark), tube([s * .27, 1.035, .335], [s * .2, 1.02, .4], .005, metal)]), [box(.05, .05, .09), dark, [0, .99, .36]]), hard);
  add(B.inner, build(...[-1, 1].map(s => tube([s * .3, 1.04, .32], [s * .41, 1.047, .3], .019, '#111'))), soft); add(B.inner, build([cyl(.035, .03, .06, 14), '#fff', [0, .93, .43], [Math.PI / 2, 0, 0]]), light); add(B.body, build([box(.05, .03, .02), '#fff', [0, .84, -.42]]), red);
  B.fix = { gripL: [.36, 1.045, .31], gripR: [-.36, 1.045, .31], footL: [.13, .5, .03], footR: [-.13, .5, -.3] }; B.lamp = [0, .94, .46];
  B.pose = { ride: { hips: [0, 1.08, -.32], hipPitch: .55, lean: .95, head: .05 }, tuck: { hips: [0, .98, -.4], hipPitch: .75, lean: 1.2, head: 0 }, air: { hips: [0, 1.12, -.3], hipPitch: .4, lean: .75, head: .15 }, land: { hips: [0, .93, -.42], hipPitch: .6, lean: 1.05, head: 0 } };
  add(B.plain, build([box(.1, .7, .7), dark, [0, .36, -.62]], [box(.1, .7, .7), dark, [0, .36, .64]], [box(.1, .12, 1.1), '#ffb01a', [0, .62, 0]], [box(.1, .6, .1), '#ffb01a', [0, .75, .4]], [box(.8, .08, .08), dark, [0, 1.05, .32]], [box(.15, .1, .3), dark, [0, .9, -.3]]), flat);

  /* R-Scooter */
  const S = make({ wb: -.52, wf: .56, r: .135, w: .032, pivot: [0, .5, .47] });
  const label = (w, h, size) => canvas(w, h, x => { x.fillStyle = '#ffffff'; x.font = `800 ${size}px "Mona Sans",Figtree,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('R-SCOOTER', w / 2, h / 2); }), decal = label(512, 80, 66);
  add(S.body, build([box(.2, .07, .78), dark, [0, .165, -.06]], [cyl(.1, .1, .07, 20, 1), dark, [0, .165, -.45]], [box(.05, .05, .14), dark, [0, .16, -.55]], tube([0, .17, .3], [0, .3, .47], .04, dark, .034)), hard);
  add(S.body, build([box(.206, .022, .8), '#fff', [0, .178, -.06]], [new T.CylinderGeometry(.16, .16, .08, 14, 1, true, 2.2, 1.9), '#fff', [0, .135, -.52], [0, 0, Math.PI / 2]], tube([0, .27, .43], [0, .42, .5], .045, '#fff', .04)), color); add(S.body, build([box(.17, .008, .7), '#141518', [0, .205, -.06]], ...Array.from({ length: 7 }, (_, i) => [box(.12, .004, .03), '#2b2d33', [0, .211, -.34 + i * .09]])), soft);
  for (const s of [-1, 1]) { add(S.body, box(.006, .012, .74), glowC).position.set(s * .102, .142, -.06); const d = new T.Mesh(new T.PlaneGeometry(.42, .066), new T.MeshBasicMaterial({ map: decal, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })); d.position.set(s * .1045, .178, -.06); d.rotation.y = s * Math.PI / 2; S.body.add(d); }
  add(S.body, build([box(.06, .035, .012), '#fff', [0, .21, -.665]]), red);
  add(S.inner, build(tube([0, .3, .51], [0, 1.12, .4], .03, '#fff', .025), [new T.CylinderGeometry(.165, .165, .075, 14, 1, true, -.9, 1.9), '#fff', [0, .135, .56], [0, 0, Math.PI / 2]]), color);
  add(S.inner, build(...[-1, 1].flatMap(s => [tube([s * .05, .135, .56], [s * .045, .3, .515], .014, metal), tube([0, 1.12, .4], [s * .27, 1.13, .37], .015, dark), tube([s * .2, 1.13, .39], [s * .12, 1.12, .44], .005, metal)]), [box(.1, .05, .04), dark, [0, .3, .515]], [box(.075, .03, .12), dark, [0, 1.145, .39], [.35, 0, 0]], [cyl(.045, .05, .05, 16), dark, [0, .98, .43], [Math.PI / 2, 0, 0]]), hard);
  add(S.inner, build(...[-1, 1].map(s => tube([s * .17, 1.127, .38], [s * .275, 1.131, .37], .02, '#111'))), soft); add(S.inner, build([box(.05, .004, .06), '#fff', [0, 1.163, .385], [.35, 0, 0]]), glowC); add(S.inner, build([cyl(.037, .037, .02, 16), '#fff', [0, .98, .458], [Math.PI / 2, 0, 0]]), light);
  S.fix = { gripL: [.235, 1.13, .375], gripR: [-.235, 1.13, .375], footL: [.032, .285, .1], footR: [-.036, .285, -.27] }; S.lamp = [0, .98, .48];
  S.pose = { ride: { hips: [0, 1.02, -.17], hipPitch: .16, lean: .32, head: .02 }, tuck: { hips: [0, .9, -.33], hipPitch: .5, lean: .75, head: .02 }, air: { hips: [0, 1.02, -.16], hipPitch: .3, lean: .4, head: .15 }, land: { hips: [0, .82, -.3], hipPitch: .5, lean: .7, head: 0 } };
  add(S.plain, build([box(.22, .08, 1), '#ffb01a', [0, .18, 0]], [box(.08, .26, .26), dark, [0, .13, -.52]], [box(.08, .26, .26), dark, [0, .13, .56]], [box(.06, 1, .06), dark, [0, .65, .45]], [box(.6, .06, .06), dark, [0, 1.13, .38]]), flat);
  return { bike: B, scooter: S, mats: { color, hard, soft, light, red, glowC, flat } };
}

/* used by the places */
export const deck = d => 1.6 + 2.1 * Math.pow(ss(34, 60, d), 1.2); // the end dock's height, d meters past the shore
export function oak(U, leaf = () => `hsl(${76 + Math.random() * 34} ${36 + Math.random() * 20}% ${20 + Math.random() * 22}%)`) {
  const map = canvas(256, 256, x => { for (let i = 0; i < 420; i++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * 104, s = 7 + Math.random() * 8; x.save(); x.translate(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); x.rotate(Math.random() * 6.28); x.fillStyle = leaf(); x.beginPath(); x.ellipse(0, 0, s, s * .5, 0, 0, 6.28); x.fill(); x.restore(); } });
  const p = [], n = [], uv = [], c = [], limbs = [], q = new T.Quaternion(), e = new T.Euler();
  for (let i = 0; i < 58; i++) { const a = i * 2.4, k = 1 - 2 * (i + .5) / 58, r = Math.sqrt(1 - k * k), w = .72 + hash(i) * .36, mid = V(Math.sin(a) * r * 4.1 * w, 10.6 + k * 4.4 * w, Math.cos(a) * r * 4.1 * w), out = mid.clone().sub(V(0, 9.4, 0)).normalize(), shade = .5 + .5 * (k * .5 + .5) + hash(i + 9) * .16, s = 1.7 + hash(i + 5) * .8; if (i % 7 === 3) limbs.push(tube([0, 5.4 + hash(i) * 2, 0], mid.toArray(), .11, '#5d4d40', .03, 5)); q.setFromEuler(e.set(hash(i + 2) * 6, a, hash(i + 3) * 6)); const v = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => V(x * s, y * s, 0).applyQuaternion(q).add(mid)); for (const j of [0, 1, 2, 0, 2, 3]) { p.push(...v[j].toArray()); n.push(out.x, out.y, out.z); uv.push(j === 0 || j === 3 ? 0 : 1, j < 2 ? 0 : 1); c.push(shade, shade, shade); } }
  const g = new T.BufferGeometry(); for (const [k, a, s] of [['position', p, 3], ['normal', n, 3], ['uv', uv, 2], ['color', c, 3]]) g.setAttribute(k, new T.Float32BufferAttribute(a, s));
  return { trunk: [build(tube([0, -1, 0], [.15, 6, 0], .34, '#63564b', .22, 9), tube([.15, 6, 0], [0, 12, .3], .22, '#5d4d40', .06, 7), ...limbs), paint({ roughness: .95 })], crown: [g, leafy(U, map, '.05')] };
}
export function jetty() { // built down -z, meters past the shore; the caller turns it to face the lake
  const p = [], bulbs = []; for (let i = 0; i < 47; i++) p.push([box(4.5, .1, .92), ['#8a6a4c', '#7b5d43', '#96765a', '#846349'][hash(i) * 4 | 0], [0, deck(i) - .05, -i], [Math.atan2(deck(i + .5) - deck(i - .5), 1), 0, 0]]);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const z = 1 + i * 5.5, y = deck(z); p.push([cyl(.14, .16, 7, 8), '#5d4433', [s * 2.35, y - 2.58, -z]], [box(.24, .05, .24), '#2b2422', [s * 2.35, y + 1.17, -z]], [box(.24, .05, .24), '#2b2422', [s * 2.35, y + .88, -z]]); bulbs.push([box(.17, .24, .17), '#fff', [s * 2.35, y + 1.02, -z]]); }
  return [build(...p), build(...bulbs)];
}
export function sign(lines) { // a wooden trail sign
  const map = canvas(512, 256, x => { x.fillStyle = '#5a3c26'; x.fillRect(0, 0, 512, 256); x.strokeStyle = '#e9d9b4'; x.lineWidth = 8; x.strokeRect(16, 16, 480, 224); x.fillStyle = '#f3e6c4'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 66px "Mona Sans",Figtree,sans-serif'; x.fillText(lines[0], 256, 98, 440); x.font = '600 40px Figtree,sans-serif'; x.fillText(lines[1], 256, 172, 440); });
  const g = new T.Group(), a = new T.Mesh(build(...[-.85, .85].map(s => [cyl(.07, .09, 2.6, 8), '#4b3426', [s, 1, 0]]), [box(2.2, 1.12, .09), '#4b3020', [0, 1.75, 0]]), paint()), b = new T.Mesh(new T.PlaneGeometry(2.1, 1.04), new T.MeshStandardMaterial({ map, roughness: .9 })); b.position.set(0, 1.75, .05); a.castShadow = true; g.add(a, b); return g;
}
