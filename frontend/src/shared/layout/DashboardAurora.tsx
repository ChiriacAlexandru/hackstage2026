import { useEffect, useRef } from 'react';

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision mediump float;
uniform vec2 uRes;uniform float uTime;uniform vec2 uPtr;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+7.1;a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  vec2 p=uv*vec2(uRes.x/uRes.y,1.)*1.7;
  float t=uTime*.045;
  vec2 q=vec2(fbm(p+t),fbm(p+vec2(5.2,1.3)-t));
  float f=fbm(p+2.2*q+uPtr*.35);
  vec3 deep=vec3(.063,.031,.071), plum=vec3(.2,.075,.18), berry=vec3(.43,.075,.27), pink=vec3(1.,.259,.561);
  vec3 c=mix(deep,plum,smoothstep(.15,.75,f));
  c=mix(c,berry,smoothstep(.45,.92,f)*.85*(1.-uv.y*.45));
  float glint=pow(smoothstep(.55,1.,q.x*q.y*2.4),2.);
  c+=pink*glint*.2*(1.-uv.y*.35);
  float d=distance(uv,vec2(.5,.45));
  c*=1.-smoothstep(.35,.95,d)*.5;
  c+=(h(gl_FragCoord.xy+uTime)-.5)*.012;
  gl_FragColor=vec4(c,1.);
}`;

/** Slow-flowing plum/berry/pink aurora behind the dashboard: low-res WebGL, paused when hidden, static for reduced motion. */
export function DashboardAurora() {
  const ref = useRef<HTMLCanvasElement>(null);
  const orb = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const mv = (e: PointerEvent) => { if (orb.current) orb.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`; if (orb.current) orb.current.style.opacity = '1'; };
    window.addEventListener('pointermove', mv, { passive: true });
    return () => window.removeEventListener('pointermove', mv);
  }, []);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) { cv.style.display = 'none'; return; }
    const mk = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, mk(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { if (import.meta.env.DEV) console.warn('Aurora shader:', gl.getProgramInfoLog(prog)); cv.style.display = 'none'; return; }
    gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, 'uRes'), uTime = gl.getUniformLocation(prog, 'uTime'), uPtr = gl.getUniformLocation(prog, 'uPtr');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const SCALE = 0.4; // render at 40% resolution: it is a soft background
    const resize = () => { cv.width = Math.max(2, Math.round(window.innerWidth * SCALE)); cv.height = Math.max(2, Math.round(window.innerHeight * SCALE)); gl.viewport(0, 0, cv.width, cv.height); };
    resize();
    const ptr = { x: 0, y: 0, sx: 0, sy: 0 };
    const onMove = (e: PointerEvent) => { ptr.x = e.clientX / window.innerWidth - 0.5; ptr.y = 0.5 - e.clientY / window.innerHeight; };
    let raf = 0, last = 0, t = 12;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (document.hidden || now - last < 33) return; // ~30 fps is plenty
      const dt = Math.min(0.1, (now - last) / 1000); last = now; t += dt;
      ptr.sx += (ptr.x - ptr.sx) * 0.05; ptr.sy += (ptr.y - ptr.sy) * 0.05;
      gl.uniform2f(uRes, cv.width, cv.height); gl.uniform1f(uTime, t); gl.uniform2f(uPtr, ptr.sx, ptr.sy);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    if (reduced) { gl.uniform2f(uRes, cv.width, cv.height); gl.uniform1f(uTime, t); gl.uniform2f(uPtr, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    else { raf = requestAnimationFrame(frame); window.addEventListener('pointermove', onMove, { passive: true }); }
    const onResize = () => { resize(); if (reduced) gl.drawArrays(gl.TRIANGLES, 0, 3); };
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf); window.removeEventListener('pointermove', onMove); window.removeEventListener('resize', onResize);
      gl.deleteBuffer(buf); gl.deleteProgram(prog);
    };
  }, []);
  return (
    <>
      <canvas ref={ref} className="dash-aurora" aria-hidden="true" />
      <div ref={orb} className="dash-orb" aria-hidden="true" />
    </>
  );
}
