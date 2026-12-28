// Paper Plane: glide between islands in the sky. Diving gives speed, rings give wind, the clouds below end the flight.
import * as T from 'three';
import { shell, world, puffs, heartGeo, glow, clamp, ss, damp, rnd, hash, SCALE, reduced, touch } from './kit.js';
import { Many, build, box, cyl, paint } from './models.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { looks } from './looks.js';
import { skyRock, top, worn } from './scenery.js';
import { oak, grass } from '../test-hill/things.js';
import { noise, ridged } from '../test-hill/land.js';

const G = shell('plane', { label: 'A paper plane flying between islands in the sky', keys: [[['←', '→'], 'Turn'], [['↑'], 'Climb'], [['↓'], 'Dive for speed']], drag: 'Drag to fly: up climbs, down dives' });
const W = world(G.canvas), { scene, cam } = W, dust = puffs(scene, 1400); scene.fog.near = 120; scene.fog.far = 620; W.box(34);
const { U, pic, on } = looks(W, { tall: 12, thin: .1, layer: [-6, 104], reach: touch ? 420 : 620, cloud: `float cl(vec3 p,float lo){vec3 o=p;p.x+=uT*2.;float b=texture(tPuff,p*vec3(.0042,.0075,.0042)).r,low=smoothstep(24.,-4.,p.y),k=smoothstep(104.,74.,p.y);b=b*k-mix(.59,.36,low);if(b<0.||lo>.5)return max(b,0.)*5.;b-=(texture(tPuff,p*.026).r-.35)*.15;return max(b,0.)*7.;}` }); on.mirror = false; scene.environmentIntensity = .5; scene.children.at(-1).layers.set(1);
const LEN = 60, AHEAD = 11, path = z => [30 * Math.sin(z * .0052) + 14 * Math.sin(z * .0137 + 1), 44 + 13 * Math.sin(z * .0071 + 2) + 6 * Math.sin(z * .019)];

/* sea of clouds */
const cu = { ...W.u, uO: { value: new T.Vector2() } }, sea = new T.Mesh(new T.PlaneGeometry(1500, 1500, 150, 150).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: cu, toneMapped: false, vertexShader: `uniform vec2 uO;uniform float uT;varying vec3 p;varying float hh;
float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 q=position.xz+uO;hh=n(q*.013+uT*.01)*.6+n(q*.034-uT*.013)*.3+n(q*.08)*.1;vec3 o=position;o.y+=(hh-.5)*30.;p=vec3(q.x,o.y,q.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(o,1.);}`, fragmentShader: `uniform vec3 uCloud,uShade,uFog,uSunC,uSun;uniform vec2 uO;uniform float uT;varying vec3 p;varying float hh;
float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f(vec2 q){return n(q*.013+uT*.01)*.6+n(q*.034-uT*.013)*.3+n(q*.08)*.12+n(q*.19+uT*.03)*.05;}
void main(){float a=f(p.xz),b=f(p.xz+uSun.xz*9.);float l=smoothstep(-.09,.13,a-b)*.65+smoothstep(.3,.75,a)*.35;vec3 c=mix(uShade,uCloud,l)+uSunC*.16*pow(l,3.);float d=length(p.xz-uO);gl_FragColor=vec4(mix(c,uFog,smoothstep(230.,700.,d)),1.);
#include <colorspace_fragment>
}` })); sea.frustumCulled = false; scene.add(sea);

/* things in the sky */
const pink = () => `hsl(${332 + Math.random() * 18} ${62 + Math.random() * 22}% ${66 + Math.random() * 18}%)`, green = oak(U), rose = oak(U, pink), [blade, bladeM] = grass(U); bladeM.color.setRGB(1.35, 1.7, .72); green.crown[1].color.set('#c4ea94');
const at = (g, x, z, s, a = 0, seed = 0, up = 0) => g.clone().applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, top(x, z, seed) + up, z), new T.Quaternion().setFromAxisAngle(cam.up, a), new T.Vector3(s, s, s)));
const stone = worn(U, { grain: 2.2 }), house = worn(U, { grain: 1.5 });
const falls = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, uniforms: W.u, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: `uniform float uT,uStars;uniform vec3 uSunC,uMid;varying vec2 v;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float s=n(vec2(v.x*6.,v.y*3.-uT*1.6))*.6+n(vec2(v.x*15.,v.y*7.-uT*3.))*.4,e=abs(v.x*2.-1.);gl_FragColor=vec4((uMid*.35+uSunC*.7)*(.55+.6*s)+uStars*vec3(0.,.1,.16),smoothstep(1.,.5,e+(s-.5)*.6)*(.55+.5*s)*(1.-smoothstep(.55,1.,v.y+(s-.5)*.3)));}` });
const stream = seed => { const p = [], uv = [], idx = [], N = 26; for (let i = 0; i <= N; i++) { const t = i / N, r = t < .3 ? .45 + t / .3 * .62 : 1.07 + .12 * Math.sqrt((t - .3) / .7), y = t < .3 ? top(0, r, seed) + .03 : top(0, 1.03, seed) + .02 - Math.pow((t - .3) / .7, 1.5) * 2.7, w = .07 + .1 * t; for (const s of [-1, 1]) { p.push(s * w + .04 * Math.sin(t * 5), y, r); uv.push(s * .5 + .5, t); } if (i < N) { const q = i * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g; };
const hut = [[box(.36, .24, .3), '#f6e6cc', [0, .12, 0]], ...[-1, 1].map(s => [box(.27, .025, .4), '#c04f45', [s * .1, .3, 0], [0, 0, s * -.72]]), [box(.3, .1, .28), '#f6e6cc', [0, .27, 0], [0, 0, 0], [.6, 1, 1]], [box(.08, .16, .02), '#6d4334', [0, .08, .155]], [box(.06, .06, .02), '#ffe2a0', [-.11, .14, .155]], [box(.06, .06, .02), '#ffe2a0', [.11, .14, .155]], [box(.05, .16, .05), '#8d7a70', [.09, .38, -.08]]];
const isle = (seed, trees, { wood = green, home, water } = {}) => { // trees: [x, z, size]
  const parts = [[skyRock(seed), stone], [mergeGeometries(trees.map(([x, z, s], i) => at(wood.trunk[0], x, z, .042 * s, i * 2, seed))), wood.trunk[1]], [mergeGeometries(trees.map(([x, z, s], i) => at(wood.crown[0], x, z, .042 * s, i * 2, seed))), wood.crown[1]], [mergeGeometries(Array.from({ length: touch ? 40 : 150 }, (_, i) => { const a = i * 2.4, d = Math.sqrt((i + .5) / (touch ? 40 : 150)) * .97; return at(blade, Math.sin(a) * d, Math.cos(a) * d, .085 + hash(i) * .05, i, seed); })), bladeM]];
  if (home) parts.push([at(build(...hut), -.3, -.12, 1, .5, seed, -.03), house]); if (water) parts.push([stream(seed), falls]); return parts; };
const arc = (() => { const g = new T.TorusGeometry(1, .24, touch ? 14 : 26, touch ? 50 : 100, Math.PI), p = g.attributes.position, c = [], v = new T.Vector3(), mid = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const t = Math.atan2(v.y, v.x); mid.set(Math.cos(t), Math.sin(t), 0); v.sub(mid); const up = v.y > .13 && t > .5 && t < 2.6, k = .62 + .55 * Math.abs(Math.cos(t)) ** 2 + (ridged(v.x * 3 + t * 3, v.z * 3 + 4) - .5) * .5, s = .55 + .5 * noise(t * 9, v.z * 9 + 5); v.multiplyScalar(k).add(mid); p.setXYZ(i, v.x, v.y, v.z); c.push(...(up ? [.14 * s, .3 * s, .07 * s] : [.42 * s, .27 * s, .19 * s])); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g; })();
const kinds = { isleA: [isle(1, [[.42, .3, .9], [-.62, .4, .7], [.15, -.55, 1], [.6, -.3, .6]], { home: true }), 40], isleB: [isle(5, [[-.4, -.15, 1.05], [.5, -.35, .8], [-.55, .42, .65], [.1, -.65, .7]], { wood: rose, water: true }), 40], isleC: [isle(9, [[.12, .1, 1.15], [-.5, -.4, .75], [.5, .45, .55]]), 60], arch: [[[arc, stone]], 12],
  air: [[[build(...Array.from({ length: 12 }, (_, i) => [new T.SphereGeometry(2.6, 5, 22, i * .5236, .5237), ['#ff5f6d', '#fff3df'][i % 2], [0, 0, 0], [0, 0, 0], [1, 1.12, 1]]), [cyl(1.5, .62, 1.3, 24), '#ffd23f', [0, -2.95, 0]], [box(.95, .7, .95), '#8d5a36', [0, -5, 0]], [box(1.06, .12, 1.06), '#5d3a24', [0, -4.62, 0]], ...[[.4, .4], [-.4, .4], [.4, -.4], [-.4, -.4]].map(([x, z]) => [cyl(.02, .02, 1.6, 4), '#4a3326', [x, -4.1, z]])), paint({ emissive: '#ff8a50', emissiveIntensity: 0, roughness: .6 })]], 20] };
const many = {}; for (const k in kinds) many[k] = kinds[k][0].map(([g, m]) => { const o = new Many(scene, g, kinds[k][1], m); if (m === falls) { o.m.castShadow = false; o.m.renderOrder = 3; } return o; });
const gold = glow('#ffc72e', .7), hoops = new Many(scene, new T.TorusGeometry(4.2, .24, 12, 48), 60, gold), next = new T.Mesh(new T.TorusGeometry(4.2, .34, 12, 48), glow('#ff5f8f', 1.3)), hearts = new Many(scene, heartGeo(.7), 60, glow('#ff4f86', .7)); scene.add(next);

function furnish(n) {
  const L = [], z0 = -n * LEN, r = i => hash(n * 13.7 + i * 2.9); if (n > 0) { const [x, y] = path(z0 - 20); L.push({ t: 'ring', x, y, z: z0 - 20, n }); if (n % 6 === 5) L.push({ t: 'arch', x, y: y - 6, z: z0 - 20, s: 15, ry: 0 }); }
  const free = (x, y, z, s) => [-12, 0, 12].every(o => { const [px, py] = path(z + o); return Math.abs(px - x) > s * 1.15 + 9 || y - py > s * 1.8 + 9 || py - y > s * .5 + 9; }); // islands are deep below and flat on top
  for (let i = 0; i < 6; i++) { const z = z0 - r(i) * LEN, s = 5 + r(i + 10) * 13, side = i % 2 ? 1 : -1, x = path(z)[0] + side * (s + 9 + r(i + 20) ** 1.3 * 130), y = 14 + r(i + 30) * 62; if (free(x, y, z, s) && !(n < 3 && Math.abs(x) < 50)) L.push({ t: ['isleA', 'isleB', 'isleC', 'isleC'][r(i + 40) * 4 | 0], x, y, z, s, ry: r(i + 50) * 6.28 }); }
  if (n > 5) for (let i = 0; i < Math.min(3, 1 + n / 14 | 0); i++) { const z = z0 - 38 - r(i + 60) * 12, p = path(z), a = r(i + 70) * 6.28, s = 3.5 + r(i + 80) * 3, up = Math.sin(a); L.push({ t: 'isleC', x: p[0] + Math.cos(a) * (s * 1.15 + 6), y: p[1] + up * (up > 0 ? s * 1.8 + 6 : s * .5 + 6), z, s, ry: a }); } // small ones close to the way
  if (n > 2 && n % 3 === 1) { const z = z0 - 45; L.push({ t: 'air', x: path(z)[0] + (r(5) < .5 ? -1 : 1) * (14 + r(6) * 40), y: 30 + r(7) * 35, z, s: 1.6 + r(8), ry: r(9) * 6, bob: r(3) * 6 }); }
  return L;
}
const cells = new Map();
function lay() { const n = Math.floor(-S.z / LEN); for (const k of cells.keys()) if (k < n - 1 || k >= n + AHEAD) cells.delete(k); for (let k = Math.max(-1, n - 1); k < n + AHEAD; k++) if (!cells.has(k)) cells.set(k, furnish(k)); }

/* the plane: one folded sheet */
const plane = new T.Group(), paperA = new T.MeshStandardMaterial({ side: T.DoubleSide, flatShading: true, roughness: .75 }), paperB = paperA.clone(), tri = p => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p.flat(), 3)); g.computeVertexNormals(); return g; };
const nose = [0, 0, 1.7], wings = [1, -1].map(s => { const w = new T.Group(); for (const [g, m] of [[tri([nose, [s * .08, .05, -1.1], [s * 1.12, .28, -1.1]]), paperA], [tri([nose, [s * .62, .2, -1.1], [s * .64, .27, -1.1]]), paperB]]) { const o = new T.Mesh(g, m); o.castShadow = true; w.add(o); } plane.add(w); return w; });
for (const s of [1, -1]) { const o = new T.Mesh(tri([nose, [s * .08, .05, -1.1], [0, -.46, -1.02]]), paperB); o.castShadow = true; plane.add(o); } plane.scale.setScalar(1.15); scene.add(plane);
const lamp = new T.PointLight('#ffe0a8', 0, 40, 1.3); plane.add(lamp);
const TR = 70, tg = new T.BufferGeometry(), tp = new Float32Array(TR * 12), ta = new Float32Array(TR * 4), ti = []; for (let i = 0; i < TR - 1; i++) for (const o of [0, 2]) { const a = i * 4 + o; ti.push(a, a + 1, a + 4, a + 1, a + 5, a + 4); } tg.setAttribute('position', new T.BufferAttribute(tp, 3)); tg.setAttribute('a', new T.BufferAttribute(ta, 1)); tg.setIndex(ti);
const trail = new T.Mesh(tg, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'attribute float a;varying float v;void main(){v=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float v;void main(){gl_FragColor=vec4(1.,1.,1.,v*.55);}' })); trail.frustumCulled = false; trail.renderOrder = 4; scene.add(trail); const past = [];
G.onCrew = c => { paperA.color.set(c[0]); paperB.color.set(c[1] === c[0] ? '#fff6e2' : c[1]); }; G.onCrew(G.set); G.onTime = (k, n) => W.time(k, n); W.time(G.time, true);

/* ---------- rules ---------- */
const S = {}; const reset = (z = 0) => { const [x, y] = path(z - 20); Object.assign(S, { x, y: y + 6, z, z0: z, v: 20, yaw: 0, pitch: 0, roll: 0, t: S.t || 0, hearts: 0, streak: 0, fall: 0, gust: 0, low: 0 }); cells.clear(); past.length = 0; lay(); eye.set(x, y + 9, z + 10); look.set(x, y + 5, z - 8); };
const eye = new T.Vector3(), look = new T.Vector3(), v = new T.Vector3(), f = new T.Vector3(), q = new T.Quaternion(), eu = new T.Euler(0, 0, 0, 'YXZ');
const upcoming = () => { let b = null; for (const c of cells.values()) for (const o of c) if (o.t === 'ring' && !o.got && !o.miss && o.z < S.z - 1 && (!b || o.z > b.z)) b = o; return b; };
function rules(dt) {
  S.t += dt; const live = G.playing && !G.over; let sx = 0, sy = 0; if (live) { sx = G.steer(); sy = G.push(); } else if (!G.playing) { const r = upcoming(); if (r) { const d = Math.max(8, S.z - r.z); sx = clamp(((r.x - S.x) / d - Math.tan(S.yaw)) * 3, -1, 1); sy = clamp(((r.y - S.y) / d - S.pitch) * 3, -1, 1); } }
  if (S.fall) { S.fall += dt; S.pitch = damp(S.pitch, -1.2, 2.5, dt); S.roll += dt * 7; S.v = damp(S.v, 9, 2, dt); }
  else { S.yaw = damp(S.yaw, sx * .82, 2.3, dt); S.roll = damp(S.roll, -sx * .85, 5, dt); const stall = ss(11, 7.5, S.v), want = sy > 0 ? sy * .55 : sy * .7; S.pitch = damp(S.pitch, (want || -.05) * (1 - stall) - stall * .75, 2.7, dt); S.v += (-11 * Math.sin(S.pitch) - .003 * S.v * S.v) * dt; S.v = clamp(S.v, 6, 46); if (!G.playing) S.v = damp(S.v, 19, 2, dt); S.gust = Math.max(0, S.gust - dt); }
  const c = Math.cos(S.pitch); S.x += Math.sin(S.yaw) * c * S.v * dt; S.y += (Math.sin(S.pitch) * S.v + (S.gust > 0 ? 4.5 : 0)) * dt; S.z -= Math.cos(S.yaw) * c * S.v * dt; if (S.y > 92) S.y = damp(S.y, 92, 3, dt); const off = S.x - path(S.z)[0]; if (Math.abs(off) > 120) S.x -= Math.sign(off) * (Math.abs(off) - 120);
  if (!live) return; const dist = Math.round(S.z0 - S.z);
  for (const cell of cells.values()) for (const o of cell) {
    const dx = o.x - S.x, dy = o.y - S.y, dz = o.z - S.z; if (Math.abs(dz) > 26) continue;
    if (o.t === 'ring') { if (o.got || o.miss) continue; if (Math.abs(dz) < Math.max(.8, S.v * dt) && Math.hypot(dx, dy) < 4.7) { o.got = true; S.streak++; S.hearts++; S.v = Math.min(46, S.v + 6.5); S.gust = 1.1; G.sound.note(SCALE[Math.min(8, S.streak - 1)], { vol: .18, len: .6 }); G.sound.note(SCALE[Math.min(8, S.streak + 1)], { vol: .1, len: .7, at: .08 }); for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283; dust.add({ x: o.x + Math.cos(a) * 4.2, y: o.y + Math.sin(a) * 4.2, z: o.z }, [Math.cos(a) * rnd(1, 7), Math.sin(a) * rnd(1, 7), -S.v * .8 + rnd(-4, 4)], rnd(.2, .5), rnd(.5, 1.1), i % 2 ? '#ffd23f' : '#ff86ac', 2, 1); } if (S.streak > 2) { S.hearts += Math.min(4, S.streak >> 1); G.pop(`${S.streak} in a row!`); } } else if (dz > 3) { o.miss = true; S.streak = 0; } continue; }
    let hit = false; if (o.t === 'arch') hit = Math.abs(dz) < 2.6 && Math.abs(Math.hypot(dx, dy) - o.s) < 2.6 && S.y > o.y - 3; else if (o.t === 'air') hit = Math.hypot(dx, dy, dz) < 2.8 * o.s; else { const h = Math.hypot(dx, dz) / (o.s * 1.02), k = (S.y - o.y) / o.s; hit = k < .3 && k > -1.7 && h < (k > -.7 ? 1 : 1 - (-.7 - k) * .75); }
    if (hit) { for (let i = 0; i < 40; i++) dust.add(S, [rnd(-6, 6), rnd(-2, 7), rnd(-6, 6)], rnd(.15, .4), 1.2, '#ffffff', 5, 1); G.sound.note(180, { len: .3, vol: .25, type: 'sawtooth', to: 50 }); return crash(o.t === 'air' ? 'Sorry, balloon!' : 'Paper loses to rock', dist); }
    if (!o.near && o.t !== 'arch' && dz > 0 && Math.hypot(dx, dy) < o.s * 1.1 + 4 && Math.abs(dy) < o.s * 1.3) { o.near = true; S.hearts += 2; G.pop('Close one! +2'); G.sound.note(880, { vol: .1, len: .2 }); }
  }
  if (S.y < 17 && !S.low) { S.low = 1; G.pop('Too low! Find a ring'); } if (S.y > 25) S.low = 0; if (S.y < 7) return crash('Lost in the clouds', dist);
  G.hud(`${dist} m`, S.hearts); G.sound.wind(clamp((S.v - 5) / 34));
}
const crash = (t, d) => { S.fall = .01; G.end(t, d + S.hearts * 10, 'points'); };
G.onStart = () => reset(0); G.onMenu = () => reset(S.z);
function show(dt) {
  lay(); for (const k in many) for (const m of many[k]) m.clear(); hoops.clear(); hearts.clear(); const nx = upcoming(); next.visible = !!nx;
  for (const c of cells.values()) for (const o of c) if (o.t === 'ring') { if (o.got) continue; const a = -Math.atan((path(o.z - 5)[0] - path(o.z + 5)[0]) / 10) * .8; if (o === nx) { next.position.set(o.x, o.y, o.z); next.rotation.y = a; next.scale.setScalar(1 + .04 * Math.sin(S.t * 6)); } else if (!o.miss) hoops.put(o.x, o.y, o.z, a); if (!o.miss) hearts.put(o.x, o.y, o.z, S.t * 2 + o.n); } else for (const m of many[o.t]) m.put(o.x, o.y + (o.bob ? Math.sin(S.t * .6 + o.bob) * 1.2 : Math.sin(S.t * .35 + o.z) * .3), o.z, o.ry, o.s); for (const m of [...Object.values(many).flat(), hoops, hearts]) m.done();
  many.air[0].m.material.emissiveIntensity = W.night * .55; pic.S.uLamp.value.copy(plane.position); pic.S.uLampD.value.copy(f); pic.S.uLampI.value = W.night * .6; lamp.intensity = W.night * 90; lamp.position.set(0, .6, 2);
  plane.position.set(S.x, S.y, S.z); eu.set(-S.pitch, Math.PI - S.yaw, -S.roll); plane.quaternion.setFromEuler(eu); const flap = Math.sin(S.t * 19) * .02 * S.v / 20 + clamp(S.pitch, -.4, .6) * .22; wings[0].rotation.z = flap; wings[1].rotation.z = -flap;
  // white lines off the wing tips
  const tip = s => v.set(s * 1.1, .28, -1.1).applyMatrix4(plane.matrixWorld).toArray(); plane.updateMatrixWorld(); past.unshift([tip(1), tip(-1)]); if (past.length > TR) past.pop(); for (let i = 0; i < TR; i++) { const p = past[Math.min(i, past.length - 1)]; [p[0], p[1]].forEach((t, k) => { for (const e of [0, 1]) { const j = i * 4 + k * 2 + e; tp[j * 3] = t[0]; tp[j * 3 + 1] = t[1] + (e ? .045 : -.045); tp[j * 3 + 2] = t[2]; ta[j] = (1 - i / TR) * clamp((S.v - 14) / 16 + Math.abs(S.roll) * .4); } }); } tg.attributes.position.needsUpdate = tg.attributes.a.needsUpdate = true;
  if (Math.random() < .6) dust.add({ x: S.x + rnd(-22, 22), y: S.y + rnd(-9, 12), z: S.z - rnd(20, 60) }, [0, 0, 0], rnd(.06, .16), 2, '#ffffff', 0, .8); dust.step(dt);
  f.set(Math.sin(S.yaw) * Math.cos(S.pitch * .6), Math.sin(S.pitch * .6), -Math.cos(S.yaw) * Math.cos(S.pitch * .6)); const menu = !G.playing, d = (W.portrait ? 9.5 : 7.4) + S.v * .06, a = menu ? Math.sin(S.t * .17 + 1) * .75 : 0; v.copy(f).multiplyScalar(-d).applyAxisAngle(cam.up, a).add(plane.position); v.y += menu ? 1.1 : 2.3; v.y = Math.max(v.y, 12); eye.x = damp(eye.x, v.x, 7, dt); eye.y = damp(eye.y, v.y, 6, dt); eye.z = damp(eye.z, v.z, 14, dt); v.copy(f).multiplyScalar(menu ? 2 : 9).add(plane.position); look.x = damp(look.x, v.x, 9, dt); look.y = damp(look.y, v.y, 9, dt); look.z = damp(look.z, v.z, 16, dt); cam.position.copy(eye); cam.lookAt(look); cam.rotateZ(S.fall ? 0 : S.roll * .2); cam.fov = damp(cam.fov, (W.portrait ? 74 : 58) + (reduced ? 0 : clamp(S.v - 20, 0, 20) * .7), 3, dt); cam.updateProjectionMatrix(); W.blur = clamp((S.v - 24) / 18);
  sea.position.set(S.x, -4, S.z - 200); cu.uO.value.set(S.x, S.z - 200); W.follow(plane.position);
}
const step = dt => { if (reduced && !G.playing && S.t > .2) return; const n = Math.max(1, Math.round(dt * 60)); for (let i = 0; i < n; i++) rules(dt / n); show(dt); };
reset(-300); window.game = { S, G, W, step, path, upcoming, U, on, look: pic }; W.run(step);
