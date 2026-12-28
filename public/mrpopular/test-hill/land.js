// The test hill's ground: one long slope down to a lake. x runs across, -z runs down.
import * as T from 'three';
import { ss, clamp, hash } from '../shared-2/kit.js';
const h2 = (x, y) => hash(x * 1.31 + y * 57.7), mixn = (a, b, t) => a + (b - a) * t;
export const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return mixn(mixn(h2(i, j), h2(i + 1, j), f), mixn(h2(i, j + 1), h2(i + 1, j + 1), f), g); };
export const END = 540, DOCK = [544, 590], RAMPS = [130, 255, 385]; // meters from the top
export const cx = z => (17 * Math.sin(z * .0105) + 6 * Math.sin(z * .023)) * (1 - ss(400, 520, -z)); // the trail's middle
export const CX_GLSL = 'float cx(float z){return (17.*sin(z*.0105)+6.*sin(z*.023))*(1.-smoothstep(400.,520.,-z));}';
export function H(x, z) { // the dirt
  const d = -z, u = Math.abs(x - cx(z)); let y = 92 * Math.pow(1 - clamp(d / END), 1.3) + 1.4;
  y += Math.sin(d * .085) * ss(30, 80, d) * (1 - ss(470, 520, d)) + ss(4, 9, u) * .5 + ss(6, 45, u) * ((noise(x * .03 + 9, z * .03) * .65 + noise(x * .09, z * .09) * .35) * 13 - 3);
  for (const r of RAMPS) { const t = (d - r) / 11 + 1; if (t > 0 && t < 1.09) y += 1.7 * (t < 1 ? t * t : 1 - (t - 1) / .09) * (1 - ss(2.2, 3.4, u)); }
  return mixn(mixn(mixn(y, -7, ss(55, 225, u)), -7, ss(20, 180, -d)), -6, ss(END - 6, END + 45, d));
}
export const deck = d => 1.5 + 2.1 * Math.pow(ss(576, 604, d), 1.2);
export const onDock = (x, z) => -z > DOCK[0] && -z < DOCK[1] && Math.abs(x) < 2.3;
export const G = (x, z) => onDock(x, z) ? Math.max(H(x, z), deck(-z)) : H(x, z); // what wheels touch

// dirt, grass, puddles and tire tracks. tr(p) says how far across (x) and down (y) the trail a spot is
export function dirt(U, tracks, { vert, tr, wide, long, skin = '' }) {
  const m = new T.MeshStandardMaterial({ roughness: .92 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { tTrack: { value: tracks } });
    s.vertexShader = 'varying vec3 vW;\n' + (vert[0] || '') + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;' + (vert[1] || ''));
    s.fragmentShader = `varying vec3 vW;uniform sampler2D tTrack;uniform float noise,bumps,rough,sss;
float h2(vec2 p){p=fract(mod(p,289.)*vec2(.12334,.45621));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
${tr}
float trk(vec2 p){vec2 t=tr(p)/vec2(${wide.toFixed(1)},${long.toFixed(1)});return abs(t.x)>.49||t.y<0.||t.y>1.?0.:texture2D(tTrack,vec2(t.x+.5,t.y)).r;}
float wet(vec2 p){vec2 t=tr(p);float u=abs(t.x);return smoothstep(.55,.69,n2(p*vec2(.42,.26)+40.)*.74+n2(p*1.3)*.18+n2(p*6.)*.08)*(1.-smoothstep(2.6,4.4,u))*smoothstep(8.,14.,t.y);}
float high(vec2 p){float t=trk(p),tread=step(.5,fract(tr(p).y*-5.+abs(fract(tr(p).x*7.)-.5)));return n2(p*3.)*.05+n2(p*11.)*.018+n2(p*37.)*.006-t*(.05+.022*tread);}
` + s.fragmentShader.replace('#include <color_fragment>', `
 vec2 q=vW.xz;float u=abs(tr(q).x),far=1.-smoothstep(30.,140.,-0.+length(vViewPosition)),a1=n2(q*.35),a2=n2(q*1.7),a3=n2(q*9.);
 float trail=1.-smoothstep(3.6,5.,u+(a2-.5)*1.8*noise),pud=wet(q)*rough,tk=trk(q)*trail;
 vec3 flatc=mix(vec3(.22,.36,.12),vec3(.52,.24,.12),trail);
 vec3 dirt=mix(vec3(.23,.115,.065),vec3(.40,.235,.145),a1*.6+a2*.4)*(.8+.4*a3);dirt=mix(dirt,vec3(.42,.34,.27),smoothstep(.74,.86,n2(q*23.))*.45*far);
 vec3 grass=mix(vec3(.085,.13,.045),vec3(.19,.20,.075),a1)*(.72+.56*a3);grass=mix(grass,vec3(.19,.115,.065)*(.7+.6*a3),smoothstep(.45,.75,n2(q*.14+7.)*.7+a2*.3));
 float shore=1.-smoothstep(.3,1.6,vW.y);
 vec3 c=mix(flatc,mix(mix(grass,dirt,trail),vec3(.40,.27,.16)*(.8+.4*a3),shore),noise);
 c*=1.-.35*tk*max(noise,bumps);c*=1.-.6*pud;c*=1.-.4*rough*shore*(1.-smoothstep(0.,.5,vW.y));
 ${skin}
 diffuseColor.rgb=c;`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.04,smoothstep(.46,.54,pud));roughnessFactor=mix(roughnessFactor,.35,rough*(1.-smoothstep(.05,.45,vW.y)));')
      .replace('#include <opaque_fragment>', 'outgoingLight=min(outgoingLight,vec3(1.6));\n#include <opaque_fragment>')
      .replace('#include <normal_fragment_maps>', `if(bumps*far>.01){float e=.035,b0=high(q);vec3 gg=vec3(high(q+vec2(e,0.))-b0,0.,high(q+vec2(0.,e))-b0)/e;normal=normalize(normal-(viewMatrix*vec4(gg,0.)).xyz*far*bumps*.8*(1.-pud));}if(pud>.5)normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);`)
      .replace('#include <opaque_fragment>', '{float back=pow(max(dot(-normalize(vViewPosition),directionalLights[0].direction),0.),4.);outgoingLight+=diffuseColor.rgb*directionalLights[0].color*back*.12*sss*(1.-trail);}\n#include <opaque_fragment>');
  };
  return m;
}
export function ground(U, tracks) {
  const COLS = 170, Z0 = 200, Z1 = -640, ROWS = Z0 - Z1, n = (COLS + 1) * (ROWS + 1), P = new Float32Array(n * 3), N = new Float32Array(n * 3), idx = []; let k = 0;
  for (let j = 0; j <= ROWS; j++) for (let i = 0; i <= COLS; i++) { const z = Z0 - j, u = i / COLS * 2 - 1, x = cx(z) + 230 * (.16 * u + .84 * u * u * u), y = H(x, z), e = .5, a = H(x - e, z) - H(x + e, z), b = H(x, z - e) - H(x, z + e), l = Math.hypot(a, 1, b); P.set([x, y, z], k); N.set([a / l, 1 / l, b / l], k); k += 3; if (i < COLS && j < ROWS) { const q = j * (COLS + 1) + i; idx.push(q, q + 1, q + COLS + 1, q + 1, q + COLS + 2, q + COLS + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setIndex(idx);
  const m = dirt(U, tracks, { vert: '', tr: CX_GLSL + 'vec2 tr(vec2 p){return vec2(p.x-cx(p.y),-p.y);}', wide: 10, long: 680 });
  const mesh = new T.Mesh(g, m); mesh.receiveShadow = true; mesh.frustumCulled = false; return mesh;
}

// far hills: ridged fractal land, and the plain cones it replaces
export const ridged = (x, y) => { let a = .55, s = 0, w = 1; for (let o = 0; o < 6; o++) { let r = 1 - Math.abs(noise(x, y) * 2 - 1); r *= r * w; w = clamp(r * 2); s += r * a; a *= .5; const t = x * 1.62 - y * 1.18; y = x * 1.18 + y * 1.62 + 5.3; x = t; } return s; };
export function far() {
  const A = 420, B = 46, p = [], c = [], idx = [], k = new T.Color(), lo = new T.Color('#25402a'), mid = new T.Color('#5b4a3c'), hi = new T.Color('#a08672');
  const top = (a, t) => { const r = 950 + t * 1500, x = Math.sin(a) * r, z = -480 + Math.cos(a) * r, ahead = .3 + .7 * ss(-.35, .8, -Math.cos(a)); return [x, -9 + ss(0, .5, t) * (1 - .5 * ss(.7, 1, t)) * ridged(x * .0019 + 4, z * .0019 + 2) * 470 * ahead + ss(0, .06, t) * 16, z]; };
  for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const v = top(i / A * 6.28318, j / B); p.push(...v); const s = v[1] / 230 + (noise(v[0] * .02, v[2] * .02) - .5) * .35; k.copy(lo).lerp(mid, ss(.15, .55, s)).lerp(hi, ss(.6, 1, s)); c.push(k.r, k.g, k.b); if (i < A && j < B) { const q = j * (A + 1) + i; idx.push(q, q + A + 1, q + 1, q + 1, q + A + 1, q + A + 2); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(idx); g.computeVertexNormals();
  const real = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.DoubleSide })), cones = new T.Group(), cm = new T.MeshStandardMaterial({ color: '#7d8590', flatShading: true });
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, r = 1500 + hash(i) * 500, s = 120 + hash(i + 9) * 190, m = new T.Mesh(new T.ConeGeometry(s * 1.5, s * (.45 + .55 * ss(-.4, .8, -Math.cos(a))), 5), cm); m.position.set(Math.sin(a) * r, 20, -480 + Math.cos(a) * r); cones.add(m); }
  return [real, cones];
}
