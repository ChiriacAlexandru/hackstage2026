uniform sampler2D uMap;
uniform float uHasMap;
uniform float uOpacity;
uniform float uVel;
uniform float uHover;
uniform float uAspect;
uniform float uImg;
uniform float uFogNear;
uniform float uFogFar;
uniform vec3 uFog;
varying vec2 vUv;
varying float vDepth;
void main() {
  // object-fit: cover for any source aspect
  vec2 cuv = vUv - 0.5;
  if (uImg > uAspect) cuv.x *= uAspect / uImg; else cuv.y *= uImg / uAspect;
  cuv += 0.5;
  vec2 o = vec2(uVel * 0.0035, 0.0);
  vec3 c;
  c.r = texture2D(uMap, cuv + o).r;
  c.g = texture2D(uMap, cuv).g;
  c.b = texture2D(uMap, cuv - o).b;
  c = mix(vec3(0.06, 0.02, 0.07), c, uHasMap);
  c *= 1.0 + uHover * 0.14;
  // rounded card mask
  vec2 b = vec2(uAspect, 1.0) * 0.5;
  vec2 q = abs(vUv - 0.5) * vec2(uAspect, 1.0) - (b - 0.05);
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.05;
  float mask = 1.0 - smoothstep(-0.004, 0.004, d);
  // atmosphere: far planes dissolve into the environment, near-camera planes fade out
  float fog = smoothstep(uFogNear, uFogFar, vDepth);
  c = mix(c, uFog, fog * 0.8);
  float near = smoothstep(2.0, 6.5, vDepth);
  gl_FragColor = vec4(c, mask * uOpacity * near);
  #include <colorspace_fragment>
}
