// Everything that happens to the picture after the hill is drawn: shade in corners, mist, clouds, beams, glow, blur and color.
import * as T from 'three';
const VERT = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const IGN = 'float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}';
const POS = 'uniform sampler2D tDepth;uniform mat4 uInv;vec3 at(vec2 u,float d){vec4 p=uInv*vec4(vec3(u,d)*2.-1.,1.);return p.xyz/p.w;}';
function puffTexture(N = 64) { // soft 3D noise that repeats
  const d = new Uint8Array(N * N * N), oct = [4, 8, 16, 32].map(o => ({ o, g: new Float32Array(o * o * o).map(() => Math.random()) }));
  const val = ({ o, g }, x, y, z) => { x *= o / N; y *= o / N; z *= o / N; const i = x | 0, j = y | 0, k = z | 0; let a = x - i, b = y - j, c = z - k; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c); const G = (p, q, r) => g[((r % o) * o + q % o) * o + p % o], L = (q, r) => G(i, q, r) * (1 - a) + G(i + 1, q, r) * a; return (L(j, k) * (1 - b) + L(j + 1, k) * b) * (1 - c) + (L(j, k + 1) * (1 - b) + L(j + 1, k + 1) * b) * c; };
  let m = 0; for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) d[m++] = 255 * (val(oct[0], x, y, z) * .5 + val(oct[1], x, y, z) * .27 + val(oct[2], x, y, z) * .15 + val(oct[3], x, y, z) * .08);
  const t = new T.Data3DTexture(d, N, N, N); t.format = T.RedFormat; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
export function look(W, U, touch, { lake = 'smoothstep(-470.,-560.,q.z)+smoothstep(90.,160.,abs(q.x))', head = '', u = {}, clear = .405, slope = 0, tall = 9, thin = .42, layer = [165, 275], cloud = '', reach = 1500, out = null, before = () => { } } = {}) { // lake: where mist may lie. clear: more blue sky. slope: mist follows a hill. layer, cloud: another deck of clouds. out: a picture to finish later
  const n = x => x.toFixed(5), size = (layer[1] - layer[0]) / 110;
  const { R, cam } = W, target = (o = {}) => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false, ...o });
  const main = target({ depthBuffer: true, samples: touch ? 2 : 4, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); main.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType);
  const aoT = target({ type: T.UnsignedByteType }), air = target(), mirror = target({ depthBuffer: true });
  const S = { tD: { value: main.texture }, tDepth: { value: main.depthTexture }, tAO: { value: aoT.texture }, tAir: { value: air.texture }, tPuff: { value: puffTexture() }, uInv: { value: new T.Matrix4() }, uCam: { value: new T.Vector3() }, uRes: { value: new T.Vector2() }, uAoRes: { value: new T.Vector2() }, uSunP: { value: new T.Vector3() }, uSpeed: { value: 0 }, uA: { value: 1 }, uLamp: { value: new T.Vector3() }, uLampD: { value: new T.Vector3(0, 0, -1) }, uLampI: { value: 1 }, uOff: { value: new T.Vector3() }, ...W.u, ...U, ...u };
  const mat = fragmentShader => new T.ShaderMaterial({ uniforms: S, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: VERT, fragmentShader });
  const shade = mat(`${POS}${IGN}uniform vec3 uCam;uniform vec2 uAoRes;varying vec2 v;void main(){float d=textureLod(tDepth,v,0.).r;vec3 p=at(v,d);float dist=distance(p,uCam);if(d>.99999||dist>150.){gl_FragColor=vec4(1.);return;}
 vec2 e=1./uAoRes;vec3 r1=at(v+vec2(e.x,0.),textureLod(tDepth,v+vec2(e.x,0.),0.).r)-p,r2=p-at(v-vec2(e.x,0.),textureLod(tDepth,v-vec2(e.x,0.),0.).r),u1=at(v+vec2(0.,e.y),textureLod(tDepth,v+vec2(0.,e.y),0.).r)-p,u2=p-at(v-vec2(0.,e.y),textureLod(tDepth,v-vec2(0.,e.y),0.).r);
 vec3 n=normalize(cross(dot(r1,r1)<dot(r2,r2)?r1:r2,dot(u1,u1)<dot(u2,u2)?u1:u2));float rad=.45+dist*.028,px=min(rad/dist*.9,.16),a=ign(gl_FragCoord.xy)*6.2832,o=0.;
 for(int i=0;i<14;i++){float t=(float(i)+.5)/14.;a+=2.39996;vec2 q=v+vec2(cos(a)*uAoRes.y/uAoRes.x,sin(a))*px*sqrt(t);vec3 w=at(q,textureLod(tDepth,q,0.).r)-p;float l=dot(w,w);o+=max(dot(w,n)-.012*dist*.2-.015,0.)/(l+.02)*rad*max(0.,1.-l/(rad*rad*3.));}
 gl_FragColor=vec4(vec3(mix(clamp(1.-o/14.*2.1,0.,1.),1.,smoothstep(70.,150.,dist))),1.);}`);
  const airM = mat(`precision highp sampler3D;${POS}${IGN}uniform sampler3D tPuff;${head}uniform vec3 uCam,uOff,uSun,uSunC,uFog,uCloud,uShade,uMid,uLamp,uLampD;uniform float mist,clouds,beam,uLampI,uT,uStars;varying vec2 v;
${cloud || `float cl(vec3 p,float lo){float h=(p.y-165.)/110.;p.x+=uT*5.;float b=texture(tPuff,p*vec3(.0017,.0021,.0017)).r,k=smoothstep(.0,.25,h)*smoothstep(1.,.35,h);b=b*k-${clear};if(b<0.||lo>.5)return max(b,0.)*5.;b-=(texture(tPuff,p*.011).r-.35)*.17;return max(b,0.)*6.;}`}
void main(){float d=textureLod(tDepth,v,0.).r;vec3 p=at(v,d),D=p-uCam;float L=length(D);D/=L;if(d>.99999)L=5000.;float j=ign(gl_FragCoord.xy),s=max(dot(D,uSun),0.),ph=.35+.9*pow(s,5.)+1.6*pow(s,40.);vec3 c=vec3(0.),mc=vec3(0.);float A=1.,M=1.,ce=1e9;
 if(clouds>.01){float iy=1./(abs(D.y)<1e-4?1e-4:D.y),a=(${n(layer[0])}-uCam.y-uOff.y)*iy,b=(${n(layer[1])}-uCam.y-uOff.y)*iy,t0=max(min(a,b),0.),t1=min(min(max(a,b),L),3600.);t1=min(t1,t0+${n(reach)});ce=t0;if(t1>t0){float st=(t1-t0)/${touch ? '22.' : '36.'},t=t0+st*j;for(int i=0;i<${touch ? 22 : 36};i++){vec3 q=uCam+uOff+D*t;float g=cl(q,0.)*clouds${reach < 1500 ? `*(.12+.88*smoothstep(6.,34.,t))*(1.-smoothstep(${n(reach * .6)},${n(reach)},t))` : ''};if(g>.004){float sh=exp(-(cl(q+uSun*${n(16 * size)},1.)+cl(q+uSun*${n(42 * size)},1.))*1.1);vec3 k=mix(uShade*.75,uCloud,.25+.75*sh)*.62+uSunC*sh*ph*1.5*(1.-uStars*.6);k=mix(k,mix(uFog,uMid,.4),1.-exp(-t*.00055));float f=exp(-g*st*${n(.045 / size)});c+=A*(1.-f)*k;A*=f;if(A<.02)break;}t+=st;}}
  float fade=1.-smoothstep(2000.,3600.,ce);c*=fade;A=mix(1.,A,fade);}
 if(mist>.01){float dy=D.y-${n(slope)}*D.z,cy=uCam.y-${n(slope)}*uCam.z,iy=1./(abs(dy)<1e-4?1e-4:dy),a=(-.2-cy)*iy,b=(${n(tall)}-cy)*iy,t0=max(min(a,b),0.),t1=min(max(a,b),min(L,900.));if(t1>t0){float n=16.,st=(t1-t0)/n,t=t0+st*j;for(int i=0;i<16;i++){vec3 q=uCam+D*t;q.y-=${n(slope)}*q.z;q.xz+=uOff.xz;float g=texture(tPuff,vec3(q.x*.009+uT*.004,q.y*.03-uT*.006,q.z*.009+uT*.006)).r*.65+texture(tPuff,q*vec3(.031,.07,.031)+uT*.01).r*.35;g=smoothstep(.41,.73,g)*exp(-max(q.y,0.)*${n(thin)})*(${lake});float f=exp(-g*st*.05*mist);mc+=M*(1.-f)*(mix(uFog,uCloud,.35)*.75+uSunC*ph*.55*(1.-uStars*.5));M*=f;t+=st;}}}
 if(uCam.y+uOff.y>${n(layer[0])}){mc=c+A*mc;}else{mc=mc+M*c;}M*=A;
 if(beam>.01){float e=min(L,34.),st=e/14.,t=st*j;for(int i=0;i<14;i++){vec3 q=uCam+D*t-uLamp;float l=length(q),g=dot(q/l,uLampD);mc+=vec3(1.,.86,.58)*uLampI*beam*st*.10*smoothstep(.925,.995,g)*smoothstep(.1,.8,l)*exp(-l*.13)/(1.+l*.22)*(.7+.6*texture(tPuff,(uCam+D*t)*.09+uT*.03).r);t+=st;}}
 gl_FragColor=vec4(mc,M);}`);
  const final = mat(`${IGN}uniform sampler2D tD,tAO,tAir;uniform vec3 uSunP,uSunC;uniform vec2 uRes,uAoRes;uniform float ao,blur,grade,glow,beam,uSpeed,uStars,uA;varying vec2 v;
vec3 aces(vec3 x){x*=.92;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 S(vec2 u){vec2 h=1./uAoRes;float a=(texture2D(tAO,u+h*vec2(-1.,-1.)).r+texture2D(tAO,u+h*vec2(1.,-1.)).r+texture2D(tAO,u+h*vec2(-1.,1.)).r+texture2D(tAO,u+h).r)*.25;vec4 m=(texture2D(tAir,u+h*vec2(.7,.3))+texture2D(tAir,u+h*vec2(-.3,.7))+texture2D(tAir,u-h*vec2(.7,.3))+texture2D(tAir,u-h*vec2(-.3,.7)))*.25;return textureLod(tD,u,0.).rgb*mix(1.,a,ao)*m.a+m.rgb;}
void main(){vec2 c=v-vec2(.5,.47);float r2=dot(c,c);vec3 col=S(v);
 float am=blur*uSpeed*smoothstep(.045,.42,r2)*.048;if(am>.002){float j=ign(gl_FragCoord.xy);for(int i=1;i<10;i++)col+=S(v-c*am*(float(i)-j));col/=10.;}
 if(glow>.01){vec3 g=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.785;vec2 o=vec2(cos(a)/uA,sin(a));g+=max(textureLod(tD,v+o*.010,2.6).rgb-1.,0.)*.6+max(textureLod(tD,v+o*.034,4.6).rgb-.9,0.)*.5;}col+=min(g/8.,vec3(3.))*.42*glow*texture2D(tAir,v).a;}
 if(uSunP.z*beam>0.){vec2 d=(uSunP.xy-v)/16.;vec3 s=vec3(0.);float w=1.;vec2 p=v+d*ign(gl_FragCoord.xy);for(int i=0;i<15;i++){s+=min(max(textureLod(tD,p,2.).rgb-.95,0.),1.5)*w*texture2D(tAir,p).a;w*=.94;p+=d;}col+=s/15.*uSunC*uSunP.z*.36*beam;}
 vec3 raw=clamp(col,0.,1.),f=aces(col);float L=dot(f,vec3(.3,.59,.11));f=mix(vec3(L),f,1.04);f+=mix(vec3(-.018,.0,.034),vec3(.036,.010,-.024),smoothstep(.12,.8,L))*(1.-uStars*.8);f=mix(f,f*f*(3.-2.*f),.34);f*=1.-.55*smoothstep(.16,.62,r2);
 gl_FragColor=vec4(mix(raw,f,grade),1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(ign(gl_FragCoord.xy)-.5)/200.;}`);
  const scene = new T.Scene(), quad = new T.Mesh(new T.PlaneGeometry(2, 2)), flat = new T.Camera(); quad.frustumCulled = false; scene.add(quad);
  const pass = (m, to) => { quad.material = m; R.setRenderTarget(to); R.render(scene, flat); };
  const eye = new T.PerspectiveCamera(); eye.matrixAutoUpdate = eye.matrixWorldAutoUpdate = false; const flipY = new T.Matrix4().makeScale(1, -1, 1), flipX = new T.Matrix4().makeScale(-1, 1, 1), cut = [new T.Plane(new T.Vector3(0, 1, 0), .05)], none = [], sp = new T.Vector3(), dir = new T.Vector3(), z = new T.Vector2(), last = new T.Vector2();
  R.info.autoReset = false; R.shadowMap.autoUpdate = false;
  return { mirror: mirror.texture, S, size: z, draw(on, level = 0) { // level: how high the mirror lies
    R.info.reset(); R.getDrawingBufferSize(z); if (!z.equals(last)) { last.copy(z); main.setSize(z.x, z.y); const h = [Math.round(z.x / 2), Math.round(z.y / 2)]; aoT.setSize(...h); air.setSize(...h); mirror.setSize(...h); S.uRes.value.copy(z); S.uAoRes.value.set(...h); }
    cam.updateMatrixWorld(); S.uA.value = cam.aspect; S.uCam.value.copy(cam.position); S.uInv.value.copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse);
    if (on.mirror && cam.position.y < 160 + level) { flipY.elements[13] = 2 * level; cut[0].constant = .05 - level; before(true); eye.matrixWorld.multiplyMatrices(flipY, cam.matrixWorld); eye.matrixWorldInverse.copy(eye.matrixWorld).invert(); eye.projectionMatrix.multiplyMatrices(flipX, cam.projectionMatrix); eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert(); eye.far = cam.far; R.clippingPlanes = cut; R.setRenderTarget(mirror); R.render(W.scene, eye); R.clippingPlanes = none; before(false); }
    R.shadowMap.needsUpdate = true; R.setRenderTarget(main); R.render(W.scene, cam);
    if (on.ao) pass(shade, aoT); pass(airM, air);
    sp.copy(W.sunDir).multiplyScalar(500).add(cam.position).project(cam); const front = W.sunDir.dot(cam.getWorldDirection(dir)), e = Math.max(Math.abs(sp.x), Math.abs(sp.y)); S.uSunP.value.set(sp.x * .5 + .5, sp.y * .5 + .5, front > 0 ? T.MathUtils.smoothstep(1.5 - e, 0, .6) * (W.night > .5 ? .5 : 1) : 0);
    pass(final, out);
  } };
}
