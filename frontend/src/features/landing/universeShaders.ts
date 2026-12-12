// All point colors are in display space, including our untagged HTML portrait texture.
export const skyVertex = /* glsl */ `
  uniform float uTime, uDpr, uScroll;
  varying vec4 vColor;
  varying float vGlint;

  void main() {
    float seed = position.z;
    float phase = seed * 1137.;
    float pulse = sin(uTime * (.33 + seed * .38) + phase);
    float life = fract(seed * 83.3);
    float kind = fract(seed * 361.7);
    float z = 2. + life * 36.;
    vec3 world = vec3(position.xy * vec2(1.0 / projectionMatrix[0][0],
        1.0 / projectionMatrix[1][1]) * z, 6. - z);
    world.xy += vec2(pulse, cos(uTime * .27 + phase)) * .021;
    vec4 eye = modelViewMatrix * vec4(world, 1.);
    gl_Position = projectionMatrix * eye;
    float d = -eye.z;
    vec2 ndc = gl_Position.xy / max(.01, d);
    float depth = smoothstep(.5, 2., d) * (1. - smoothstep(13., 35., d));
    float periphery = smoothstep(.2, .85, length(ndc));
    float space = .17 + .83 * periphery;
    float fade = 1. - smoothstep(.91, .978, uScroll);
    vGlint = step(.9986, kind);
    float bright = pow(kind, 6.);
    float alpha = (.12 + .72 * bright) * (.8 + .2 * pulse);
    float size = (.95 + bright * 1.6) * clamp(11. / max(1., d), .8, 2.2);
    size = mix(size, 17. + 10. * life + pulse * 4., vGlint);
    gl_PointSize = size * uDpr;
    vColor = vec4(mix(vec3(.99,.44,.67), vec3(1.,.937,.89), seed),
      depth * space * fade * (alpha + vGlint * .28));
  }
`;

export const skyFragment = /* glsl */ `
  varying vec4 vColor;
  varying float vGlint;
  void main() {
    vec2 q = abs(gl_PointCoord * 2. - 1.);
    float d = dot(q,q);
    float opacity = 1. - smoothstep(.02, 1., d);
    if (vGlint > .5) {
      float rays = exp(-24. * min(q.x,q.y)) * (1. - smoothstep(.0,1.,d));
      opacity = rays + exp(-12. * d) * .44 + exp(-140. * d);
    }
    gl_FragColor = vec4(vColor.rgb, opacity * vColor.a);
  }
`;

// This pass lives in screen coordinates so the sample grid tracks the photograph
// across responsive layouts without an extra camera or a postprocessing buffer.
export const particlesVertex = /* glsl */ `
  uniform sampler2D uPortrait;
  uniform vec4 uFrame;
  uniform vec2 uCrop, uSize;
  uniform float uScroll, uDpr, uColumns, uTime;
  varying vec4 vColor;
  void main() {
    vec2 uv = position.xy;
    float noise = position.z;
    float angle = 6.2831853 * noise;
    vec2 ray = vec2(cos(angle), sin(angle));
    vec2 origin = uv - .5;
    vec2 point;
    float size;
    if (uScroll < .70) {
      float t = smoothstep(.598, .625, uScroll) * (1. - smoothstep(.625, .657, uScroll));
      vec3 color = texture2D(uPortrait, origin * uCrop + .5).rgb;
      float edge = smoothstep(.12, .5, length(origin));
      float lift = edge * pow(noise, 3.) * t;
      float phase = uTime * .8 + uv.y * 10.;
      vec2 spread = normalize(origin + .0001) * .40
        + vec2(cos(phase), sin(phase)) * .25;
      point = uFrame.xy + (origin + lift * spread * mix(.65, 1., step(75.,uColumns)) + ray * .006 * t) * uFrame.zw;
      size = uFrame.z / uColumns * (1.1 + .30 * noise) * (1. - .67 * lift);
      vec3 pink = vec3(1., .49, .69);
      color = mix(color * 1.17, pink, clamp(lift * 2.5, .0, .9));
      vColor = vec4(color, t * (.26 + .56 * edge + .16 * noise));
    } else {
      float t = smoothstep(.745, .815, uScroll);
      float side = sign(origin.x);
      float arc = sin(t * 3.14159265);
      vec2 start = vec2(side * .31 + origin.x * .34, origin.y * .67);
      vec2 end = origin * vec2(.38 * uSize.y / uSize.x, .68);
      vec2 drift = vec2(ray.x * .1, sin(uv.x * 9. + t * 5.) * .16 + ray.y * .06);
      point = (.5 + mix(start, end, t) + drift * arc) * uSize;
      size = 1. + 2. * noise;
      vColor = vec4(1., .43 + .48 * noise, .72 + .21 * noise, arc * .5 * noise);
    }
    gl_Position = vec4(point / uSize * 2. - 1., 0., 1.);
    gl_PointSize = clamp(size * uDpr, 1., 18.);
  }
`;

export const particlesFragment = /* glsl */ `
  varying vec4 vColor;
  void main() {
    vec2 q = gl_PointCoord * 2. - 1.;
    gl_FragColor = vec4(vColor.rgb, vColor.a * (1. - smoothstep(.52, 1., dot(q,q))));
  }
`;
