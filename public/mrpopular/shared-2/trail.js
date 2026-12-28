// The ride itself: bike or R-Scooter down a trail to the water. Each place (lake-anna, coast, isles) hands in its land and builds what stands on it.
// A place with `roam` has no single way down: steer anywhere, and the water's edge swaps the ride for a jet ski and back.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { $, keep, shell, world, puffs, clamp, ss, damp, rnd, hash, SCALE, reduced, touch } from '../shared-2/kit.js';
import { makeRig, mixPose, SKI_SCALE, JET, POSES } from '../shared-2/rider.js';
import { lake, swell } from '../test-hill/water.js';
import { rides } from '../test-hill/things.js';
import { look } from '../test-hill/look.js';
export const STEP = 60; // meters in one stretch of scenery
const PLACES = [['lake-anna', 'Lake Anna'], ['coast', 'Miami'], ['isles', 'The Islands']];
export function ride(place) {
const { N, G: floor, where, tr, spot, heading, onDock, minimap } = place.land, edge = place.edge || (() => [-42, 42]), roam = place.roam;

const on = {}, U = {}; for (const k of 'noise bumps rough ao sky shadow mirror sss dust beam blur grade model waves ridge crack mist clouds glow'.split(' ')) { on[k] = true; U[k] = { value: 1 }; } // every look from the test hill

const G = shell(place.id, { label: place.label, keys: [[['←', '→'], 'Steer'], [['↑'], roam ? 'Go' : 'Pedal'], [['↓'], 'Brake'], [['space'], 'Hop']], drag: 'Drag to steer, up for speed · other thumb hops' });
const W = world(G.canvas), { scene, cam, sun, hemi, box: shadowBox } = W; U.uT = W.u.uT; shadowBox(42); sun.shadow.radius = 2.4; cam.near = .15; cam.far = 8000; cam.layers.enable(1); scene.fog.near = 260; scene.fog.far = 5200; scene.environmentIntensity = .48;
const pic = look(W, U, touch, place.mist);

/* land */
const TW = 128, TH = place.long > 1500 ? 4096 : 2048, WIDE = 6.4, LONG = place.long, tk = new Uint8Array(TW * TH), tracks = new T.DataTexture(tk, TW, TH, T.RedFormat); tracks.magFilter = tracks.minFilter = T.LinearFilter; tracks.unpackAlignment = 1;
function press(s, side, w = .085, k = 1) { const j = Math.round(s / LONG * TH), u = (side / WIDE + .5) * TW; if (j < 0 || j >= TH) return; for (let i = Math.max(0, u - 6 | 0); i < Math.min(TW, u + 7); i++) { const d = (i + .5 - u) * WIDE / TW / w, v = 255 * k * Math.exp(-d * d); tk[j * TW + i] = Math.max(tk[j * TW + i], v); } }
for (let r = 0; r < 5; r++) for (let j = 0; j < N / LONG * TH; j++) { const s = j / TH * LONG; press(s, Math.sin(s * (.03 + r * .009) + r * 2) * (1.1 + r * .3) + (r - 2) * .35, .07, .55); }
tracks.needsUpdate = true; const [ex, ez] = roam ? [0, 0] : spot(N);
const water = lake(U, W.u, pic.mirror, place.sea); water.layers.set(1); water.scale.set(2, 1, 2); water.material.uniforms.uRes = pic.S.uRes; scene.add(water);

const lampM = new T.MeshStandardMaterial({ color: '#ffdf9a', emissive: '#ffb347', emissiveIntensity: 3 }), site = place.build({ scene, U, W, tracks, lampM, wide: WIDE, long: LONG });

/* rider and rides */
const dust = puffs(scene, 1800); scene.children.at(-1).layers.set(1);
const craft = new T.Group(), body = new T.Group(); craft.add(body); scene.add(craft); const R = rides(U), FIX = {}, pose = { ride: 1, tuck: 0, air: 0, land: 0 }, suit = { value: new T.Color() }; let rig, ride = R.bike, base, onLand = 'bike';
R.jet = { all: new T.Group(), fix: JET, pose: { ride: POSES.ride, tuck: POSES.tuck, air: POSES.extend, land: POSES.land }, wheels: [], front: new T.Group(), deck: new T.Group(), lamp: [0, .5, .95], r: 1 };
body.add(R.bike.all, R.scooter.all, R.jet.all);
function mount(name) { ride = R[name]; for (const k of ['bike', 'scooter', 'jet']) R[k].all.visible = k === name; base = ride.fix; for (const k in base) FIX[k] = [...base[k]]; }
function choose(name) { onLand = name; if (!S.ski) mount(name); for (const b of document.querySelectorAll('#ride button')) b.setAttribute('aria-pressed', b.dataset.ride === name); }
const head = new T.SpotLight('#ffe2ac', 60, 45, .42, .7, 1.3); craft.add(head, head.target);
G.onCrew = c => { suit.value.set(c[0]); R.mats.color.color.set(c[1]); }; G.onCrew(G.set); let relit = 0; G.onTime = (k, n) => { W.time(k, n); relit = 2.2; };
W.time(G.time, true);

const S = {}, v = new T.Vector3(), nn = new T.Vector3(), fw = new T.Vector3(), rt = new T.Vector3(), m4 = new T.Matrix4(), q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), eye = new T.Vector3(), aim = new T.Vector3();
function reset(s = roam ? -1 : 4) { const go = roam && s < 0, [x, z] = go ? roam.start : spot(s); Object.assign(S, { x, z, s, u: 0, v: 9, psi: go ? roam.start[2] : heading(s), ski: go, swap: 1, vy: 0, air: false, t: S.t || 0, tAir: 0, spin: 0, roll: 0, land: 9, wet: 0, gy: null, turn: 0, bonk: 0, steer: 0, lost: 0 }); S.y = go ? 0 : floor(x, z); mount(go ? 'jet' : onLand); const c = Math.cos(S.psi), n = Math.sin(S.psi); eye.set(x - n * 7, S.y + 3, z + c * 7); aim.set(x + n * 6, S.y + 1, z - c * 6); }
G.onStart = () => { S.fly = 0; S.clock = S.score = S.town = 0; S.seen = new Set(); reset(); }; G.onMenu = () => { };
const slope = () => { const a = Math.sin(S.psi) * .6, b = -Math.cos(S.psi) * .6; return (floor(S.x + a, S.z + b) - floor(S.x - a, S.z - b)) / 1.2; };
const spray = (n, color, sp, up, size, g = 9) => { if (on.dust) for (let i = 0; i < n; i++) dust.add({ x: S.x + rnd(-.3, .3), y: S.y + .1, z: S.z + rnd(-.3, .3) }, [rnd(-sp, sp), rnd(.4, up), rnd(-sp, sp) - S.v * .25], rnd(size * .3, size), rnd(.4, 1.2), color, g, .8); };
const turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), rise = (x, z) => [(floor(x + .8, z) - floor(x - .8, z)) / 1.6, (floor(x, z + .8) - floor(x, z - .8)) / 1.6];
const finish = () => { const t = Math.floor(S.clock); G.end(`${t / 60 | 0}:${String(t % 60).padStart(2, '0')} ${place.end}`, Math.max(100, Math.round(place.points(S.clock) / 10) * 10) + S.score, 'points'); };
function swap(ski) { // the water's edge: jet ski on one side, bike or scooter on the other
  S.ski = ski; S.swap = 0; S.air = false; S.spin = S.vy = S.lost = 0; S.gy = null; mount(ski ? 'jet' : onLand); S.y = ski ? 0 : floor(S.x, S.z); spray(44, ski ? '#e4fbff' : '#f3e6c8', 5, 6, .32); [0, 2, 4].forEach((n, i) => G.playing && G.sound.note(SCALE[ski ? 4 - n : n], { at: i * .06, vol: .1, len: .25 }));
  if (G.playing && !ski) { const n = roam.name(S.x, S.z); if (n && !G.over && !S.seen.has(n)) { S.seen.add(n); if (S.seen.size === roam.count) { G.pop('All six islands!'); finish(); } else G.pop(n); } }
}
function hold() { const r = Math.hypot(S.x, S.z); if (r > roam.reach) { S.x *= roam.reach / r; S.z *= roam.reach / r; S.psi += turnTo(S.psi, Math.atan2(-S.x, S.z)) * .02; } } // the open sea turns you home
function bump(line) { for (const o of site.close(S.x, S.z)) { const dx = S.x - o.x, dz = S.z - o.z, r = o.r + (S.ski ? .7 : .34), d = Math.hypot(dx, dz); if (d < r && d > 0 && S.y < o.y + (o.s ? 9 : o.r * .8)) { S.x = o.x + dx / d * r; S.z = o.z + dz / d * r; if (!S.bonk) { S.v *= .4; S.bonk = 1; S.psi += turnTo(S.psi, G.playing ? Math.atan2(dx, -dz) : line) * (G.playing ? .22 : .5); if (G.playing) { G.pop('Bonk!'); G.sound.note(140, { len: .3, vol: .2, to: 50 }); } } } } }
function sail(dt) { // on the water
  const live = G.playing, line = roam.line(S), steer = live ? G.steer() : clamp(turnTo(S.psi, line) * 1.8, -1, 1), push = live ? G.push() : .42; S.steer = damp(S.steer, steer, 7, dt);
  S.turn = damp(S.turn, S.steer * 1.55 * ss(-1, 7, S.v) / (1 + S.v * .025), S.air ? 1 : 6, dt); S.psi += S.turn * dt; S.roll = damp(S.roll, -clamp(S.turn * S.v * .04, -.6, .6), 6, dt);
  if (!S.air) S.v += ((push > 0 ? push * 10 * clamp(1.12 - S.v / 34) : push * 12) - .35 - S.v * .05 - Math.abs(S.steer) * .9) * dt; S.v = clamp(S.v, 0, 34); S.x += Math.sin(S.psi) * S.v * dt; S.z -= Math.cos(S.psi) * S.v * dt; hold(); if (live && !G.over) S.clock += dt; bump(line);
  const y = swell(S.x, S.z, W.u.uT.value) * (place.sea?.swell || 1), up = (y - S.sea || 0) / dt; S.sea = y;
  const hop = G.hop(S, live, .3, dt); if (S.air) { S.vy -= 19 * dt; S.y += S.vy * dt; S.tAir += dt; if (S.y <= y) { S.air = false; S.land = 0; S.y = y; spray(60, '#e4fbff', 5, 7, .45); if (live) G.sound.note(300, { len: .4, vol: .12, type: 'sine', to: 70 }); } } else { S.y = damp(S.y, y + .05 * ss(6, 20, S.v), 14, dt); if (hop) { S.air = S.hopped = true; S.tAir = 0; S.vy = 5.5 + clamp(up, 0, 3); S.y += .05; } }
  where(S.x, S.z); S.s = tr.s; S.u = tr.u; const h = floor(S.x, S.z); if (h > -1.4) { const [a, b] = rise(S.x, S.z), m = Math.hypot(a, b); if (m > .8) { S.x -= a / m * 9 * dt; S.z -= b / m * 9 * dt; if (!S.bonk) { S.v *= .3; S.bonk = 1; spray(40, '#e4fbff', 4, 6, .4); if (live) G.pop('Bonk!'); } } else if (h > -.1 && !S.air) swap(false); }
  if (live) G.sound.wind(clamp(S.v / 34));
}
function physics(dt) {
  S.t += dt; S.land += dt; S.swap += dt; S.bonk = Math.max(0, S.bonk - dt);
  if (S.ski) return sail(dt);
  if (S.wet) { S.wet += dt; S.v = damp(S.v, 0, 2.2, dt); S.x += Math.sin(S.psi) * S.v * dt; S.z -= Math.cos(S.psi) * S.v * dt; S.y = damp(S.y, -1.7, 2.5, dt); if (S.wet > 2 && !G.over) reset(S.s > N - 5 ? 4 : S.s); return; }
  const live = G.playing, [ax, az] = spot(S.s + 14, Math.sin(S.t * .5) * 1.1), line = roam ? roam.line(S) : S.s > N - 16 ? heading(N) - S.u * .1 : Math.atan2(ax - S.x, S.z - az), here = heading(S.s), scoot = ride === R.scooter, steer = live ? G.steer() : clamp((roam ? turnTo(S.psi, line) : line - S.psi) * 2.6, -1, 1), push = live ? G.push() : .25; S.steer = damp(S.steer, steer, 9, dt);
  if (!S.air) S.turn = damp(S.turn, S.steer * (scoot ? 1.75 : 1.4) / (1 + S.v * .022), 12, dt); if (roam) S.psi += S.turn * dt * (S.air ? .25 : 1); else { if (live) S.psi += (heading(S.s + S.v * dt * 6) - here) / 6 * (S.air ? .2 : .4); S.psi = here + clamp(S.psi + S.turn * dt * (S.air ? .25 : 1) - here, -1.25, 1.25); if (live && !steer) S.psi = damp(S.psi, heading(S.s + 6), .3, dt); } // the bike follows the trail a little by itself
  S.roll = damp(S.roll, S.air ? S.steer * -.1 : -clamp(S.turn * S.v * .045, -.62, .62), 8, dt);
  if (!S.air) { const top = scoot ? 21 : 25, go = push > 0 ? push * (scoot ? 6.5 : 5) * clamp(1.25 - S.v / top) : push * 13; S.v += (-slope() * 11 + go - .0046 * S.v * S.v - .25 - Math.abs(S.steer) * .7 - (Math.abs(S.u) > 5 && S.v > (roam ? 14 : 7) ? 4 : 0)) * dt; S.v = clamp(S.v, roam || live && push < -.5 ? 0 : 3, 29); }
  S.x += Math.sin(S.psi) * S.v * dt; S.z -= Math.cos(S.psi) * S.v * dt; where(S.x, S.z);
  if (roam) { hold(); if (floor(S.x, S.z) - S.y > .25 + S.v * dt * 1.7) { S.x -= Math.sin(S.psi) * S.v * dt * 1.5; S.z += Math.cos(S.psi) * S.v * dt * 1.5; S.v *= .25; if (!S.bonk) { S.bonk = 1; if (live) G.pop('Bonk!'); } where(S.x, S.z); } /* a wall */ if (!S.air) { const [a, b] = rise(S.x, S.z), m = Math.hypot(a, b); if (m > 1) { S.x -= a / m * (m - 1) * 9 * dt; S.z -= b / m * (m - 1) * 9 * dt; if ((a * Math.sin(S.psi) - b * Math.cos(S.psi)) > .8) S.v = damp(S.v, 0, 6, dt); } } bump(line); } // too steep to climb: slide back down
  const [lo, hi] = edge(tr.s); if (!roam && (tr.u < lo || tr.u > hi || tr.s < 0)) { [S.x, S.z] = spot(Math.max(0, tr.s), clamp(tr.u, lo, hi)); where(S.x, S.z); } S.s = tr.s; S.u = tr.u; if (live && !G.over) S.clock += dt;
  S.lost = live && Math.abs(S.u) > 5 && S.v < (roam ? 1.5 : 6) && G.inp.u ? S.lost + dt : 0; if (S.lost > 2) { const c = S.s; reset(c); G.pop('Back on track'); return; } // wedged against something
  const sec = Math.round(S.s / STEP); if (!roam) for (let k = sec - 1; k <= sec + 1; k++) for (const o of site.solid[k] || []) { const dx = S.x - o.x, dz = S.z - o.z; if (Math.abs(dz) > 6 || Math.abs(dx) > 6) continue; const d = Math.hypot(dx, dz), r = o.r + .34; if (d < r && S.y < o.y + (o.s ? 9 : o.r * .8)) { S.x = o.x + dx / d * r; S.z = o.z + dz / d * r; if (!S.bonk) { S.v *= .4; S.bonk = 1; S.psi += (line - S.psi) * .7; /* turned back toward the trail, so nobody gets stuck */ spray(16, '#8a5a3a', 3, 4, .3); if (live) { G.pop('Bonk!'); G.sound.note(140, { len: .3, vol: .2, to: 50 }); } } } }
  const h = floor(S.x, S.z), gv = S.gy === null ? 0 : Math.min((h - S.gy) / dt, roam ? 13 : 1e9); S.gy = h;
  if (S.air) { S.tAir += dt; S.vy -= 21 * dt; if (G.hop(S, live, .1, dt)) { S.hopped = true; S.vy = S.vy0 + 6.4; } S.y += S.vy * dt; S.spin += S.steer * (live ? 8.6 : 0) * dt;
    if (S.y <= h && h > -.6) { const hard = gv - S.vy, n = Math.round(Math.abs(S.spin) / 6.2832), miss = Math.abs(Math.abs(S.spin) - n * 6.2832); S.air = false; S.y = h; S.vy = gv; S.land = 0; spray(clamp(hard * 3, 6, 44) | 0, '#a4633c', 2 + hard * .15, 2 + hard * .2, .42); G.sound.note(100, { len: .15, vol: .16, type: 'sine', to: 48 });
      if (live) { if (n && miss < 1.2) { S.v += 3; S.score += 150 * n; G.pop(scoot ? 'Tailwhip!' : `${n * 360} spin!`); for (let i = 0; i < 4; i++) G.sound.note(SCALE[i * 2], { at: i * .07, vol: .12 }); } else if (miss > 1.4) { S.v *= .6; G.pop('Whoa!'); } else if (S.tAir > .95) { S.score += 50; G.pop('Big air!'); } } S.spin = miss < 1.2 ? 0 : S.spin % 6.2832; } }
  else { S.spin = damp(S.spin, 0, 8, dt); const hop = G.hop(S, live, .1, dt); if (hop || gv < S.vy - 21 * dt - 1.6) { S.air = true; S.tAir = 0; S.hopped = hop; S.vy0 = S.vy; if (hop) S.vy = Math.max(S.vy, gv) + 6.4; S.y = Math.max(S.y + S.vy * dt, h); } else { S.y = h; S.vy = damp(S.vy, gv, 40, dt); } }
  if (roam && h < -.3 && S.y < .1) return swap(true);
  if (!roam && S.y < .05 && h < 0) { S.wet = .01; S.air = false; S.spin = 0; if (on.dust) for (let i = 0; i < 240; i++) { const a = rnd(0, 6.28), p = rnd(1, 6); dust.add({ x: S.x + Math.cos(a) * .6, y: .1, z: S.z + Math.sin(a) * .6 }, [Math.cos(a) * p, rnd(3, 11), Math.sin(a) * p - S.v * .3], rnd(.1, .5), rnd(.7, 1.6), '#dff1f4', 10, .7); } if (live && S.s > N - 5) finish(); if (live) { G.pop('Splash!'); G.sound.note(300, { len: .6, vol: .2, type: 'sine', to: 60 }); } }
  if (live && place.towns) { while (S.town < place.towns.length && S.s > place.towns[S.town][0]) G.pop(place.towns[S.town++][1]); }
  if (live) { G.sound.wind(clamp(S.v / 30)); }
}
let shown = '';
function show(dt) {
  const e = S.ski ? 1.3 : .55, top = S.ski ? (x, z) => swell(x, z, W.u.uT.value) * 1.4 : floor; nn.set(top(S.x - e, S.z) - top(S.x + e, S.z), 2 * e, top(S.x, S.z - e) - top(S.x, S.z + e)).normalize(); if (S.air) nn.lerp(UP, .8).normalize(); fw.set(Math.sin(S.psi), S.air ? clamp(S.vy / 24, -.45, .4) : 0, -Math.cos(S.psi)); fw.addScaledVector(nn, -fw.dot(nn) * (S.air ? .3 : 1)).normalize(); rt.crossVectors(nn, fw).normalize(); nn.crossVectors(fw, rt); q.setFromRotationMatrix(m4.makeBasis(rt, nn, fw));
  craft.position.set(S.x, S.y, S.z); body.scale.setScalar(roam ? .55 + .45 * ss(0, .22, S.swap) + .12 * Math.sin(clamp(S.swap / .4) * 3.1416) : 1); if (S.ski) fw.y += S.air ? 0 : .05 * ss(3, 14, S.v); craft.quaternion.slerp(q, 1 - Math.exp(-(S.air ? 5 : 17) * dt)); const scoot = ride === R.scooter; body.rotation.set(0, scoot ? 0 : -S.spin, -S.roll, 'YXZ');
  // wheels, bars, the scooter's tailwhip, hands and feet
  const turn = S.air || S.ski ? 0 : -S.steer * .2; ride.front.rotation.y = turn; ride.front.rotation.x = 0; ride.deck.rotation.y = scoot ? S.spin : 0; for (const w of ride.wheels) w.rotation.x += S.v * dt / ride.r; const cr = ride.crank; if (cr && !S.air && G.playing && G.push() > .3) cr.rotation.x += dt * 9; else if (cr) cr.rotation.x = damp(cr.rotation.x % 6.2832, 0, 5, dt);
  const px = ride.front.position, up = scoot ? .3 * ss(.2, .9, Math.abs(S.spin)) : 0; for (const k of ['gripL', 'gripR']) { const [x, y, z] = base[k], c = Math.cos(turn), s = Math.sin(turn), dz = z - px.z; FIX[k][0] = x * c + dz * s; FIX[k][1] = y; FIX[k][2] = px.z - x * s + dz * c; } for (const k of ['footL', 'footR']) { FIX[k][1] = base[k][1] + up; FIX[k][2] = base[k][2]; if (cr) { const s = k === 'footL' ? 1 : -1, a = cr.rotation.x; FIX[k][1] = base[k][1] - s * Math.sin(a) * .165; FIX[k][2] = -.135 + s * Math.cos(a) * .165; } }
  const g = { ride: 1, tuck: S.v > 19 && !S.air ? 1.2 : 0, air: S.air ? 2.4 : 0, land: 2.2 * (1 - ss(.05, .4, S.land)) }; for (const k in g) pose[k] = damp(pose[k], g[k], 11, dt); if (rig) { const p = mixPose(pose, { roll: S.roll * -.3, yaw: 0, look: S.steer * -.35 }, ride.pose); p.hips[1] += .018 * Math.sin(S.t * 21) * clamp(S.v / 20) * (S.air ? 0 : 1); rig.pose(p); }
  if (S.ski) { roam.wake?.(S, dt); if (on.dust && !S.air) { const n = S.v * dt * (1.5 + Math.abs(S.roll) * 7) + Math.random() | 0, sx = Math.sin(S.psi), cz = Math.cos(S.psi); for (let i = 0; i < n; i++) { const e = i % 2 ? 1 : -1, back = rnd(-.2, 1.3), jet = i % 5 === 0; dust.add({ x: S.x - sx * (jet ? 1.6 : back) + cz * e * (jet ? 0 : .45), y: S.y + .05, z: S.z + cz * (jet ? 1.6 : back) + sx * e * (jet ? 0 : .45) }, [cz * e * rnd(1, 3.4) - sx * S.v * .2 - cz * S.roll * 7, jet ? rnd(2, 5) : rnd(.6, 2.6), sx * e * rnd(1, 3.4) + cz * S.v * .2 - sx * S.roll * 7], rnd(.08, .4), rnd(.3, .8), '#eefcff', 9, .6); } } }
  // dirt off the back wheel
  if (!S.air && !S.wet && !S.ski && S.v > 5) { const wood = onDock(S.s, S.u); if (on.dust && !wood) { const n = S.v * dt * (1.6 + Math.abs(S.roll) * 6) + Math.random() | 0, b = { x: S.x - Math.sin(S.psi) * .7, y: S.y + .06, z: S.z + Math.cos(S.psi) * .7 }; for (let i = 0; i < n; i++) { const clod = Math.random() < .45; dust.add({ x: b.x + rnd(-.08, .08), y: b.y, z: b.z }, [rnd(-.9, .9) + S.roll * 5, rnd(.8, clod ? 4.4 : 1.7), S.v * -.32 + rnd(-1, 1.6)], clod ? rnd(.04, .09) : rnd(.25, .75), clod ? rnd(.4, .8) : rnd(.5, 1.2), (place.dust || ['#5a3a26', '#a8927c'])[clod ? 0 : 1], clod ? 11 : .6, clod ? 1 : .17); } }
    if (!wood) { press(S.s, S.u); press(S.s - .5, S.u); tracks.needsUpdate = true; } }
  dust.step(dt); dust.u.uL.value.copy(hemi.color).lerp(sun.color, .5).multiplyScalar(W.night > .5 ? .6 : .9);
  // lights
  const L = ride.lamp, dusk = W.night > .5 ? 1 : G.time === 'day' ? .25 : .6; head.position.set(...L); head.target.position.set(0, L[1] - 1.5, L[2] + 12); head.intensity = on.glow ? 150 * dusk : 0; craft.updateMatrixWorld(true); v.set(...L); body.localToWorld(v); pic.S.uLamp.value.copy(v); v.set(0, -.11, 1).normalize().transformDirection(body.matrixWorld); pic.S.uLampD.value.copy(v); pic.S.uLampI.value = on.glow && !S.wet ? dusk * dusk : 0;
  const k = on.glow ? 1 : 0; lampM.emissiveIntensity = k * (2.4 + dusk * 4); R.mats.light.emissiveIntensity = k * 7; R.mats.red.emissiveIntensity = k * 4; R.mats.glowC.emissiveIntensity = k * (1 + 3 * dusk); site.dusk?.(k * W.night);
  // camera: starts up in the clouds, then follows
  const menu = !G.playing, port = W.portrait, d = (port ? 5.6 : 4.3) + S.v * .045, a = S.psi + (menu ? .55 * Math.sin(S.t * .19 + .4) : 0); v.set(S.x - Math.sin(a) * d, 0, S.z + Math.cos(a) * d); v.y = Math.max(S.y + (menu ? 1.7 : 2.15), floor(v.x, v.z) + .9, .7); eye.x = damp(eye.x, v.x, 14, dt); eye.z = damp(eye.z, v.z, 14, dt); { const a = eye.x - S.x, b = eye.z - S.z, l = Math.hypot(a, b) || 1; eye.x = S.x + a / l * d; eye.z = S.z + b / l * d; } eye.y = damp(eye.y, v.y, 8, dt); eye.y = Math.max(eye.y, floor(eye.x, eye.z) + .6);
  v.set(S.x + Math.sin(S.psi) * 6, S.y + (menu ? .7 : .55), S.z - Math.cos(S.psi) * 6); aim.x = v.x; aim.z = v.z; aim.y = damp(aim.y, v.y, 10, dt); cam.position.copy(eye); v.copy(aim);
  if (S.fly > 0) { S.fly = Math.max(0, S.fly - dt / 7); const t = ss(0, 1, S.fly), w = Math.min(1, t * 1.6); cam.position.x += Math.sin(t * 2.2) * 60 * t; cam.position.y += 150 * t; cam.position.z += 190 * t; v.y += 60 * w; v.z -= 220 * w; v.x += (ex - S.x) * .5 * w; }
  cam.lookAt(v); cam.rotateZ(S.roll * .12); const f = (port ? 72 : 60) + (reduced || !on.blur ? 0 : clamp(S.v - 12, 0, 16) * .7); cam.fov = damp(cam.fov, f, 3, dt); cam.updateProjectionMatrix(); pic.S.uSpeed.value = reduced || S.fly > .02 ? 0 : clamp((S.v - 9) / 15) * .7 * (S.air ? .8 : 1);
  water.position.set(cam.position.x, 0, cam.position.z); W.follow(v.copy(craft.position).add({ x: Math.sin(S.psi) * 20, y: 0, z: -Math.cos(S.psi) * 20 }));
  const c = S.clock || 0, text = `${c / 60 | 0}:${String(c % 60 | 0).padStart(2, '0')} · ${Math.round(S.v * 2.237)} mph${roam && G.playing ? ` · ${S.seen.size} of ${roam.count}` : ''}`; if (text !== shown) $('#s1').textContent = shown = text; site.near(S.s, S.fly > .02, cam.position);
  const [mx, mz] = onMap(S.x, S.z); dot.style.translate = `${mx * chart.clientWidth}px ${mz * chart.clientHeight}px`;
}

/* place card and the little map */
document.body.insertAdjacentHTML('beforeend', `<section id="place" aria-label="Ride"><h1>${place.name}</h1><p>${place.where}</p><nav id="places" aria-label="Place">${PLACES.map(([id, name]) => `<a href="../${id}/"${id === place.id ? ' aria-current="page"' : ''}>${name}</a>`).join('')}</nav><div id="ride" role="group" aria-label="Ride"><button data-ride="bike">Bike</button><button data-ride="scooter">R-Scooter</button></div>${roam ? '' : `<small>Map shapes © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>${place.id === 'lake-anna' ? '<br>Hills: U.S. Geological Survey' : ''}</small>`}</section><div id="map" aria-hidden="true"><canvas></canvas><i></i></div>`);
const chart = $('#map canvas'), dot = $('#map i'), onMap = minimap(chart);
$('#ride').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { choose(b.dataset.ride); keep.set('ride', onLand); } }); choose(keep.get('ride') === 'scooter' ? 'scooter' : 'bike'); // the pick follows you from place to place
 R.bike.plain.visible = R.scooter.plain.visible = false;

const step = dt => { const n = Math.max(1, Math.round(dt * 120)); for (let i = 0; i < n; i++) physics(dt / n); show(dt); };
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const TINT = 'uniform vec3 uTint;\n', PANEL = `#include <map_fragment>
 {vec3 c=diffuseColor.rgb;float k=smoothstep(.1,.32,(min(c.r,c.g)-c.b)/max(c.r,.02))*smoothstep(.1,.25,c.r);float L=dot(c,vec3(.33));c=mix(c,uTint*(.4+2.2*L),.62);diffuseColor.rgb=mix(c,uTint*1.05,k);}`; // the yellow panels take the crew's colors
const tint = (o, color, rough) => o.traverse(m => { if (!m.isMesh) return; m.castShadow = true; const k = m.material; k.roughness = rough; k.metalness = 0; k.metalnessMap = k.roughnessMap = null; k.onBeforeCompile = s => { s.uniforms.uTint = color; s.fragmentShader = TINT + s.fragmentShader.replace('#include <map_fragment>', PANEL); }; });
Promise.all([loader.loadAsync('../shared-2/rider.glb'), roam && loader.loadAsync('../shared-2/jetski.glb')]).then(([g, j]) => {
  if (j) { j.scene.scale.setScalar(SKI_SCALE); R.jet.all.add(j.scene); tint(j.scene, { value: R.mats.color.color }, .3); }
  body.add(g.scene); rig = makeRig(g.scene, FIX);
  tint(g.scene, suit, .8);
  reset(); S.fly = reduced ? 0 : 1; W.light(99); W.relight();
  let last = 0, slow = 0, envAt = 0, ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt((touch ? .9e6 : 1.8e6) / (innerWidth * innerHeight))); W.quality(ratio);
  const warm = new T.Color('#fff0de'), draw = dt => { W.light(dt); if (W.night < .5) sun.color.lerp(warm, .45); if (relit > 0 && (envAt -= dt) < 0) { envAt = .25; W.relight(); } relit -= dt; step(dt); pic.draw(on); };
  const frame = now => { requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (document.hidden) return; draw(dt); slow = dt > .0195 ? slow + 2 : Math.max(0, slow - .5); if (slow > 45 && ratio > .6) { ratio *= .85; slow = 0; W.quality(ratio); } };
  window.game = { S, G, W, step, draw, on, choose, reset, N, look: pic, ratio: () => ratio, quality: r => { ratio = r; W.quality(r); } };
  draw(1 / 60); document.documentElement.classList.add('ready'); requestAnimationFrame(frame);
});
}
