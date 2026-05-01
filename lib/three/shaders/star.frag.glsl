varying vec3 vColor;
varying float vMagnitude;

void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float dist = length(uv);
  if (dist > 0.5) discard;
  float alpha = 1.0 - smoothstep(0.1, 0.5, dist);
  if (vMagnitude < 2.0) {
    float spike = max(0.0, 1.0 - abs(uv.x) * 20.0) * max(0.0, 1.0 - abs(uv.y) * 20.0);
    alpha = max(alpha, spike * 0.4);
  }
  gl_FragColor = vec4(vColor * (1.0 + max(0.0, 1.0 - vMagnitude) * 0.5), alpha);
}
