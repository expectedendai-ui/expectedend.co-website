// The lake: 16 sizes of waves added together, a real mirror of the shore, and light that glows through the wave tips.
import * as T from 'three';
import { hash } from '../shared-2/kit.js';
const W = Array.from({ length: 16 }, (_, i) => { const L = 34 * Math.pow(.74, i), k = 6.2832 / L, a = -1.2 + (hash(i + 3) - .5) * 2.4; return [Math.sin(a) * k, Math.cos(a) * k, L * .0036 * (.7 + .6 * hash(i + 40)), Math.sqrt(9.8 * k)]; });
export const swell = (x, z, t) => { let y = 0; for (let i = 0; i < 7; i++) y += W[i][2] * Math.sin(W[i][0] * x + W[i][1] * z + t * W[i][3]); return y; }; // the same waves, for things that float
const f = x => { const s = x.toFixed(6); return s; };
const WAVES = `const vec4 WV[16]=vec4[16](${W.map(w => `vec4(${w.map(f)})`).join()});`;
export function lake(U, sky, mirror, { swell = 1, head = '', deep = '', foam = '', u = {} } = {}) { // the ocean adds its own color, breakers and bigger swell
  const R = 110, S = 160, p = [0, 0, 0], idx = []; for (let j = 1; j <= R; j++) for (let i = 0; i < S; i++) { const r = 2600 * Math.pow(j / R, 3.2) + j * .35, a = i / S * 6.28318; p.push(Math.sin(a) * r, 0, Math.cos(a) * r); const b = 1 + (j - 1) * S + i, c = 1 + (j - 1) * S + (i + 1) % S; if (j === 1) idx.push(0, b, c); if (j < R) idx.push(b, b + S, c, c, b + S, c + S); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(idx);
  const m = new T.ShaderMaterial({ side: T.DoubleSide, toneMapped: false, uniforms: { ...U, ...sky, tMirror: { value: mirror }, uRes: { value: new T.Vector2() }, uT: sky.uT, ...u }, vertexShader: `${WAVES}uniform float waves,uT;varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);float d=distance(w.xz,cameraPosition.xz),y=0.;for(int i=0;i<16;i++){float k=length(WV[i].xy);y+=WV[i].z*sin(dot(WV[i].xy,w.xz)+uT*WV[i].w)*(1.-smoothstep(3./k,26./k,d));}w.y=y*waves*${swell.toFixed(2)};vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `${WAVES}${head}uniform float waves,mirror,sss,rough,noise,uT,uStars;uniform vec3 uTop,uMid,uLow,uFog,uSunC,uSun;uniform sampler2D tMirror;uniform vec2 uRes;varying vec3 vP;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 E=cameraPosition-vP;float d=length(E);E/=d;vec2 s=vec2(0.);for(int i=0;i<16;i++){float k=length(WV[i].xy);s+=WV[i].xy*WV[i].z*cos(dot(WV[i].xy,vP.xz)+uT*WV[i].w)*(1.-smoothstep(20./k,160./k,d));}
 if(d<90.){vec2 q=vP.xz*2.2+vec2(uT*.5,uT*.3);float b=n2(q);s+=vec2(n2(q+vec2(.2,0.))-b,n2(q+vec2(0.,.2))-b)*.22*(1.-d/90.);}
 s*=waves*(.55+.45*n2(vP.xz*.02+uT*.03));vec3 N=normalize(vec3(-s.x,1.,-s.y));float F=.03+.97*pow(1.-max(dot(N,E),0.),5.);
 vec3 r=reflect(-E,N);r.y=abs(r.y);vec3 ref=mix(uLow,uMid,smoothstep(0.,.24,r.y));ref=mix(ref,uTop,smoothstep(.16,.75,r.y));
 if(mirror>.01){vec2 uv=gl_FragCoord.xy/uRes;uv.x=1.-uv.x;uv+=vec2(-N.x,N.z)*vec2(.9,1.1)*.5;ref=mix(ref,texture2D(tMirror,clamp(uv,.002,.998)).rgb,mirror);}else F*=.35;
 vec3 deep=mix(vec3(.012,.05,.055),vec3(.03,.02,.10),uStars)*(.5+uSunC*.9);${deep}
 vec3 c=mix(deep,ref,F);
 float glint=pow(max(dot(reflect(-E,N),uSun),0.),mix(40.,900.,rough));c+=uSunC*glint*mix(.4,9.,rough);
 c+=vec3(.05,.42,.30)*uSunC*sss*waves*smoothstep(.02,.32,vP.y)*(.25+pow(max(dot(-E,uSun),0.),3.))*.55*(1.-smoothstep(60.,260.,d));
 ${foam}
 c=mix(c,uFog,smoothstep(500.,2500.,d)*.85);gl_FragColor=vec4(c,1.);}` });
  const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 2; return mesh;
}
