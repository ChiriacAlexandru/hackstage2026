attribute vec4 aSeed;
uniform float uTime;
uniform float uSize;
uniform float uConverge;
uniform vec3 uTarget;
varying float vA;
void main() {
  vec3 p = position;
  p.x += sin(uTime * 0.15 + aSeed.x * 30.0) * 0.6;
  p.y += cos(uTime * 0.12 + aSeed.y * 30.0) * 0.6;
  // gentle spiral pull toward the target when converging
  vec3 rel = p - uTarget;
  float ang = uConverge * 2.5 * (0.5 + aSeed.z);
  float cs = cos(ang), sn = sin(ang);
  rel.xy = mat2(cs, -sn, sn, cs) * rel.xy;
  p = uTarget + rel * (1.0 - uConverge * 0.94);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp(uSize * (0.4 + aSeed.w) / -mv.z, 1.0, 14.0);
  vA = (0.25 + 0.75 * aSeed.w) * (0.6 + 0.4 * sin(uTime * 1.5 + aSeed.x * 40.0)) * smoothstep(0.5, 3.0, -mv.z);
}
