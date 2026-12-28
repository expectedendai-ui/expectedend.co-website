// The test hill: ride a bike or the R-Scooter down to the lake, with a switch for every look in POLISH.md.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { $, shell, world, puffs, clamp, ss, damp, rnd, hash, SCALE, reduced, touch } from '../shared-2/kit.js';
import { makeRig, mixPose } from '../shared-2/rider.js';
import { Many, box, cyl, build, paint } from '../shared-2/models.js';
import { H, G as floor, cx, ground, far, deck, onDock, RAMPS, noise } from './land.js';
import { lake } from './water.js';
import { pines, grass, rocks, dock, rides } from './things.js';
import { look } from './look.js';

const LOOKS = [ // key, technical name, what you see
  ['noise', 'Procedural noise', 'Flat ground turns into dirt and grass'], ['bumps', 'Normal maps', 'Tire tracks press into the dirt'], ['rough', 'Roughness maps', 'Puddles shine, dirt stays dull'],
  ['ao', 'Ambient occlusion', 'Shade where things touch'], ['sky', 'Sky lighting', 'The sky lights everything'], ['shadow', 'Soft shadows', 'Pines lie across the trail'],
  ['mirror', 'Planar reflection', 'The lake is a mirror'], ['sss', 'Light through leaves', 'Pines, grass and waves glow'], ['dust', 'Particles', 'Dirt and splashes fly'],
  ['beam', 'Volumetric light', 'Sunbeams and a headlight beam'], ['blur', 'Motion blur', 'It feels fast'], ['grade', 'Color grade', 'A game becomes a film'],
  ['model', 'Procedural modeling', 'Boxes become a real ride and real trees'], ['waves', 'Ocean waves', '16 sizes of waves together'], ['ridge', 'Ridged land', 'Cones become mountains'],
  ['crack', 'Displacement', 'Smooth rocks get cracks and ledges'], ['mist', 'Ray-marched mist', 'Morning mist on the lake'], ['clouds', 'Volumetric clouds', 'Clouds you can fly through'], ['glow', 'Glow and bloom', 'Lamps and lights shine']];
const on = Object.fromEntries(LOOKS.map(l => [l[0], true])), U = Object.fromEntries(LOOKS.map(l => [l[0], { value: 1 }]));

const G = shell('hill', { label: 'A rider going down a hill to a lake', keys: [[['←', '→'], 'Steer'], [['↑'], 'Pedal'], [['↓'], 'Brake'], [['space'], 'Hop']], drag: 'Drag to steer, up for speed · other thumb hops' });
const W = world(G.canvas), { scene, cam, sun, hemi, box: shadowBox } = W; U.uT = W.u.uT; shadowBox(42); sun.shadow.radius = 2.4; cam.near = .15; cam.far = 4500; cam.layers.enable(1); scene.fog.near = 220; scene.fog.far = 3900;
const pic = look(W, U, touch);

/* land */
const TW = 256, TH = 1024, tk = new Uint8Array(TW * TH), tracks = new T.DataTexture(tk, TW, TH, T.RedFormat); tracks.magFilter = tracks.minFilter = T.LinearFilter; tracks.unpackAlignment = 1;
function press(x, z, w = .085, k = 1) { const j = Math.round(-z / 680 * TH), u = ((x - cx(z)) * .1 + .5) * TW; if (j < 0 || j >= TH) return; for (let i = Math.max(0, u - 7 | 0); i < Math.min(TW, u + 8); i++) { const d = (i + .5 - u) * 10 / TW / w, v = 255 * k * Math.exp(-d * d); tk[j * TW + i] = Math.max(tk[j * TW + i], v); } }
for (let r = 0; r < 5; r++) for (let j = 0; j < TH * .8; j++) { const z = -j / TH * 680; press(cx(z) + Math.sin(z * (.03 + r * .009) + r * 2) * (1.1 + r * .3) + (r - 2) * .35, z, .07, .55); }
tracks.needsUpdate = true; scene.add(ground(U, tracks)); const [ridge, cones] = far(); scene.add(ridge, cones);
const water = lake(U, W.u, pic.mirror); water.layers.set(1); water.material.uniforms.uRes = pic.S.uRes; scene.add(water);

const K = touch ? .55 : 1, P = pines(U), trunks = new Many(scene, P.trunk[0], 700, P.trunk[1]), crowns = new Many(scene, P.crown[0], 700, P.crown[1]), plainTrees = new Many(scene, P.plain[0], 700, P.plain[1]), trees = [];
crowns.m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: P.crown[1].map, alphaTest: .42, side: T.DoubleSide });
for (let i = 0; trees.length < 620 * K && i < 5000; i++) { const z = 60 - hash(i) * 610, near = hash(i + .3) < .45, x = cx(z) + (hash(i + .5) < .5 ? -1 : 1) * (near ? 6.6 + hash(i + .7) * 12 : 16 + hash(i + .7) * 105), y = H(x, z); if (y < 1.2 || (z < -470 && Math.abs(x) < 13) || trees.some(t => Math.hypot(t.x - x, t.z - z) < 2.6)) continue; trees.push({ x, z, r: .32, s: .68 + hash(i + .9) * .55, y }); }
trees.forEach((t, i) => { for (const m of [trunks, crowns, plainTrees]) m.put(t.x, t.y - .25, t.z, i * 1.7, t.s, (hash(i) - .5) * .07, (hash(i + 4) - .5) * .07); }); for (const m of [trunks, crowns, plainTrees]) m.done();
const [gg, gm] = grass(U), tufts = new Many(scene, gg, 9000, gm); tufts.m.castShadow = false; tufts.m.layers.set(1);
for (let i = 0; i < 9000 * K; i++) { const z = 20 - hash(i + .11) * 575, x = cx(z) + (i % 2 ? 1 : -1) * (4.3 + Math.pow(hash(i + .37), 2.2) * 26), y = H(x, z); if (y > .15) tufts.put(x, y, z, i, .5 + hash(i + .77) * .9 + noise(x * .2, z * .2) * .5); } tufts.done();
const [smooth, cracked] = rocks().map(r => new Many(scene, r[0], 90, r[1])), stones = [];
const stone = (x, z, s, solid = true) => { const y = H(x, z); for (const m of [smooth, cracked]) m.put(x, y + s * .12, z, x * 3 + z, s, 0, (hash(x) - .5) * .5); if (solid) stones.push({ x, z, r: s * .95, y }); };
for (const [d, side, s] of [[60, 7.6, 2.4], [98, -7.2, 1.9], [172, 8.4, 3.6], [205, -8.4, 3], [300, 8, 2.8], [330, -9.5, 4.4], [430, 8.6, 3.4], [468, -8, 2.6]]) { stone(cx(-d) + side, -d, s); stone(cx(-d - 3) + side * 1.25, -d - 3.4, s * .55); }
for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1, x = s * (4 + i * 1.1 + hash(i) * 1.5), z = -553 - hash(i + 2) * 7; stone(x, z, .55 + hash(i + 5) * 1.1, i > 1); }
smooth.done(); cracked.done();

const D = dock(), planks = D.planks.map(([g, c, p]) => { const d = -p[2]; return [g, c, [0, deck(d < 0 ? -d : d) - .05, -Math.abs(p[2])], [Math.atan2(deck(Math.abs(p[2]) + .5) - deck(Math.abs(p[2]) - .5), 1), 0, 0]]; }), pier = new T.Mesh(build(...planks, ...D.wood.map(([g, c, p]) => [g, c, [p[0], p[1] + deck(p[2]) + .02, -p[2]]])), paint({ roughness: .8 })); pier.castShadow = pier.receiveShadow = true; scene.add(pier);
const lampM = new T.MeshStandardMaterial({ color: '#ffdf9a', emissive: '#ffb347', emissiveIntensity: 3 }), posts = [], bulbs = [];
for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const z = -545 - i * 5.5, y = deck(-z); bulbs.push([box(.17, .24, .17), '#fff', [s * 2.35, y + 1.02, z]]); posts.push([box(.24, .05, .24), '#2b2422', [s * 2.35, y + 1.17, z]], [box(.24, .05, .24), '#2b2422', [s * 2.35, y + .88, z]]); }
for (const r of [30, 110, 235, 365, 470]) for (const s of [-1, 1]) { const x = cx(-r) + s * 5.6, y = H(x, -r); posts.push([cyl(.06, .08, 2.4, 7), '#4b3426', [x, y + 1.1, -r]], [box(.3, .05, .3), '#2b2422', [x, y + 2.62, -r]]); bulbs.push([box(.2, .28, .2), '#fff', [x, y + 2.44, -r]]); }
const pm = new T.Mesh(build(...posts), paint()); pm.castShadow = true; scene.add(pm, new T.Mesh(build(...bulbs), lampM));

/* rider and rides */
const dust = puffs(scene, 1800); scene.children.at(-1).layers.set(1);
const craft = new T.Group(), body = new T.Group(); craft.add(body); scene.add(craft); const R = rides(U), FIX = {}, pose = { ride: 1, tuck: 0, air: 0, land: 0 }, suit = { value: new T.Color() }; let rig, ride = R.bike, base;
body.add(R.bike.all, R.scooter.all);
function choose(name) { ride = R[name]; for (const k of ['bike', 'scooter']) R[k].all.visible = k === name; base = ride.fix; for (const k in base) FIX[k] = [...base[k]]; for (const b of document.querySelectorAll('#ride button')) b.setAttribute('aria-pressed', b.dataset.ride === name); }
const head = new T.SpotLight('#ffe2ac', 60, 45, .42, .7, 1.3); craft.add(head, head.target);
G.onCrew = c => { suit.value.set(c[0]); R.mats.color.color.set(c[1]); }; G.onCrew(G.set); let relit = 0; G.onTime = (k, n) => { W.time(k, n); relit = 2.2; };
W.time(G.time, true);

const S = {}, v = new T.Vector3(), nn = new T.Vector3(), fw = new T.Vector3(), rt = new T.Vector3(), m4 = new T.Matrix4(), q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), eye = new T.Vector3(), aim = new T.Vector3();
function reset(z = -4) { Object.assign(S, { x: cx(z), z, y: 0, v: 9, psi: 0, vy: 0, air: false, t: S.t || 0, tAir: 0, spin: 0, roll: 0, land: 9, wet: 0, gy: null, turn: 0, bonk: 0, steer: 0 }); S.y = floor(S.x, S.z); eye.set(S.x, S.y + 3, S.z + 7); aim.set(S.x, S.y + 1, S.z - 6); }
G.onStart = () => { S.fly = 0; reset(); }; G.onMenu = () => { };
const slope = () => { const a = Math.sin(S.psi) * .6, b = -Math.cos(S.psi) * .6; return (floor(S.x + a, S.z + b) - floor(S.x - a, S.z - b)) / 1.2; };
const spray = (n, color, sp, up, size, g = 9) => { if (on.dust) for (let i = 0; i < n; i++) dust.add({ x: S.x + rnd(-.3, .3), y: S.y + .1, z: S.z + rnd(-.3, .3) }, [rnd(-sp, sp), rnd(.4, up), rnd(-sp, sp) - S.v * .25], rnd(size * .3, size), rnd(.4, 1.2), color, g, .8); };
function physics(dt) {
  S.t += dt; S.land += dt; S.bonk = Math.max(0, S.bonk - dt);
  if (S.wet) { S.wet += dt; S.v = damp(S.v, 0, 2.2, dt); S.x += Math.sin(S.psi) * S.v * dt; S.z -= Math.cos(S.psi) * S.v * dt; S.y = damp(S.y, -1.7, 2.5, dt); if (S.wet > 2) reset(); return; }
  const live = G.playing, ahead = cx(S.z - 14) - S.x, line = Math.atan2(ahead + Math.sin(S.t * .5) * 1.1, 14), scoot = ride === R.scooter, steer = live ? G.steer() : clamp((line - S.psi) * 2.6, -1, 1), push = live ? G.push() : .25; S.steer = damp(S.steer, steer, 9, dt);
  if (!S.air) S.turn = damp(S.turn, S.steer * (scoot ? 1.75 : 1.4) / (1 + S.v * .022), 12, dt); S.psi = clamp(S.psi + S.turn * dt * (S.air ? .25 : 1), -1.25, 1.25); if (live && !steer) S.psi = damp(S.psi, Math.atan2(cx(S.z - 6) - cx(S.z), 6), .9, dt); S.roll = damp(S.roll, S.air ? S.steer * -.1 : -clamp(S.turn * S.v * .045, -.62, .62), 8, dt);
  if (!S.air) { const top = scoot ? 21 : 25, go = push > 0 ? push * (scoot ? 6.5 : 5) * clamp(1.25 - S.v / top) : push * 13; S.v += (-slope() * 11 + go - .0046 * S.v * S.v - .25 - Math.abs(S.steer) * .7) * dt; S.v = clamp(S.v, live && push < -.5 ? 0 : 3, 29); }
  S.x += Math.sin(S.psi) * S.v * dt; S.z -= Math.cos(S.psi) * S.v * dt; if (S.z > 6) S.z = 6;
  const off = S.x - cx(S.z); if (Math.abs(off) > 60) S.x = cx(S.z) + Math.sign(off) * 60;
  for (const o of [...trees, ...stones]) { const dx = S.x - o.x, dz = S.z - o.z; if (Math.abs(dz) > 6 || Math.abs(dx) > 6) continue; const d = Math.hypot(dx, dz), r = o.r + .34; if (d < r && S.y < o.y + (o.s ? 9 : o.r * .8)) { S.x = o.x + dx / d * r; S.z = o.z + dz / d * r; if (!S.bonk) { S.v *= .4; S.bonk = 1; spray(16, '#8a5a3a', 3, 4, .3); if (live) { G.pop('Bonk!'); G.sound.note(140, { len: .3, vol: .2, to: 50 }); } } } }
  const h = floor(S.x, S.z), gv = S.gy === null ? 0 : (h - S.gy) / dt; S.gy = h;
  if (S.air) { S.tAir += dt; S.vy -= 21 * dt; if (G.hop(S, live, .1, dt)) { S.hopped = true; S.vy = S.vy0 + 6.4; } S.y += S.vy * dt; S.spin += S.steer * (live ? 8.6 : 0) * dt;
    if (S.y <= h && h > -.6) { const hard = gv - S.vy, n = Math.round(Math.abs(S.spin) / 6.2832), miss = Math.abs(Math.abs(S.spin) - n * 6.2832); S.air = false; S.y = h; S.vy = gv; S.land = 0; spray(clamp(hard * 3, 6, 44) | 0, '#a4633c', 2 + hard * .15, 2 + hard * .2, .42); G.sound.note(100, { len: .15, vol: .16, type: 'sine', to: 48 });
      if (live) { if (n && miss < 1.2) { S.v += 3; G.pop(scoot ? 'Tailwhip!' : `${n * 360} spin!`); for (let i = 0; i < 4; i++) G.sound.note(SCALE[i * 2], { at: i * .07, vol: .12 }); } else if (miss > 1.4) { S.v *= .6; G.pop('Whoa!'); } else if (S.tAir > .95) G.pop('Big air!'); } S.spin = miss < 1.2 ? 0 : S.spin % 6.2832; } }
  else { S.spin = damp(S.spin, 0, 8, dt); const hop = G.hop(S, live, .1, dt); if (hop || gv < S.vy - 21 * dt - 1.6) { S.air = true; S.tAir = 0; S.hopped = hop; S.vy0 = S.vy; if (hop) S.vy = Math.max(S.vy, gv) + 6.4; S.y = Math.max(S.y + S.vy * dt, h); } else { S.y = h; S.vy = damp(S.vy, gv, 40, dt); } }
  if (S.y < .05 && h < 0) { S.wet = .01; S.air = false; S.spin = 0; if (on.dust) for (let i = 0; i < 240; i++) { const a = rnd(0, 6.28), p = rnd(1, 6); dust.add({ x: S.x + Math.cos(a) * .6, y: .1, z: S.z + Math.sin(a) * .6 }, [Math.cos(a) * p, rnd(3, 11), Math.sin(a) * p - S.v * .3], rnd(.1, .5), rnd(.7, 1.6), '#dff1f4', 10, .7); } if (live) { G.pop('Splash!'); G.sound.note(300, { len: .6, vol: .2, type: 'sine', to: 60 }); } }
  if (live) { G.sound.wind(clamp(S.v / 30)); }
}
let shown = '';
function show(dt) {
  const e = .55; nn.set(floor(S.x - e, S.z) - floor(S.x + e, S.z), 2 * e, floor(S.x, S.z - e) - floor(S.x, S.z + e)).normalize(); if (S.air) nn.lerp(UP, .8).normalize(); fw.set(Math.sin(S.psi), S.air ? clamp(S.vy / 24, -.45, .4) : 0, -Math.cos(S.psi)); fw.addScaledVector(nn, -fw.dot(nn) * (S.air ? .3 : 1)).normalize(); rt.crossVectors(nn, fw).normalize(); nn.crossVectors(fw, rt); q.setFromRotationMatrix(m4.makeBasis(rt, nn, fw));
  craft.position.set(S.x, S.y, S.z); craft.quaternion.slerp(q, 1 - Math.exp(-(S.air ? 5 : 17) * dt)); const scoot = ride === R.scooter; body.rotation.set(0, scoot ? 0 : -S.spin, -S.roll, 'YXZ');
  // wheels, bars, the scooter's tailwhip, hands and feet
  const turn = S.air ? 0 : -S.steer * .2; ride.front.rotation.y = turn; ride.front.rotation.x = 0; ride.deck.rotation.y = scoot ? S.spin : 0; for (const w of ride.wheels) w.rotation.x += S.v * dt / ride.r; const cr = ride.crank; if (cr && !S.air && G.playing && G.push() > .3) cr.rotation.x += dt * 9; else if (cr) cr.rotation.x = damp(cr.rotation.x % 6.2832, 0, 5, dt);
  const px = ride.front.position, up = scoot ? .3 * ss(.2, .9, Math.abs(S.spin)) : 0; for (const k of ['gripL', 'gripR']) { const [x, y, z] = base[k], c = Math.cos(turn), s = Math.sin(turn), dz = z - px.z; FIX[k][0] = x * c + dz * s; FIX[k][1] = y; FIX[k][2] = px.z - x * s + dz * c; } for (const k of ['footL', 'footR']) { FIX[k][1] = base[k][1] + up; FIX[k][2] = base[k][2]; if (cr) { const s = k === 'footL' ? 1 : -1, a = cr.rotation.x; FIX[k][1] = base[k][1] - s * Math.sin(a) * .165; FIX[k][2] = -.135 + s * Math.cos(a) * .165; } }
  const g = { ride: 1, tuck: S.v > 19 && !S.air ? 1.2 : 0, air: S.air ? 2.4 : 0, land: 2.2 * (1 - ss(.05, .4, S.land)) }; for (const k in g) pose[k] = damp(pose[k], g[k], 11, dt); if (rig) { const p = mixPose(pose, { roll: S.roll * -.3, yaw: 0, look: S.steer * -.35 }, ride.pose); p.hips[1] += .018 * Math.sin(S.t * 21) * clamp(S.v / 20) * (S.air ? 0 : 1); rig.pose(p); }
  // dirt off the back wheel
  if (!S.air && !S.wet && S.v > 5) { const wood = onDock(S.x, S.z); if (on.dust && !wood) { const n = S.v * dt * (1.6 + Math.abs(S.roll) * 6) + Math.random() | 0, b = { x: S.x - Math.sin(S.psi) * .7, y: S.y + .06, z: S.z + Math.cos(S.psi) * .7 }; for (let i = 0; i < n; i++) { const clod = Math.random() < .45; dust.add({ x: b.x + rnd(-.08, .08), y: b.y, z: b.z }, [rnd(-.9, .9) + S.roll * 5, rnd(.8, clod ? 4.4 : 1.7), S.v * -.32 + rnd(-1, 1.6)], clod ? rnd(.04, .09) : rnd(.25, .75), clod ? rnd(.4, .8) : rnd(.5, 1.2), clod ? '#5a3a26' : '#a8927c', clod ? 11 : .6, clod ? 1 : .17); } }
    if (!wood) { press(S.x, S.z); press(S.x, S.z + .5); tracks.needsUpdate = true; } }
  dust.step(dt); dust.u.uL.value.copy(hemi.color).lerp(sun.color, .5).multiplyScalar(W.night > .5 ? .6 : .9);
  // lights
  const L = ride.lamp, dusk = W.night > .5 ? 1 : G.time === 'day' ? .25 : .6; head.position.set(...L); head.target.position.set(0, L[1] - 1.5, L[2] + 12); head.intensity = on.glow ? 150 * dusk : 0; craft.updateMatrixWorld(true); v.set(...L); body.localToWorld(v); pic.S.uLamp.value.copy(v); v.set(0, -.11, 1).normalize().transformDirection(body.matrixWorld); pic.S.uLampD.value.copy(v); pic.S.uLampI.value = on.glow && !S.wet ? dusk * dusk : 0;
  const k = on.glow ? 1 : 0; lampM.emissiveIntensity = k * (2.4 + dusk * 4); R.mats.light.emissiveIntensity = k * 7; R.mats.red.emissiveIntensity = k * 4; R.mats.glowC.emissiveIntensity = k * (1 + 3 * dusk);
  // camera: starts up in the clouds, then follows
  const menu = !G.playing, port = W.portrait, d = (port ? 5.6 : 4.3) + S.v * .045, a = S.psi * .75 + (menu ? .55 * Math.sin(S.t * .19 + .4) : 0); v.set(S.x - Math.sin(a) * d, 0, S.z + Math.cos(a) * d); v.y = Math.max(S.y + (menu ? 1.7 : 2.15), floor(v.x, v.z) + .9, .7); eye.x = damp(eye.x, v.x, 9, dt); eye.z = v.z; eye.y = damp(eye.y, v.y, 8, dt); eye.y = Math.max(eye.y, floor(eye.x, eye.z) + .6);
  v.set(S.x + Math.sin(S.psi) * 6, S.y + (menu ? .7 : .55), S.z - Math.cos(S.psi) * 6); aim.x = damp(aim.x, v.x, 11, dt); aim.z = v.z; aim.y = damp(aim.y, v.y, 10, dt); cam.position.copy(eye); v.copy(aim);
  if (S.fly > 0) { S.fly = Math.max(0, S.fly - dt / 7); const t = ss(0, 1, S.fly), w = Math.min(1, t * 1.6); cam.position.x += Math.sin(t * 2.2) * 60 * t; cam.position.y += 165 * t; cam.position.z += 190 * t; v.y += 105 * w; v.z -= 160 * w; }
  cam.lookAt(v); cam.rotateZ(S.roll * .12); const f = (port ? 72 : 60) + (reduced || !on.blur ? 0 : clamp(S.v - 12, 0, 16) * .7); cam.fov = damp(cam.fov, f, 3, dt); cam.updateProjectionMatrix(); pic.S.uSpeed.value = reduced || S.fly > .02 ? 0 : clamp((S.v - 9) / 15) * (S.air ? .8 : 1);
  water.position.set(cam.position.x, 0, cam.position.z); W.follow(v.copy(craft.position).add({ x: Math.sin(S.psi) * 20, y: 0, z: -Math.cos(S.psi) * 20 }));
  const text = `${Math.round(S.v * 2.237)} mph`; if (text !== shown) $('#s1').textContent = shown = text;
}

/* switches */
document.body.insertAdjacentHTML('beforeend', `<section id="looks" aria-label="Looks"><button id="fold" aria-expanded="true" aria-controls="rows">Looks <b id="count"></b></button><div id="rows"><div id="ride" role="group" aria-label="Ride"><button data-ride="bike">Bike</button><button data-ride="scooter">R-Scooter</button></div><div id="all"><button data-all="1">All on</button><button data-all="0">All off</button><button id="tour">Show me each one</button><button id="up">Fly through the clouds</button></div><ul>${LOOKS.map(([k, n, t]) => `<li><button role="switch" aria-checked="true" data-look="${k}"><span><strong>${n}</strong>${t}</span><i></i></button></li>`).join('')}</ul></div></section><div id="card" aria-live="polite"></div>`);
const focus = () => G.playing && G.canvas.focus({ preventScroll: true });
function set(k, y) {
  on[k] = y; U[k].value = y ? 1 : 0; $(`[data-look=${k}]`).setAttribute('aria-checked', y); $('#count').textContent = `${Object.values(on).filter(Boolean).length} / ${LOOKS.length}`;
  if (k === 'shadow') sun.castShadow = y; if (k === 'sky') { scene.environmentIntensity = y ? .48 : 0; hemi.visible = true; }
  if (k === 'model') { trunks.m.visible = crowns.m.visible = y; plainTrees.m.visible = !y; for (const r of [R.bike, R.scooter]) { r.real.visible = y; r.plain.visible = !y; } } if (k === 'ridge') { ridge.visible = y; cones.visible = !y; } if (k === 'crack') { cracked.m.visible = y; smooth.m.visible = !y; }
  if (k === 'rough') { const M = R.mats; M.color.roughness = y ? .28 : .8; M.hard.roughness = y ? .3 : .8; M.hard.metalness = y ? .75 : 0; }
}
let touring = 0; const stop = () => { clearTimeout(touring); touring = 0; $('#card').classList.remove('on'); $('#tour').textContent = 'Show me each one'; };
function tour(i = 0) { if (!i) for (const [k] of LOOKS) set(k, false); $('#tour').textContent = 'Stop'; $('#card').classList.add('on'); if (i > LOOKS.length) { return stop(); } if (!i) $('#card').innerHTML = '<strong>Everything off</strong>This is where we start'; else { const [k, n, t] = LOOKS[i - 1]; set(k, true); $('#card').innerHTML = `<small>${i} / ${LOOKS.length}</small><strong>${n}</strong>${t}`; } touring = setTimeout(tour, 2800, i + 1); }
$('#looks').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const s = b.dataset; if (s.look) { stop(); set(s.look, !on[s.look]); } else if (s.all) { stop(); for (const [k] of LOOKS) set(k, s.all === '1'); } else if (s.ride) choose(s.ride); else if (b.id === 'tour') touring ? stop() : tour(); else if (b.id === 'up') S.fly = 1; else if (b.id === 'fold') { const y = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', y); $('#rows').hidden = !y; } focus(); });
for (const [k] of LOOKS) set(k, true); choose('bike'); if (innerWidth < 760) $('#fold').click();

const step = dt => { const n = Math.max(1, Math.round(dt * 120)); for (let i = 0; i < n; i++) physics(dt / n); show(dt); };
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
loader.loadAsync('../shared-2/rider.glb').then(g => {
  body.add(g.scene); rig = makeRig(g.scene, FIX);
  g.scene.traverse(m => { if (!m.isMesh) return; m.castShadow = true; const k = m.material; k.roughness = .8; k.metalness = 0; k.metalnessMap = k.roughnessMap = null; k.onBeforeCompile = s => { s.uniforms.uTint = suit; s.fragmentShader = 'uniform vec3 uTint;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
 {vec3 c=diffuseColor.rgb;float k=smoothstep(.1,.32,(min(c.r,c.g)-c.b)/max(c.r,.02))*smoothstep(.1,.25,c.r);float L=dot(c,vec3(.33));c=mix(c,uTint*(.4+2.2*L),.62);diffuseColor.rgb=mix(c,uTint*1.05,k);}`); }; });
  reset(); S.fly = reduced ? 0 : 1; W.light(99); W.relight();
  let last = 0, slow = 0, envAt = 0, ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt((touch ? 1.1e6 : 2.2e6) / (innerWidth * innerHeight))); W.quality(ratio);
  const warm = new T.Color('#fff0de'), draw = dt => { W.light(dt); if (W.night < .5) sun.color.lerp(warm, .45); if (relit > 0 && (envAt -= dt) < 0) { envAt = .25; W.relight(); } relit -= dt; step(dt); pic.draw(on); };
  const frame = now => { requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (document.hidden) return; draw(dt); slow = dt > .024 ? slow + 1 : Math.max(0, slow - .5); if (slow > 45 && ratio > .6) { ratio *= .85; slow = 0; W.quality(ratio); } };
  window.game = { S, G, W, step, draw, set, on, choose, tour, look: pic, ratio: () => ratio, quality: r => { ratio = r; W.quality(r); } };
  draw(1 / 60); document.documentElement.classList.add('ready'); requestAnimationFrame(frame);
});
