attribute float magnitude;
attribute float colorIndex;
uniform float time;
uniform float pixelRatio;

varying vec3 vColor;
varying float vMagnitude;

vec3 bvToRgb(float bv) {
  float t = clamp(bv, -0.4, 2.0);
  vec3 color;
  color.r = 0.92 + 0.08 * t;
  color.g = 0.89 - 0.18 * abs(t - 0.3);
  color.b = 1.0 - clamp(t * 0.8, 0.0, 0.6);
  return clamp(color, 0.0, 1.0);
}

void main() {
  vColor = bvToRgb(colorIndex);
  vMagnitude = magnitude;
  float size = clamp((6.5 - magnitude) * 2.0, 0.5, 12.0) * pixelRatio;
  if (magnitude < 2.5) {
    size += sin(time * 3.0 + position.x * 100.0) * 0.3;
  }
  gl_PointSize = size;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
