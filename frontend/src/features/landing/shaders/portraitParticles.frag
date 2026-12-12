uniform float uOpacity;
varying vec3 vColor;
varying float vGlow;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float a = smoothstep(0.5, 0.3, d);
  vec3 c = mix(vColor, vec3(1.0, 0.45, 0.72), vGlow * 0.4);
  gl_FragColor = vec4(c, a * uOpacity);
  #include <colorspace_fragment>
}
