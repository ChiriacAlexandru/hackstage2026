attribute float aT;
uniform vec3 uA;
uniform vec3 uB;
uniform vec3 uC;
varying float vT;
void main() {
  float t = aT;
  vec3 p = (1.0 - t) * (1.0 - t) * uA + 2.0 * (1.0 - t) * t * uC + t * t * uB;
  vT = t;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
