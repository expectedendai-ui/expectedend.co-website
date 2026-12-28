// Skiing: snow mountains and sand dunes. x runs across the hill, -z runs down it.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { shell, world, puffs, heartGeo, glow, shade, clamp, ss, damp, rnd, hash, SCALE, reduced, touch } from './kit.js';
import { makeRig, mixPose } from './rider.js';
import { Many, cabinGlow, flag, camel, build, box, cyl, paint } from './models.js';
import { looks } from './looks.js';
import { range, fir, worn, cactus, cabin, ruin, pool } from './scenery.js';
import { rocks } from '../test-hill/things.js';
import { palm } from '../coast/palm.js';

const SEG = 120; // every 120 m of hill has its own ramp, hearts and surprises
export const HILLS = {
  snow: {
    cx: z => 34 * Math.sin(z * .0062) + 12 * Math.sin(z * .0171), half: 17,
    pond: i => i > 0 && i % 5 === 3 ? { z: -(i * SEG + 62), off: 0, r: 13 } : null, soft: 32, // a frozen lake right across the way
    ramp: i => i > 0 && i % 5 !== 3 && hash(i) > .2 ? { z: -(i * SEG + 55), x: (hash(i + .3) - .5) * 18 } : null,
    base(x, z) { const b = Math.max(0, Math.abs(x - this.cx(z)) - this.half); return .3 * z + 2.2 * Math.sin(z * .021) + 1.1 * Math.sin(z * .047 + x * .03) + .3 * Math.sin(x * .21 + z * .09) * Math.sin(z * .13) + (b < 22 ? b * b * .014 : 6.8 + (b - 22) * .55) + Math.sin(x * .09 + z * .05) * Math.min(b, 12) * .1; },
  },
  desert: {
    cx: z => 40 * Math.sin(z * .0043) + 10 * Math.sin(z * .0131), half: 46, ramp: () => null, soft: 26,
    pond: i => i > 0 && i % 4 === 2 ? { z: -(i * SEG + 62), off: hash(i) > .5 ? 32 : -32, r: 11 } : null, // an oasis beside it
    base(x, z) { const p = z * .068 + 1.1 * Math.sin(x * .018 + z * .004) + .5 * Math.sin(x * .041), b = Math.max(0, Math.abs(x - this.cx(z)) - this.half); return .13 * z + 8.4 * (.78 + .3 * Math.sin(z * .0113)) * Math.sin(p + .45 * Math.sin(p)) * ss(0, 60, -z + 20) + 2.5 * Math.sin(x * .024 + z * .009) + b * .22 + Math.sin(x * .05 + z * .013) * Math.min(b, 50) * .12; },
  },
};
const lakes = { snow: new Map(), desert: new Map() };
export function pond(kind, i) { const m = lakes[kind], hill = HILLS[kind]; if (!m.has(i)) { const p = hill.pond(i); if (p) { p.x = hill.cx(p.z) + p.off; p.y = hill.base(p.x, p.z) - (kind === 'snow' ? 0 : 1); } m.set(i, p); } return m.get(i); }
export function height(kind, x, z) {
  const hill = HILLS[kind]; let y = hill.base(x, z); const i = Math.floor(-z / SEG);
  const p = pond(kind, i); if (p) { const w = 1 - ss(p.r, p.r + hill.soft, Math.hypot(x - p.x, z - p.z)); y += (p.y - y) * w; }
  for (let k = i - 1; k <= i; k++) { const r = hill.ramp(k); if (!r) continue; const d = (r.z - z) / 15; if (d > 0 && d < 1) y += 3.3 * d * d * (1 - ss(3.6, 5.2, Math.abs(x - hill.cx(r.z) - r.x))); }
  return y;
}

export function run(kind) {
  const snow = kind === 'snow', hill = HILLS[kind], H = (x, z) => height(kind, x, z);
  const G = shell(kind, snow
    ? { label: 'Mr. Popular skiing down a snowy mountain', keys: [[['←', '→'], 'Steer and spin'], [['Space'], 'Jump'], [['↑'], 'Go faster']], drag: 'Drag to steer, your other thumb jumps' }
    : { label: 'Mr. Popular skiing over desert dunes', keys: [[['←', '→'], 'Steer and spin'], [['↓'], 'Hold going down, let go to fly']], drag: 'Drag to steer, hold your other thumb to dive' });
  const W = world(G.canvas), { scene, cam } = W, dust = puffs(scene, 1600), SLOPE = snow ? .3 : .13, CLEAR = touch ? 90 : 130, FAR = touch ? 410 : 510; scene.children.at(-1).layers.set(1);
  const view = looks(W, { slope: SLOPE, tall: snow ? 15 : 12, thin: .2, lake: snow ? '.5' : '.3', clear: snow ? .40 : .47 }), { on, U, pic } = view; scene.environmentIntensity = .5;
  const far = range(W, snow); scene.fog.near = CLEAR; scene.fog.far = FAR;
  /* ground */
  const HALF = 105, COLS = 76, ROWS = 26, LEN = 26, AHEAD = touch ? 16 : 20, BEHIND = 2;
  const ground = new T.MeshStandardMaterial({ vertexColors: true, roughness: snow ? .72 : .95 });
  ground.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = 'attribute vec2 q;varying vec2 vQ;varying float vD;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvQ=q;vD=-mvPosition.z;');
    s.fragmentShader = `uniform float noise,bumps,rough,sss;varying vec2 vQ;varying float vD;float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float bump(vec2 p){return ${snow ? 'n2(p*1.3)*.09+n2(p*4.5)*.03+n2(p*17.)*.008+n2(p*.35)*.22+(1.-abs(n2(vec2(p.x*.9+n2(p*.5)*2.,p.y*.22))*2.-1.))*.10' : '(.5+.5*sin(p.y*4.6+sin(p.x*.55)*1.6+n2(p*.4)*5.))*.06+n2(p*7.)*.012+n2(p*29.)*.005+n2(p*.3)*.2'};}
` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
float g1=n2(vQ*.22),g2=n2(vQ*1.1),g3=n2(vQ*13.),icy=${snow ? 'smoothstep(.60,.74,n2(vQ*vec2(.10,.05)+11.)*.7+g2*.3)*rough' : '0.'};${snow ? 'diffuseColor.rgb*=mix(1.,.80+.10*g1+.06*g3,noise);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.62,.78),icy*.55);' : 'diffuseColor.rgb*=mix(1.,(.70+.24*g1+.16*g3)*(.93+.12*sin(vQ.y*4.6+sin(vQ.x*.55)*1.6+n2(vQ*.4)*5.)*(1.-smoothstep(20.,80.,vD))),noise);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.05,.80,.66),smoothstep(.55,.8,n2(vQ*.05+4.))*.7);'}`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.16,icy);').replace('#include <normal_fragment_maps>', `float fade=1.-smoothstep(${snow ? '20.,90.' : '25.,110.'},vD);if(fade*bumps>0.){float e=.07,b0=bump(vQ);vec3 g=vec3(bump(vQ+vec2(e,0.))-b0,0.,bump(vQ+vec2(0.,e))-b0)/e;normal=normalize(normal-(viewMatrix*vec4(g,0.)).xyz*fade*bumps*(1.-.8*icy)*${snow ? '.7' : '.85'});}`).replace('#include <opaque_fragment>', `${snow ? 'vec2 sc=floor(vQ*34.);vec3 sk=fract(vec3(sc.xyx)*.1031);sk+=dot(sk,sk.yzx+33.33);float sp=fract((sk.x+sk.y)*sk.z);outgoingLight+=step(.985,sp)*rough*pow(.5+.5*sin(sp*900.+vD*1.7+vQ.x*2.),14.)*(1.-smoothstep(5.,24.,vD))*1.6;' : ''}
 {vec3 Vw=normalize(vViewPosition);float back=pow(max(dot(-Vw,directionalLights[0].direction),0.),3.),wrap=clamp(dot(normal,directionalLights[0].direction)*.5+.5,0.,1.);outgoingLight+=diffuseColor.rgb*directionalLights[0].color*sss*(back*.1+wrap*(1.-wrap)*${snow ? '.1' : '.06'});outgoingLight=min(outgoingLight,vec3(${snow ? '1.5' : '1.3'}));} // light that soaks in and glows back out
#include <opaque_fragment>`);
  };
  const c1 = new T.Color(), c2 = new T.Color(snow ? '#dfeaff' : '#d58a4c'), c3 = new T.Color(snow ? '#ffffff' : '#ffc98a');
  const idx = []; for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) { const a = j * (COLS + 1) + i; idx.push(a, a + 1, a + COLS + 1, a + 1, a + COLS + 2, a + COLS + 1); }
  const chunks = Array.from({ length: AHEAD + BEHIND }, () => { const g = new T.BufferGeometry(), n = (COLS + 1) * (ROWS + 1); for (const [k, s] of [['position', 3], ['normal', 3], ['color', 3], ['q', 2]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(n * s), s)); g.setIndex(idx); const m = new T.Mesh(g, ground); m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return { m, n: null, items: [] }; });
  function lay(c, n) {
    c.n = n; const z0 = -n * LEN, a = c.m.geometry.attributes, q0 = (n * LEN) % 512; c.m.position.z = z0; let k = 0;
    for (let j = 0; j <= ROWS; j++) for (let i = 0; i <= COLS; i++) { const z = z0 - j * LEN / ROWS, u = i / COLS * 2 - 1, x = hill.cx(z) + HALF * (u * .35 + .65 * u * u * u), y = H(x, z), e = .5, nx = H(x - e, z) - H(x + e, z), nz = H(x, z - e) - H(x, z + e), l = Math.hypot(nx, 1, nz); a.position.setXYZ(k, x, y, z - z0); a.normal.setXYZ(k, nx / l, 1 / l, nz / l); const s = snow ? clamp(1 / l * 1.25 - .25) : clamp(.55 + nz / l * .8 + nx / l * .3); c1.copy(c2).lerp(c3, s); a.color.setXYZ(k, c1.r, c1.g, c1.b); a.q.setXY(k, x, q0 + j * LEN / ROWS); k++; }
    for (const g of Object.values(a)) g.needsUpdate = true;
    c.items = furnish(n);
  }
  /* things on the hill */
  const wet = (x, z, a = 0) => { const p = pond(kind, Math.floor(-z / SEG)); return p && Math.hypot(x - p.x, z - p.z) < p.r + a; }, free = (x, z) => { const r = hill.ramp(Math.floor(-z / SEG)); return !wet(x, z, 4) && (!r || Math.abs(x - hill.cx(r.z) - r.x) > 7 || z > r.z + 12 || z < r.z - 45); };
  function furnish(n) {
    const L = [], z0 = -n * LEN, R = (i, a, b) => a + hash(n * 17.3 + i * 3.1) * (b - a), add = (t, x, z, s, r = 0, tall = 9) => L.push({ t, x, z, y: H(x, z), s, r, tall, ry: hash(x + z) * 6.28 });
    if (snow) {
      for (let i = 0; i < 26; i++) { const z = z0 - R(i, 0, LEN), side = i % 2 ? 1 : -1, x = hill.cx(z) + side * (hill.half + 3 + Math.pow(R(i + 50, 0, 1), 1.5) * 62), s = R(i + 90, .8, 1.7); if (!wet(x, z, 3)) add('pine', x, z, s, .55 * s); }
      if (n > 5) { const k = Math.min(3, 1 + (n / 25 | 0)); for (let i = 0; i < k; i++) { const z = z0 - R(i + 120, 2, LEN - 2), x = hill.cx(z) + R(i + 130, -13, 13); if (!free(x, z)) continue; const w = R(i + 140, 0, 1); if (w < .42) add('pine', x, z, R(i + 150, .55, .95), .5); else if (w < .8) add('rock', x, z, R(i + 150, .7, 1.2), 1, 1.3); } }
      if (n % 9 === 4 && !wet(hill.cx(z0 - 12), z0 - 12, 16)) { const z = z0 - 12, s = hash(n) > .5 ? 1 : -1; add('cabin', hill.cx(z) + s * (hill.half + 5), z, 1, 3.4); L[L.length - 1].ry = -s * 1.2; }
      if (n % 3 === 0) for (const s of [-1, 1]) { const z = z0 - 4; add(s < 0 ? 'flagA' : 'flagB', hill.cx(z) + s * hill.half, z, 1); L[L.length - 1].ry = 0; }
    } else {
      for (let i = 0; i < 5; i++) { const z = z0 - R(i, 0, LEN), x = hill.cx(z) + (i % 2 ? 1 : -1) * R(i + 40, 24, 95); if (!wet(x, z, 6)) add(R(i + 60, 0, 1) < .6 ? 'cactus' : 'rock', x, z, R(i + 70, .9, 1.8), .8, 4); }
      if (n > 3 && hash(n + .7) > .35) { const z = z0 - R(9, 2, LEN), x = hill.cx(z) + R(10, -20, 20); if (free(x, z)) add(R(11, 0, 1) < .65 ? 'cactus' : 'rock', x, z, R(12, .8, 1.25), .8, R(11, 0, 1) < .65 ? 3.5 : 1.3); }
      const p = pond(kind, Math.floor(-z0 / SEG + .01)); if (p && p.z <= z0 && p.z > z0 - LEN) for (let i = 0; i < 11; i++) { const a = i * 2.4 + n, d = p.r + 1.2 + hash(i + n) * 5; add('palm', p.x + Math.cos(a) * d, p.z + Math.sin(a) * d, .55 + hash(i * 3 + n) * .35, .4); }
      if (n % 11 === 8) { const z = z0 - 13, x = hill.cx(z) + (hash(n + 1) - .5) * 24; if (!wet(x, z, 14)) { add('ruin', x, z, 1.35); const it = L[L.length - 1]; it.ry = 0; it.gate = true; } }
      if (n % 8 === 6) for (let i = 0; i < 3; i++) { const z = z0 - 8 - i * 1.5, s = hash(n) > .5 ? 1 : -1; add('camel', hill.cx(z) + s * (30 + i * 5), z, .95); L[L.length - 1].ry = 0; }
    }
    // hearts: a gentle line down the hill, and a bow through the air after every ramp
    const seg = Math.floor(-z0 / SEG); if (n > 1) for (let i = 0; i < 5; i++) { const z = z0 - i * 5.2, r = hill.ramp(seg); let x = hill.cx(z) + Math.sin(z * .021 + 2) * (snow ? 9 : 17), up = 1.1; if (r && z < r.z + 14 && z > r.z - 50) { x = hill.cx(r.z) + r.x; const d = r.z - 15 - z; if (d > 0) up = 1.2 + Math.max(0, 5.2 * Math.sin(Math.min(1, d / 34) * Math.PI)); } else if (Math.floor(-z / 40) % 3 === 1) continue; if (!snow) up += Math.max(0, H(x, z + 3) - H(x, z)) * .7; L.push({ t: 'heart', x, z, y: H(x, z) + up }); }
    return L;
  }
  const under = new Many(scene, ...(([g, m, n]) => [g, n, m])(shade(scene, 700))); under.m.castShadow = false; under.m.receiveShadow = false; under.m.renderOrder = 1; under.m.layers.set(1); under.m.material.opacity = .22; // the corners do the rest
  const lamp = paint({ emissive: '#ffcf70', emissiveIntensity: .2 }), leaves = snow ? fir(U) : palm(U), [, stone] = rocks(touch ? 9 : 16), rockM = worn(U, { snow: snow ? 1 : 0, grain: 1.6, strata: snow ? 0 : 5 }), old = worn(U, { grain: 1.3 }); rockM.color.setRGB(...snow ? [1.5, 1.6, 1.9] : [3.6, 1.75, .95]);
  const kinds = snow ? { pine: [leaves.trunk[0], 760, leaves.trunk[1]], needles: [leaves.crown[0], 760, leaves.crown[1]], rock: [stone[0], 60, rockM], cabin: [cabin(), 8, old], flagA: [flag('#ff3d6e'), 24], flagB: [flag('#2f7dff'), 24] } : { cactus: [cactus(), 110], rock: [stone[0], 110, rockM], palm: [leaves.trunk[0], 60, leaves.trunk[1]], needles: [leaves.crown[0], 60, leaves.crown[1]], ruin: [ruin(), 6, old], camel: [camel(), 24] };
  const pools = [true, false, false].map(near => { const m = new T.Mesh(new T.CircleGeometry(1, 72).rotateX(-Math.PI / 2), pool(W, view, snow, near)); m.layers.set(1); m.renderOrder = 1; scene.add(m); return m; });
  const lakesNear = () => { const i = Math.floor(-S.z / SEG), l = []; for (let k = i - 1; k < i + 5; k++) { const p = pond(kind, k); if (p && p.z < S.z + 40) l.push(p); } pools.forEach((m, k) => { const p = l[k]; m.visible = !!p && p.z > S.z - FAR; if (p) { m.position.set(p.x, p.y + (snow ? .03 : .3), p.z); m.scale.setScalar(p.r + (snow ? .8 : 5)); } }); const p = l[0]; on.mirror = !!p && Math.hypot(p.x - cam.position.x, p.z - cam.position.z) < 210; if (p) view.level = pools[0].position.y; };
  const many = {}; for (const k in kinds) many[k] = new Many(scene, ...kinds[k]); const windows = snow && new Many(scene, cabinGlow(), 8, lamp);
  const hearts = new Many(scene, heartGeo(.55), 120, glow('#ff4f86', .6)); hearts.m.receiveShadow = false;
  function lift() { // keep the hill in front of the skier
    const n = Math.floor(-S.z / LEN), want = []; for (let i = n - BEHIND; i < n + AHEAD; i++) want.push(i); let moved = false;
    for (const c of chunks) if (c.n === null || c.n < n - BEHIND || c.n >= n + AHEAD) c.n = null; for (const i of want) if (!chunks.some(c => c.n === i)) { lay(chunks.find(c => c.n === null), i); moved = true; }
    if (moved) { for (const k in many) many[k].clear(); under.clear(); windows && windows.clear(); for (const c of chunks) for (const o of c.items) if (many[o.t]) { many[o.t].put(o.x, o.y + (o.t === 'rock' ? .25 * o.s : -.12), o.z, o.ry, o.s); if (o.t === 'pine' || o.t === 'palm') { many.needles.put(o.x, o.y - .12, o.z, o.ry, o.s); if (snow) many.needles.m.setColorAt(many.needles.m.count - 1, c1.setScalar(.85 + .3 * hash(o.x))); } if (o.t === 'cabin') windows.put(o.x, o.y - .12, o.z, o.ry, o.s); if (o.t !== 'ruin' && !o.t.startsWith('flag')) under.put(o.x, o.y + .05, o.z, 0, { pine: 2.1, cabin: 4.4, rock: 1.7, cactus: 1, palm: 1.6, camel: 1.7 }[o.t] * o.s, Math.atan((H(o.x, o.z + .6) - H(o.x, o.z - .6)) / 1.2) * -1, Math.atan((H(o.x + .6, o.z) - H(o.x - .6, o.z)) / 1.2)); } for (const k in many) many[k].done(); under.done(); windows && windows.done(); }
  }

  /* skier */
  const craft = new T.Group(), body = new T.Group(); craft.add(body); scene.add(craft); let rig; const FIX = { gripL: [.4, .78, .3], gripR: [-.4, .78, .3], footL: [.17, .1, -.05], footR: [-.17, .1, -.05] };
  const POSE = { ride: { hips: [0, .72, -.24], hipPitch: .5, lean: .85, head: .1 }, tuck: { hips: [0, .56, -.32], hipPitch: .7, lean: 1.25, head: .1 }, air: { hips: [0, .7, -.1], hipPitch: .45, lean: .65, head: .2 }, land: { hips: [0, .5, -.3], hipPitch: .55, lean: 1.05, head: .05 } }, pose = { ride: 1, tuck: 0, air: 0, land: 0 };
  const suit = { value: new T.Color() }, skiC = paint({ roughness: .25 });
  for (const s of [1, -1]) { const k = new T.Mesh(build([box(.12, .03, 1.75), '#ffffff'], [cyl(.06, .06, .03, 16), '#ffffff', [0, 0, -.875]], [box(.03, .034, 1.5), '#20242c', [0, 0, 0]], [box(.115, .05, .3), '#20242c', [0, .035, -.05]], [box(.1, .05, .08), '#c9ced6', [0, .05, .12]], [box(.1, .07, .08), '#c9ced6', [0, .06, -.22]]), skiC), tip = new T.Mesh(build([box(.12, .03, .3), '#ffffff', [0, 0, -.02]], [cyl(.06, .06, .03, 16), '#ffffff', [0, 0, .13]]), skiC); k.position.set(s * .17, .02, .05); tip.position.set(s * .17, .085, 1.06); tip.rotation.x = -.45; const pole = new T.Mesh(build([cyl(.011, .014, 1.15, 8), '#dfe4ee'], [cyl(.022, .02, .16, 10), '#20242c', [0, .5, 0]], [cyl(.055, .055, .012, 14), '#20242c', [0, -.5, 0]]), paint({ roughness: .4, metalness: .5 })); pole.position.set(s * .47, .52, -.18); pole.rotation.set(1.02, 0, s * .12); for (const m of [k, tip, pole]) { m.castShadow = true; body.add(m); } }
  const head = new T.SpotLight('#fff0c8', 0, 60, .5, .7, 1.2); head.position.set(0, 1.6, .3); head.target.position.set(0, -1.5, 14); craft.add(head, head.target);
  G.onCrew = c => { suit.value.set(c[0]); skiC.color.set(c[1]); }; G.onCrew(G.set); G.onTime = (k, n) => W.time(k, n); W.time(G.time, true);

  const lamps = () => { craft.updateMatrixWorld(true); craft.localToWorld(v.set(0, 1.6, .3)); pic.S.uLamp.value.copy(v); pic.S.uLampD.value.set(0, -.2, 1).normalize().transformDirection(craft.matrixWorld); pic.S.uLampI.value = W.night * .45; };

  /* tracks left behind */
  const TR = 150, tg = new T.BufferGeometry(), tp = new Float32Array(TR * 12), ta = new Float32Array(TR * 4), tb = new Float32Array(TR * 4).map((_, i) => i % 2), ti = []; for (let i = 0; i < TR - 1; i++) for (const o of [0, 2]) { const a = i * 4 + o; ti.push(a, a + 1, a + 4, a + 1, a + 5, a + 4); }
  tg.setAttribute('position', new T.BufferAttribute(tp, 3)); tg.setAttribute('a', new T.BufferAttribute(ta, 1)); tg.setAttribute('b', new T.BufferAttribute(tb, 1)); tg.setIndex(ti);
  const tracks = new T.Mesh(tg, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, uniforms: { ...W.u, bumps: U.bumps }, vertexShader: 'attribute float a,b;varying float v,w;varying vec3 p;void main(){v=a;w=b;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform vec3 uSun,uSunC,uMid,uShade;uniform float bumps,uStars;varying float v,w;varying vec3 p;
float dip(float x){return -smoothstep(.10,.28,x)*(1.-smoothstep(.72,.90,x))+.35*(exp(-pow((x-.06)/.05,2.))+exp(-pow((x-.94)/.05,2.)));}
void main(){vec3 R=normalize(dFdx(p)*dFdx(w)+dFdy(p)*dFdy(w)+1e-6);float s=(dip(w+.02)-dip(w-.02))/.04,h=dip(w);vec3 n=normalize(vec3(0.,1.,0.)-R*s*.16*bumps);float l=max(dot(n,uSun),0.)/max(uSun.y,.2)-1.;vec3 deep=${snow ? 'mix(vec3(.25,.42,.72),uShade,.35)' : 'vec3(.42,.20,.09)'}*(.45+.55*uSunC)*(1.-.45*uStars);float a=max(-h,0.)*.5+max(-l,0.)*.55,b=max(l,0.)*${snow ? '.7' : '.35'}+max(h,0.)*${snow ? '.5' : '.25'};gl_FragColor=vec4(mix(deep,${snow ? 'vec3(1.02,1.0,.98)' : 'vec3(.95,.62,.34)'}*(.35+.6*uSunC),b/(a+b+.001)),v*clamp(a+b,0.,.85));}` })); tracks.frustumCulled = false; tracks.layers.set(1); scene.add(tracks);
  const trail = []; let gap = 0;

  const S = {}, UP = new T.Vector3(0, 1, 0), v = new T.Vector3(), nn = new T.Vector3(), fw = new T.Vector3(), rt = new T.Vector3(), m4 = new T.Matrix4(), q = new T.Quaternion(), q2 = new T.Quaternion(), look = new T.Vector3(), camP = new T.Vector3();
  function reset(z = 0) { Object.assign(S, { x: hill.cx(z), z, z0: z, y: 0, v: 13, psi: 0, vy: 0, air: false, t: 0, tAir: 0, spin: 0, roll: 0, hearts: 0, streak: 0, storm: 120, fall: 0, land: 9, warn: 0, jumped: 0 }); S.y = S.gy = H(S.x, S.z); trail.length = 0; for (const c of chunks) { c.n = null; } lift(); camP.set(S.x, S.y + 5, S.z + 11); look.set(S.x, S.y + 1, S.z - 6); }
  G.onStart = () => reset(0); G.onMenu = () => reset(S.z);
  const gain = (n, text) => { S.hearts += n; if (text) G.pop(text); };
  function pilot() { // shows the hill off while the menu is open
    let goal = hill.cx(S.z - 22) + Math.sin(S.t * .7) * (snow ? 8 : 16); const r = hill.ramp(Math.floor(-(S.z - 25) / SEG)); if (r && r.z < S.z + 14 && r.z > S.z - 60) goal = hill.cx(r.z) + r.x;
    for (const c of chunks) for (const o of c.items) if (o.r && o.z < S.z && o.z > S.z - 28 && Math.abs(o.x - S.x) < o.r + 2.4) goal = S.x + Math.sign(S.x - o.x || 1) * 9; return clamp((goal - S.x) * .11 - S.psi * .9, -1, 1);
  }
  const burst = (n, sp, up) => { for (let i = 0; i < n; i++) dust.add({ x: S.x + rnd(-.5, .5), y: S.y + .1, z: S.z + rnd(-.5, .5) }, [rnd(-sp, sp) + Math.sin(S.psi) * S.v * .4, rnd(.5, up), rnd(-sp, sp) - S.v * .4], rnd(.25, .9), rnd(.5, 1.2), snow ? '#ffffff' : '#eab67c', 5, .75); };
  function physics(dt) {
    S.t += dt; S.land += dt; const live = G.playing && !G.over, steer = S.fall ? 0 : live ? G.steer() : G.over ? 0 : pilot(), push = live ? G.push() : 0, dive = !snow && (live ? push < -.35 || G.inp.jump : (S.air ? S.vy < 0 : slopeAt() < -.05)), dist = S.z0 - S.z;
    if (!S.air) S.psi = damp(S.psi, steer * (snow ? .95 : .8), 3.6, dt); S.roll = damp(S.roll, S.air ? 0 : steer * -.42, 6, dt);
    const dx = Math.sin(S.psi), dz = -Math.cos(S.psi);
    if (!S.air) {
      const sl = slopeAt(), drag = snow ? .0047 / (1 + dist / 3500) * (push > .35 ? .72 : 1) * (push < -.35 ? 3 : 1) : .0032; S.v += (-sl * 10 * (dive && sl < 0 ? 1.75 : 1) - drag * S.v * S.v - Math.abs(steer) * (snow ? 1 : .5)) * dt; S.v = Math.max(S.fall ? 0 : snow ? 9 : 10, S.v);
    }
    S.x += dx * S.v * dt; S.z += dz * S.v * dt; const off = S.x - hill.cx(S.z), lim = snow ? 78 : 88; if (Math.abs(off) > lim) S.x = hill.cx(S.z) + Math.sign(off) * lim;
    const h = H(S.x, S.z), gv = (h - (S.gy ?? h)) / dt; S.gy = h;
    if (S.air) {
      S.tAir += dt; S.vy -= (snow ? 17 : 13) * (dive ? 2.5 : 1) * dt; if (snow && G.hop(S, live, .12, dt)) { S.hopped = true; S.vy = S.vy0 + 7; } S.y += S.vy * dt; S.spin += steer * (live ? 6.6 : 0) * dt;
      if (S.y <= h) { // touch down
        const hard = gv - S.vy, turns = Math.round(Math.abs(S.spin) / 6.2832), left = Math.abs(Math.abs(S.spin) - turns * 6.2832); S.air = false; S.y = h; S.land = 0; S.vy = gv; burst(clamp(hard * 4, 8, 60) | 0, 3 + hard * .2, 2 + hard * .22); G.sound.note(110, { len: .16, vol: clamp(hard / 40, .05, .25), type: 'sine', to: 50 });
        if (live) { if (turns && left < 1.1) { gain(turns * 10, turns > 1 ? `${turns * 360} spin! +${turns * 10}` : '360! +10'); bells(4); } else if (left > 1.3) { S.v *= .72; G.pop('Whoa!'); } else if (!snow && S.tAir > .7 && hard < 9) { S.streak++; S.v += 2.5; gain(2 * S.streak, S.streak > 1 ? `Smooth x${S.streak}` : 'Smooth!'); bells(Math.min(5, S.streak + 1)); } else if (S.tAir > 1.25) { gain(5, 'Big air! +5'); bells(3); } if (!snow && hard > 13) { S.v *= .8; S.streak = 0; } }
        S.spin = turns && left < 1.1 ? 0 : S.spin % 6.2832; if (Math.abs(S.spin) > Math.PI) S.spin -= Math.sign(S.spin) * 6.2832;
      }
    } else {
      S.spin = damp(S.spin, 0, 7, dt); const hop = snow && G.hop(S, live, .12, dt);
      if (hop || (gv < S.vy - (snow ? 17 * dt + 1.1 : .5) && (snow || S.v > 15) && !(dive && gv > -30))) { S.air = true; S.tAir = 0; S.hopped = hop; S.vy0 = S.vy; if (hop) S.vy = Math.max(S.vy, gv) + 7; S.y = Math.max(S.y + S.vy * dt, h); if (S.vy > 3) G.sound.note(330, { len: .3, vol: .07, type: 'sine', to: 620 }); }
      else { S.y = h; S.vy = damp(S.vy, gv, 38, dt); }
    }
    if (live) meet(dt, dist); if (S.fall) { S.fall += dt; S.v = damp(S.v, 0, 2.6, dt); }
  }
  const slopeAt = () => { const dx = Math.sin(S.psi) * .7, dz = -Math.cos(S.psi) * .7; return (H(S.x + dx, S.z + dz) - H(S.x - dx, S.z - dz)) / 1.4; };
  const bells = n => { for (let i = 0; i < n; i++) G.sound.note(SCALE[i * 2 % 9], { at: i * .07, vol: .13 }); };
  let chain = 0, chainT = 0;
  function meet(dt, dist) {
    chainT -= dt; if (chainT < 0) chain = 0;
    for (const c of chunks) if (c.n !== null && Math.abs(-c.n * LEN - LEN / 2 - S.z) < LEN * 1.5) for (const o of c.items) {
      const dx = o.x - S.x, dz = o.z - S.z, d = Math.hypot(dx, dz);
      if (o.t === 'heart') { if (!o.got && d < 2.1 && Math.abs(o.y - S.y - .9) < 2.4) { o.got = true; S.hearts++; G.sound.note(SCALE[Math.min(8, chain++)], { vol: .14 }); chainT = 1.6; for (let i = 0; i < 8; i++) dust.add(o, [rnd(-3, 3), rnd(0, 4), rnd(-3, 3) - S.v * .7], .3, .6, '#ff7fab', 3); } continue; }
      if (o.gate && !o.got && Math.abs(dz) < 1.2 && Math.abs(dx) < 3.2) { o.got = true; gain(15, 'Through the ruins! +15'); bells(5); }
      if (!o.r || o.hit) continue; const reach = o.r + .38;
      if (d < reach && S.y - o.y < o.tall * o.s) { o.hit = true; burst(70, 6, 7); G.sound.note(140, { len: .35, vol: .3, type: 'sawtooth', to: 40 }); if (snow) { S.fall = .01; G.end(o.t === 'pine' ? 'That tree wanted a hug' : o.t === 'cabin' ? 'Knock knock' : 'That rock came out of nowhere', Math.round(dist) + S.hearts * 10, 'points'); return; } S.v = 10; S.storm -= 22; S.streak = 0; S.land = 0; G.pop('Ouch!'); }
      else if (!o.near && dz > .2 && d < reach + 1.25 && !S.air && S.v > 15) { o.near = true; gain(3, 'Close one! +3'); G.sound.note(880, { vol: .1, len: .2 }); }
    }
    if (!snow) { S.storm = Math.min(150, S.storm + (S.v - Math.min(30, 16 + dist / 330)) * dt); if (S.storm < 45 && !S.warn) { S.warn = 1; G.pop('The storm is close!'); G.sound.note(196, { len: .9, vol: .2, to: 130 }); } if (S.storm > 75) S.warn = 0; if (S.storm <= 0) { S.fall = .01; G.end('The sandstorm caught up', Math.round(dist) + S.hearts * 10, 'points'); } }
    G.hud(snow ? `${Math.round(dist)} m` : `${Math.round(dist)} m · storm ${Math.max(0, Math.round(S.storm))} m`, S.hearts); G.sound.wind(clamp(S.v / 34) * (S.air ? 1.2 : .8));
  }
  function show(dt) {
    const e = .6; nn.set(H(S.x - e, S.z) - H(S.x + e, S.z), 2 * e, H(S.x, S.z - e) - H(S.x, S.z + e)).normalize(); if (S.air) nn.lerp(UP, .75).normalize();
    fw.set(Math.sin(S.psi), S.air ? clamp(S.vy / 26, -.5, .3) : 0, -Math.cos(S.psi)); fw.addScaledVector(nn, -fw.dot(nn) * (S.air ? .3 : 1)).normalize(); rt.crossVectors(nn, fw).normalize(); nn.crossVectors(fw, rt); m4.makeBasis(rt, nn, fw); q.setFromRotationMatrix(m4);
    craft.position.set(S.x, S.y + .03, S.z); craft.quaternion.slerp(q, 1 - Math.exp(-(S.air ? 5 : 16) * dt)); body.rotation.set(S.fall ? Math.min(S.fall * 9, 7.6) : 0, -S.spin, -S.roll, 'YXZ'); body.position.y = S.fall ? .35 : 0;
    const live = G.playing && !G.over, tk = live ? (snow ? G.push() > .35 : G.push() < -.35) : false, g = { ride: 1, tuck: tk && !S.air ? 1.6 : 0, air: S.air ? 2.5 : 0, land: 2 * (1 - ss(.05, .45, S.land)) }; for (const k in g) pose[k] = damp(pose[k], g[k], 11, dt); rig?.pose(mixPose(pose, { roll: S.roll * -.25, yaw: 0, look: S.roll * -.7 }, POSE));
    // powder off the skis
    if (!S.air && !S.fall && S.v > 6) for (let i = 0, n = (S.v * dt * (1.1 + Math.abs(S.roll) * 7)) + Math.random() | 0; i < n; i++) dust.add({ x: S.x + rnd(-.3, .3), y: S.y + .08, z: S.z + .7 }, [rnd(-1, 1) + Math.sign(S.roll) * Math.abs(S.roll) * 9 + Math.sin(S.psi) * S.v * .3, rnd(.4, 1.8 + Math.abs(S.roll) * 4), -S.v * .35 + rnd(-1, 1)], rnd(.2, .65), rnd(.4, 1), snow ? '#ffffff' : '#e3a869', 4, .55);
    const close = snow ? 0 : 1 - ss(0, 70, S.storm); for (let i = 0; i < (snow ? 2 : close * 6); i++) dust.add({ x: camP.x + rnd(-16, 16), y: camP.y + rnd(-3, 9), z: camP.z - rnd(5, 32) }, snow ? [rnd(-1, 1), -1.4, rnd(-1, 1)] : [rnd(-3, 3), rnd(-1, 2), -S.v - 9], snow ? .09 : rnd(.4, 2.2), snow ? 2.8 : 1, snow ? '#ffffff' : '#dba066', snow ? .3 : 0, snow ? .8 : .35 * close);
    dust.step(dt); dust.u.uL.value.copy(W.hemi.color).lerp(W.sun.color, .5).multiplyScalar(W.night > .5 ? .8 : 1); if (!snow) { U.mist.value = 1 + 9 * close; scene.fog.near = CLEAR - (CLEAR - 10) * close; scene.fog.far = FAR - (FAR - 140) * close; }
    if (snow) for (const c of chunks) for (const o of c.items) if (o.t === 'cabin' && Math.random() < dt * 9) dust.add({ x: o.x + Math.cos(o.ry) * 1.3 - Math.sin(o.ry) * .8, y: o.y + 4.9, z: o.z - Math.sin(o.ry) * 1.3 - Math.cos(o.ry) * .8 }, [rnd(.2, .7), rnd(.8, 1.5), rnd(-.2, .2)], rnd(.8, 1.6), 3.6, '#e8ecf4', -.12, .22);
    if (!snow) for (let i = 0; i < 3; i++) { const z = S.z - rnd(8, 60), x = S.x + rnd(-26, 26), h = H(x, z); if (h > H(x, z - 5) + 1.1) dust.add({ x, y: h + .1, z }, [rnd(.5, 2), rnd(.2, .9), rnd(-7, -4)], rnd(.8, 2), rnd(.7, 1.3), '#eec48c', .8, .16); } // sand blowing off the crests
    // tracks
    gap += S.v * dt; if (gap > .8 && !S.fall) { gap = 0; trail.unshift({ x: S.x, z: S.z, c: Math.cos(S.psi), s: Math.sin(S.psi), a: S.air || wet(S.x, S.z) ? 0 : 1 }); if (trail.length > TR) trail.pop(); } for (let i = 0; i < TR; i++) { const p = i ? trail[Math.min(i, trail.length) - 1] : { x: S.x, z: S.z, c: Math.cos(S.psi), s: Math.sin(S.psi), a: S.air || wet(S.x, S.z) ? 0 : 1 }; if (!p) continue; [-.31, -.05, .05, .31].forEach((o, k) => { const x = p.x + p.c * o, z = p.z + p.s * o, j = i * 4 + k; tp[j * 3] = x; tp[j * 3 + 1] = H(x, z) + .03; tp[j * 3 + 2] = z; ta[j] = p.a * (1 - i / TR); }); } tg.attributes.position.needsUpdate = tg.attributes.a.needsUpdate = true;
    hearts.clear(); for (const c of chunks) for (const o of c.items) if (o.t === 'heart' && !o.got && o.z < S.z + (G.playing ? 4 : -4) && o.z > S.z - 260) hearts.put(o.x, o.y + .12 * Math.sin(S.t * 3 + o.z), o.z, S.t * 2 + o.z * .2); hearts.done(); lamp.emissiveIntensity = .15 + W.night * 1.8; head.intensity = W.night * 190; lamps(); hearts.m.material.emissiveIntensity = .5 + W.night * .5;
    // camera
    const menu = !G.playing, a = S.psi * .55 + (menu ? .75 * Math.sin(S.t * .16 + .8) : 0), d = (W.portrait ? 9 : menu ? 6.4 : 7.4) + S.v * .05, up = menu ? 2.1 : 3.3; v.set(S.x - Math.sin(a) * d, 0, S.z + Math.cos(a) * d); v.y = Math.max(S.y + up, H(v.x, v.z) + 1.3, H(v.x, v.z - 3) + 1.1); camP.x = damp(camP.x, v.x, 9, dt); camP.z = v.z; camP.y = damp(camP.y, v.y, 7, dt); camP.y = Math.max(camP.y, H(camP.x, camP.z) + .7);
    v.set(S.x + Math.sin(S.psi) * (menu ? 1 : 7), S.y + (menu ? 1.1 : .2), S.z - Math.cos(S.psi) * (menu ? 1 : 7)); look.x = damp(look.x, v.x, 10, dt); look.z = v.z; look.y = damp(look.y, v.y, 10, dt); cam.position.copy(camP); cam.lookAt(look); cam.rotateZ(S.roll * .1); const f = (W.portrait ? 74 : 58) + (reduced ? 0 : clamp(S.v - 18, 0, 16) * .7); cam.fov = damp(cam.fov, f, 3, dt); cam.updateProjectionMatrix(); W.blur = clamp((S.v - 15) / 16);
    W.follow(v.set(S.x + Math.sin(S.psi) * 18, S.y - 4, S.z - Math.cos(S.psi) * 18)); far.position.set(cam.position.x, cam.position.y - (snow ? 90 : 40), cam.position.z); pic.S.uOff.value.y = -SLOPE * S.z; lakesNear();
  }
  const step = dt => { if (reduced && !G.playing && S.t > .2) { W.light(99); return; } const n = Math.max(1, Math.round(dt * 120)); for (let i = 0; i < n; i++) physics(dt / n); lift(); show(dt); };
  const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
  L.loadAsync('../shared-2/rider.glb').then(g => { body.add(g.scene); rig = makeRig(g.scene, FIX); g.scene.traverse(m => { if (!m.isMesh) return; m.castShadow = true; const k = m.material; k.roughness = .8; k.metalness = 0; k.metalnessMap = k.roughnessMap = null; k.onBeforeCompile = s => { s.uniforms.uTint = suit; s.fragmentShader = 'uniform vec3 uTint;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
 {vec3 c=diffuseColor.rgb;float k=smoothstep(.1,.32,(min(c.r,c.g)-c.b)/max(c.r,.02))*smoothstep(.1,.25,c.r);float L=dot(c,vec3(.33));c=mix(c,uTint*(.4+2.2*L),.62);diffuseColor.rgb=mix(c,uTint*1.05,k);}`); }; });
    reset(-260); window.game = { step, S, G, W, H, hill, chunks, look: pic, on, U, reset, pond: i => pond(kind, i) }; W.run(step); });
}
