import * as React from "react";
import { createShaderCanvas, type ShaderCanvas } from "./water-check-shader";

/** The app's Water theme by day (src/components/water/sunbeamsShader.ts there): surface, upper, lower, deep, light. */
const DAY = {
  W0: [0.06, 0.47, 0.68],
  W1: [0.03, 0.3, 0.52],
  W2: [0.014, 0.16, 0.325],
  W3: [0.006, 0.062, 0.145],
  Q: [0.55, 0.92, 1],
} as const;

/**
 * R is the picture in points of a 390-wide phone, K the pixels drawn per point, T seconds, X where the sun stands
 * (0 left, 1 right), W0 to W3 the water from the surface down and Q the light. Made of waves only: random noise
 * came out as square blocks on Apple graphics chips.
 */
const SUNBEAMS_FRAGMENT = `
precision highp float;
uniform vec2 R; uniform float T, K, X; uniform vec3 W0, W1, W2, W3, Q;
float sm(float a,float b,float x){return smoothstep(a,b,x);}
float h1(float n){return fract(sin(n*12.71+3.117)*437.585);}
// Bright threads where two bent waves cross: the net of light a surface throws.
float net(vec2 p){p*=1.5;vec2 q=p+vec2(sin(p.y*1.1+T*.55),cos(p.x*1.2-T*.45))*.9;q+=vec2(sin(q.y*1.9-T*.65),cos(q.x*1.7+T*.55))*.45;
 float a=abs(sin(q.x*1.25+.6*q.y)),b=abs(sin(q.y*1.35-.5*q.x));return pow(1.-min(a,b),4.5)*.55+pow(1.-a,2.)*pow(1.-b,2.)*.9;}
float caus(vec2 p){float a=net(p),b=net(p*1.37+vec2(4.2,T*.17));return a*b*1.9+(a+b)*.14;}
// Beams fanning out of the sun.
float rays(vec2 v){float a=atan(v.x,max(v.y,1.));
 float r=.5+.5*sin(a*11.+T*.21+1.3*sin(a*5.-T*.13));r*=.55+.45*sin(a*23.-T*.33+sin(a*9.+T*.2));
 return max(r,0.)*.75+(.5+.5*sin(a*6.3-T*.11+2.))*.35;}
// Specks hanging in the water, each with its own slow twinkle.
float specks(vec2 p){float a=0.;for(int i=0;i<18;i++){float n=float(i);
 vec2 c=vec2(mod(h1(n+30.)*R.x+T*(3.+5.*h1(n+40.))*(h1(n+41.)-.5)*2.,R.x),mod(h1(n+50.)*R.y-T*(2.+5.*h1(n+60.)),R.y));
 vec2 q=(p-c)/(1.7*(.6+h1(n+70.)));a+=exp(-dot(q,q))*(.35+.65*pow(.5+.5*sin(T*(.5+h1(n))+n*3.),2.));}return a;}
void main(){
 vec2 P=vec2(gl_FragCoord.x,K*R.y-gl_FragCoord.y)/K,s=vec2(R.x*X,-70.),v=P-s;float y=P.y/R.y;
 vec3 c=mix(W0,W1,sm(0.,.3,y));c=mix(c,W2,sm(.22,.62,y));c=mix(c,W3,sm(.55,1.,y));
 float d=length(v/vec2(1.,1.15));
 c+=Q*exp(-d/95.)*.75;
 c+=Q*vec3(.77,.94,1.)*rays(v)*exp(-d/330.)*.52;
 // The underside of the surface, squeezed toward the top of the screen.
 c+=mix(Q,vec3(1.),.34)*caus(vec2((P.x-R.x*.5)*.011/(.35+P.y*.006),14./(P.y*.05+3.)+2.))*exp(-P.y/62.)*.8;
 c+=Q*caus(P*.0095+vec2(0.,T*.02))*.10*exp(-P.y/420.);
 // Held back a little everywhere, so the white words stay easy to read.
 c*=.8;
 c+=mix(Q,vec3(1.),.5)*specks(P)*.3;
 // A breath of grain, so the long fades show no bands.
 c+=(fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))-.5)/160.;
 gl_FragColor=vec4(c,1.);}
`;

/** Soft light does not need sharp pixels or every frame: 30 a second, at most this many pixels. */
const FRAME_MS = 1000 / 30;
const MAX_PIXELS = 450_000;

/**
 * Sunbeams behind the hero: the same moving light as the app's Water theme. It draws only while the hero is on
 * screen, holds still with reduced motion, and without WebGL the hero keeps its painted blue.
 */
export function WaterSunbeams() {
  const canvas = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const element = canvas.current;
    if (!element || typeof window.IntersectionObserver !== "function") return;
    const stillness = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let painter: ShaderCanvas | null = null;
    let frame = 0;
    let last = 0;
    let seconds = 20;
    let seen = false;

    const paint = () => {
      if (!painter) return;
      const { gl, uniform } = painter;
      const width = element.clientWidth;
      const height = element.clientHeight;
      if (!width || !height) return;
      const scale = Math.min(1, Math.sqrt(MAX_PIXELS / (width * height)));
      const w = Math.max(1, Math.round(width * scale));
      const h = Math.max(1, Math.round(height * scale));
      if (element.width !== w || element.height !== h) {
        element.width = w;
        element.height = h;
      }
      const unit = Math.min(1.9, Math.max(1, width / 390));
      gl.uniform2f(uniform("R"), width / unit, height / unit);
      gl.uniform1f(uniform("K"), scale * unit);
      gl.uniform1f(uniform("T"), seconds);
      gl.uniform1f(uniform("X"), 0.24);
      for (const [name, [r, g, b]] of Object.entries(DAY)) gl.uniform3f(uniform(name), r, g, b);
      painter.draw();
    };
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < FRAME_MS - 3) return;
      seconds += Math.min(0.1, (now - last) / 1000);
      last = now;
      paint();
    };
    const settle = () => {
      cancelAnimationFrame(frame);
      if (!seen || document.hidden) return;
      painter ??= createShaderCanvas(element, SUNBEAMS_FRAGMENT, { alpha: false, powerPreference: "low-power" });
      if (!painter) {
        element.hidden = true;
        return;
      }
      paint();
      if (stillness?.matches) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const lost = (event: Event) => {
      event.preventDefault();
      painter = null;
      cancelAnimationFrame(frame);
    };
    const observer = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      settle();
    });
    observer.observe(element);
    element.addEventListener("webglcontextlost", lost);
    element.addEventListener("webglcontextrestored", settle);
    document.addEventListener("visibilitychange", settle);
    window.addEventListener("resize", settle);
    stillness?.addEventListener?.("change", settle);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      element.removeEventListener("webglcontextlost", lost);
      element.removeEventListener("webglcontextrestored", settle);
      document.removeEventListener("visibilitychange", settle);
      window.removeEventListener("resize", settle);
      stillness?.removeEventListener?.("change", settle);
    };
  }, []);

  return <canvas ref={canvas} className="wcs-sunbeams" />;
}
