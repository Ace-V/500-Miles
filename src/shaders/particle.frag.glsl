// Particle fragment shader — soft circular sprite with glow
varying vec3 vColor;
varying float vAlpha;

void main() {
  // Distance from center of point sprite
  vec2 center = gl_PointCoord - vec2(0.5);
  float dist = length(center);

  // Discard outside radius for circular shape
  if (dist > 0.5) discard;

  // Soft glow falloff
  float alpha = 1.0 - smoothstep(0.1, 0.5, dist);
  alpha *= vAlpha;

  // Subtle core brightness
  float core = 1.0 - smoothstep(0.0, 0.15, dist);
  vec3 color = mix(vColor, vec3(1.0), core * 0.3);

  gl_FragColor = vec4(color, alpha);
}
