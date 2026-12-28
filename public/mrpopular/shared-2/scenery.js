// Scenery for the older games: far mountains and mesas, snowy firs, cracked stone, frozen lakes and oases, islands in the sky.
import * as T from 'three';
import { build, cone, cyl, ball, box, paint } from './models.js';
import { clamp, ss, hash, touch } from './kit.js';
import { canvas, leafy, tube } from '../test-hill/things.js';
import { noise, ridged } from '../test-hill/land.js';
const V = (...a) => new T.Vector3(...a), HASH = 'float h2(vec2 p){p=fract(mod(p,289.)*vec2(.12334,.45621));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}';
const mesh3 = (p, idx, c) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };

// real far land all the way around, lit by the sun. It moves along with the camera, so it never gets closer
export function range(W, snow) {
  const A = touch ? 260 : 460, B = touch ? 26 : 44, p = [], c = [], idx = [], k = new T.Color(), col = snow ? ['#5f7396', '#8b9ab8', '#eef4ff'] : ['#8a4327', '#c2683a', '#e8a467'], [lo, mid, hi] = col.map(x => new T.Color(x));
  for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) {
    const a = i / A * 6.28318, t = j / B, r = 1150 + t * 1900, x = Math.sin(a) * r, z = Math.cos(a) * r, w = i === A ? 0 : i, X = Math.sin(w / A * 6.28318) * r, Z = Math.cos(w / A * 6.28318) * r; let y;
    if (snow) y = ridged(X * .0013 + 4, Z * .0013 + 2) * 900 * ss(0, .55, t) * (1 - .4 * ss(.75, 1, t)); else { const n = noise(X * .0021 + 9, Z * .0021) * .7 + noise(X * .006, Z * .006 + 4) * .3, up = ss(.5, .56, n) * .55 + ss(.62, .66, n) * .3; y = (up * 330 + ridged(X * .004, Z * .004) * 60 * up + n * 40) * ss(0, .3, t); }
    p.push(x, j ? y : -1100, z); const s = snow ? y / 420 + (noise(X * .012, Z * .012) - .5) * .7 : .5 + .5 * Math.sin(y * .11 + noise(X * .01, Z * .01) * 3); k.copy(lo).lerp(mid, ss(.1, .4, s)).lerp(hi, ss(.42, .75, s)); c.push(k.r, k.g, k.b);
    if (i < A && j < B) { const q = j * (A + 1) + i; idx.push(q, q + A + 1, q + 1, q + 1, q + A + 1, q + A + 2); }
  }
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.DoubleSide, fog: false });
  m.onBeforeCompile = s => { s.uniforms.uFog = W.u.uFog; s.vertexShader = 'varying float vY;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvY=position.y;'); s.fragmentShader = 'uniform vec3 uFog;varying float vY;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>\ngl_FragColor.rgb=mix(uFog,gl_FragColor.rgb,smoothstep(-40.,${snow ? '420.' : '240.'},vY)*${snow ? '.8' : '.72'});`); };
  const o = new T.Mesh(mesh3(p, idx, c), m); o.frustumCulled = false; o.renderOrder = -1; W.scene.add(o); return o;
}

export function fir(U) { // a dark core, needles on every branch, snow lying on top
  const map = canvas(128, 256, x => { x.lineCap = 'round'; x.strokeStyle = '#3d2c22'; x.lineWidth = 5; x.beginPath(); x.moveTo(64, 256); x.lineTo(64, 20); x.stroke();
    for (let i = 0; i < 620; i++) { const t = Math.random(), s = Math.random() < .5 ? -1 : 1, y = 250 - t * 236, l = (14 + 44 * Math.pow(1 - t, .7)) * (.6 + Math.random() * .5); x.strokeStyle = `hsl(${148 + Math.random() * 22} ${30 + Math.random() * 16}% ${13 + Math.random() * 15}%)`; x.lineWidth = 2 + Math.random() * 2; x.beginPath(); x.moveTo(64 + (Math.random() - .5) * 6, y); x.lineTo(64 + s * l, y - l * (.45 + Math.random() * .4)); x.stroke(); }
    for (let i = 0; i < 90; i++) { const t = Math.random(), w = (1 - t) * 40 + 6, r = 3 + Math.random() * 9 * (1 - t * .5); x.fillStyle = `rgba(${225 + Math.random() * 20 | 0},${234 + Math.random() * 14 | 0},250,.95)`; x.beginPath(); x.ellipse(64 + (Math.random() - .5) * w * 1.5, 246 - t * 226, r, r * .62, Math.random() * 3, 0, 6.3); x.fill(); } });
  const p = [], n = [], uv = [], c = [], twist = touch ? [0] : [-.5, .5];
  for (let j = 0; j < 13; j++) { const t = j / 12, y = 1 + t * 5.4, L = 2 * Math.pow(1 - t, .82) + .3, N = 9 - (t * 5 | 0); for (let i = 0; i < N; i++) for (const w of twist) { const a = (i + hash(j * 9 + i) * .6) / N * 6.2832 + j * 1.3, l = L * (.82 + .3 * hash(j * 5 + i + 3)), dir = V(Math.sin(a), 0, Math.cos(a)), side = V(dir.z, 0, -dir.x).multiplyScalar(Math.cos(w)).add(V(0, Math.sin(w), 0)).multiplyScalar(.3 * l + .16), base = dir.clone().multiplyScalar(.02).setY(y + .25), tip = dir.clone().multiplyScalar(l).setY(y - l * .34), v = [base.clone().sub(side), base.clone().add(side), tip.clone().add(side), tip.clone().sub(side)];
    for (const k of [0, 1, 2, 0, 2, 3]) { p.push(...v[k].toArray()); const e = dir.clone().multiplyScalar(.75).setY(.72).normalize(); n.push(e.x, e.y, e.z); uv.push(k === 0 || k === 3 ? 0 : 1, k < 2 ? 0 : 1); const s = (k < 2 ? .5 : 1) * (.72 + .28 * t); c.push(s, s, s); } } }
  const g = new T.BufferGeometry(); for (const [k, a, s] of [['position', p, 3], ['normal', n, 3], ['uv', uv, 2], ['color', c, 3]]) g.setAttribute(k, new T.Float32BufferAttribute(a, s));
  return { trunk: [build([cyl(.13, .24, 2, 8), '#4a3428', [0, .5, 0]], [cone(1.1, 5, 9), '#14261f', [0, 3.6, 0]], [cone(.16, 1.3, 6), '#dfe9f7', [0, 6.7, 0]]), paint({ roughness: .95 })], crown: [g, leafy(U, map, '.025')] };
}

// painted things that look like stone or wood up close: grain, cracks, and snow lying on what faces up
export function worn(U, { snow = 0, grain = 1, strata = 0, ...o } = {}) {
  const m = paint({ roughness: .9, ...o });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = 'varying vec3 vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;\n#ifdef USE_INSTANCING\nvO*=length(instanceMatrix[1].xyz);\n#endif');
    s.fragmentShader = `uniform float noise,bumps,crack;varying vec3 vO;${HASH}
float hi(vec3 p){vec2 a=vec2(p.x+p.z*.7,p.y*1.3+p.z*.4);float c=1.-min(1.,abs(n2(a*.9+7.)-.5)*16.);return n2(a*2.4)*.5+n2(a*9.)*.22+n2(a*31.)*.1-c*.35*crack;}
` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
float hh=hi(vO*${grain.toFixed(2)});diffuseColor.rgb*=mix(1.,.62+.72*hh,noise);${strata ? `diffuseColor.rgb*=.86+.2*sin(vO.y*${strata.toFixed(2)}+n2(vO.xz*.4)*4.);` : ''}`)
      .replace('#include <normal_fragment_maps>', `{float fd=(1.-smoothstep(18.,70.,length(vViewPosition)))*bumps;if(fd>.01){vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float det=dot(dx,r1);vec3 gr=sign(det)*(dFdx(hh)*r1+dFdy(hh)*r2);normal=normalize(max(abs(det),1e-6)*normal-gr*.10*fd);}}
${snow ? `{vec3 up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;float k=smoothstep(.38,.62,dot(normal,up)+(hh-.4)*.35);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.86,.94),k*${snow.toFixed(2)});}` : ''}`); };
  return m;
}

export function cactus() { // a saguaro: deep ribs, pale spines, pink flowers
  const rib = (r, h, n = 13) => { const g = new T.CapsuleGeometry(r, h, touch ? 3 : 5, n * (touch ? 2 : 3)), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = 1 + .13 * Math.cos(Math.atan2(x, z) * n); p.setXYZ(i, x * k, p.getY(i), z * k); } g.computeVertexNormals(); return g; }, g = '#46794a', parts = [[rib(.36, 2.9), g, [0, 1.7, 0]]];
  for (const [s, y, h] of [[1, 1.5, .9], [-1, 2, .7]]) parts.push([rib(.2, .5, 9), g, [s * .55, y, 0], [0, 0, Math.PI / 2]], [rib(.21, h, 9), g, [s * .95, y + h / 2, 0]], [ball(.13), '#ff6fa3', [s * .95, y + h + .22, 0], [0, 0, 0], [1, .7, 1]]);
  for (let i = 0; i < (touch ? 0 : 60); i++) { const a = (i % 13) / 13 * 6.2832, y = .5 + hash(i) * 2.9; parts.push([box(.012, .012, .12), '#efe3c0', [Math.sin(a) * .43, y, Math.cos(a) * .43], [hash(i + 5) - .5, a, 0]]); } for (let i = 0; i < 4; i++) parts.push([ball(.13), '#ff8ab8', [Math.sin(i * 1.6) * .17, 3.5, Math.cos(i * 1.6) * .17], [0, 0, 0], [1, .7, 1]]);
  return build(...parts);
}
export function cabin() { // stacked logs under a snowy roof
  const p = [[box(4.7, 2.5, 3.7), '#54331f', [0, 1.3, 0]]]; for (let i = 0; i < 8; i++) { const y = .2 + i * .34, c = ['#9a5f3c', '#8a5233', '#a86b45'][i % 3]; for (const s of [-1, 1]) p.push([cyl(.18, .18, 5.6, 9), c, [0, y, s * 1.95], [0, 0, Math.PI / 2]], [cyl(.18, .18, 4.6, 9), c, [s * 2.45, y + .17, 0], [Math.PI / 2, 0, 0]]); }
  p.push([cyl(1.95, 1.95, 3.9, 3), '#8a4e31', [0, 2.95, 0], [Math.PI / 2, Math.PI, 0], [1, 1, .62]], [box(.8, 1.8, .8), '#7d7a7c', [1.3, 4, -.8]], [box(1, 1.8, .12), '#4a2a1a', [0, .9, 2.12]]); for (const s of [-1, 1]) p.push([box(3.4, .1, 5.3), '#5a3826', [s * 1.38, 3.2, 0], [0, 0, s * -.62]], [box(3.5, .34, 5.4), '#f3f8ff', [s * 1.4, 3.42, 0], [0, 0, s * -.62]]);
  return build(...p);
}
export function ruin() { // two fluted columns and a cracked beam
  const flute = (a, b, h) => { const g = new T.CylinderGeometry(a, b, h, 64, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), k = 1 - .06 * Math.abs(Math.cos(Math.atan2(x, z) * 8)) - .05 * noise(y * 2.1 + 3, Math.atan2(x, z) * 2); p.setXYZ(i, x * k, y, z * k); } g.computeVertexNormals(); return g; }, c = '#dfb27c', d = '#c9965f';
  return build(...[-3, 3].flatMap(x => [[flute(.6, .7, 5.2), c, [x, 2.6, 0]], [box(1.8, .3, 1.8), d, [x, .12, 0]], [cyl(.85, .95, .3, 24), d, [x, .4, 0]], [cyl(.85, .62, .4, 24), d, [x, 5, 0]], [box(1.7, .3, 1.7), d, [x, 5.3, 0]]]), [box(8.6, .9, 1.5), c, [0, 5.95, 0]], [box(9, .3, 1.8), d, [0, 6.5, 0]], ...[-3, -1.8, -.6, .6, 1.8, 3].map(x => [box(.5, .5, .1), d, [x, 5.95, .78]]), [box(1.1, .6, .9), c, [4.6, .2, 1.6], [.3, .6, .4]]);
}

// a frozen lake or a desert pool. near: the one the mirror is set to
export function pool(W, L, ice, near) {
  return new T.ShaderMaterial({ transparent: true, toneMapped: false, uniforms: { ...W.u, ...L.U, tMirror: { value: L.pic.mirror }, uRes: L.pic.S.uRes, uNear: { value: near ? 1 : 0 } }, vertexShader: 'varying vec3 vP;varying vec2 vQ;void main(){vQ=uv*2.-1.;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `uniform vec3 uTop,uMid,uLow,uFog,uSunC,uSun,uShade;uniform float uT,uStars,uNear,mirror,rough,noise;uniform sampler2D tMirror;uniform vec2 uRes;varying vec3 vP;varying vec2 vQ;${HASH}
void main(){vec3 E=cameraPosition-vP;float d=length(E);E/=d;vec2 q=vP.xz;float f=1.-smoothstep(20.,120.,d);
 ${ice ? 'vec2 s=(vec2(n2(q*.8),n2(q*.8+9.))-.5)*.02*f;' : 'vec2 a=q*1.6+vec2(uT*.4,uT*.25);float b=n2(a);vec2 s=vec2(n2(a+vec2(.2,0.))-b,n2(a+vec2(0.,.2))-b)*.3*f;'}
 vec3 N=normalize(vec3(-s.x,1.,-s.y));float F=${ice ? '.16+.84' : '.05+.95'}*pow(1.-max(dot(N,E),0.),${ice ? '3.' : '4.'});vec3 r=reflect(-E,N);r.y=abs(r.y);vec3 ref=mix(uLow,uMid,smoothstep(0.,.24,r.y));ref=mix(ref,uTop,smoothstep(.16,.75,r.y));
 if(uNear*mirror>.01){vec2 uv=gl_FragCoord.xy/uRes;uv.x=1.-uv.x;uv+=vec2(-N.x,N.z)*.5;ref=texture2D(tMirror,clamp(uv,.002,.998)).rgb;}
 vec3 lit=uSunC*.55+uMid*.4;${ice ? `float c1=1.-min(1.,abs(n2(q*.28)-.5)*42.),c2=1.-min(1.,abs(n2(q*.75+20.)-.5)*30.),dust=smoothstep(.52,.72,n2(q*.16+3.)*.65+n2(q*1.4)*.35);vec3 c=mix(vec3(.05,.17,.25),vec3(.12,.34,.42),n2(q*.3))*lit*1.4;c+=(c1*.35+c2*.14)*lit*noise;c=mix(c,ref,F);c=mix(c,vec3(.74,.82,.93)*lit*1.1,max(dust*.8,smoothstep(.82,.98,length(vQ)+n2(q)*.12))*noise);` : 'vec3 c=mix(vec3(.02,.24,.25),vec3(.10,.42,.34),smoothstep(.45,.95,length(vQ)))*lit*1.3;c=mix(c,ref,F);'}
 c+=uSunC*pow(max(dot(r,uSun),0.),mix(60.,700.,rough))*mix(.3,5.,rough);c=mix(c,uFog,smoothstep(130.,480.,d));gl_FragColor=vec4(c,${ice ? '1.' : 'smoothstep(1.,.86,length(vQ))'});}` });
}

/* islands in the sky, one unit wide: grass on a cracked rock that hangs down to a point */
export const top = (x, z, seed = 0) => { const r = Math.hypot(x, z); return .2 - .13 * r ** 4 + (noise(x * 2.4 + seed, z * 2.4 + 5) - .5) * .13; };
export function skyRock(seed) {
  const N = touch ? 44 : 72, M = touch ? 30 : 48, p = [], c = [], idx = [], k = new T.Color(), rock = [new T.Color('#7a5a4b'), new T.Color('#c79c7c')], green = [new T.Color('#3f7a32'), new T.Color('#86b04a')];
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const a = (i % N) / N * 6.28318, s = Math.sin(a), o = Math.cos(a), v = j / M; let r, y, g = 0;
    if (v < .3) { r = v / .3 * 1.03; y = top(s * r, o * r, seed); g = 1; } else { const t = (v - .3) / .7; r = 1.06 * Math.pow(Math.max(0, 1 - Math.pow(t, 2.1)), .8); y = .05 - 1.95 * t; const e = noise(s * 2.2 + seed + 6, o * 2.2 + y * 1.3) - .5, w = y * 7 + noise(s * 1.5 + 9, o * 1.5 + seed) * 5, ledge = Math.pow(Math.abs(w - Math.floor(w) - .5) * 2, 5), cut = 1 - Math.min(1, Math.abs(noise(s * 3.4 + 8, o * 3.4 + seed) - .5) * 9); r *= 1 + (e * .55 - ledge * .07 - cut * .2 + (ridged(s * 1.7 + y + 4, o * 1.7 + seed + 4) - .5) * .3) * ss(0, .14, t); y += (noise(s * 4 + 3, o * 4 + seed) - .5) * .5 * ss(.5, 1, t); g = t < .16 + noise(s * 5 + 7, o * 5 + seed) * .16 ? .9 : 0; k.copy(rock[0]).lerp(rock[1], clamp(.55 + e - ledge * .5 - cut * .6 + .25 * Math.sin(y * 14))); }
    if (g) k.copy(green[0]).lerp(green[1], clamp(noise(s * r * 4 + 9, o * r * 4) + (g < 1 ? -.3 : 0))); p.push(s * r, y, o * r); c.push(k.r, k.g, k.b); if (i < N && j < M) { const q = j * (N + 1) + i; idx.push(q, q + N + 1, q + 1, q + 1, q + N + 1, q + N + 2); } }
  return mesh3(p, idx, c);
}
