varying vec2 vUv;
uniform float time;

// Hash function for noise
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

// Value noise
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

// fBm
float fbm(vec2 p) {
  float f = 0.0;
  float w = 0.5;
  for (int i = 0; i < 5; i++) {
    f += w * noise(p);
    p *= 2.0;
    w *= 0.5;
  }
  return f;
}

void main() {
  // Sky gradient: deep navy at horizon to black at zenith
  vec3 deepNavy = vec3(0.02, 0.04, 0.10);
  vec3 black = vec3(0.0, 0.0, 0.02);

  // UV from spherical mapping — vUv.y = 0 at bottom, 1 at top
  float elevation = vUv.y;

  // Atmosphere gradient
  float horizonGlow = smoothstep(0.0, 0.3, elevation);
  vec3 skyColor = mix(deepNavy, black, horizonGlow);

  // Subtle atmospheric scattering band near horizon
  float scatterBand = exp(-pow((elevation - 0.05) * 10.0, 2.0));
  skyColor += vec3(0.02, 0.03, 0.06) * scatterBand;

  gl_FragColor = vec4(skyColor, 1.0);
}
