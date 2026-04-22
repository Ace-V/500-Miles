// Particle vertex shader — billboard sprites with size attenuation
attribute float aSize;
attribute vec3 aColor;
attribute float aAlpha;

varying vec3 vColor;
varying float vAlpha;

uniform float uPixelRatio;
uniform float uTime;

void main() {
  vColor = aColor;
  vAlpha = aAlpha;

  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);

  // Gentle floating drift
  float drift = sin(uTime * 0.3 + position.x * 0.01) * 2.0 +
                cos(uTime * 0.2 + position.z * 0.01) * 2.0;
  mvPosition.y += drift;

  // Size attenuation
  gl_PointSize = aSize * uPixelRatio * (300.0 / -mvPosition.z);
  gl_PointSize = clamp(gl_PointSize, 1.0, 32.0);

  gl_Position = projectionMatrix * mvPosition;
}
