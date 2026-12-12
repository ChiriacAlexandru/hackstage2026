uniform float uDraw;
uniform float uTime;
uniform float uOpacity;
uniform float uOffset;
uniform vec3 uColor;
varying float vT;
void main() {
  if (vT > uDraw) discard;
  float head = smoothstep(0.22, 0.0, abs(fract(uTime * 0.45 + uOffset) - vT));
  float a = uOpacity * (0.28 + head * 0.9) * smoothstep(0.0, 0.08, vT);
  gl_FragColor = vec4(mix(uColor, vec3(1.0), head * 0.6), a);
  #include <colorspace_fragment>
}
