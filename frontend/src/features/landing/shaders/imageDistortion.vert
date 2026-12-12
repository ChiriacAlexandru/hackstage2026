uniform float uVel;
uniform float uTime;
uniform float uSeed;
varying vec2 vUv;
varying float vDepth;
void main() {
  vUv = uv;
  vec3 p = position;
  // soft bend while the camera is moving + slow idle breathing
  p.z += sin(uv.x * 3.14159) * uVel * 0.28 + sin(uTime * 0.6 + uSeed * 6.2831 + uv.y * 2.0) * 0.03;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}
