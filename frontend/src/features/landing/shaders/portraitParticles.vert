attribute vec3 aColor;
attribute vec3 aRand;
attribute float aLum;
uniform float uT;        // scatter amount 0..1 (0 = portrait, exact)
uniform float uDepth;    // relief amount
uniform float uTime;
uniform float uSize;
uniform vec2 uPointer;
varying vec3 vColor;
varying float vGlow;
void main() {
  vec3 p = position;
  float a = aRand.x * 6.2831;
  vec3 dir = normalize(vec3(cos(a), sin(aRand.y * 6.2831), (aRand.z - 0.5) * 2.0));
  p += dir * uT * (0.1 + aRand.z * 0.5);
  p.z += (aLum - 0.5) * uDepth * 0.55;
  p.xy += uPointer * (aLum - 0.5) * 0.18 * uDepth;
  p.xy += vec2(sin(uTime * 0.9 + aRand.x * 20.0), cos(uTime * 0.7 + aRand.y * 20.0)) * 0.008 * (1.0 + uT * 8.0);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize / -mv.z;
  vColor = aColor;
  vGlow = uT;
}
