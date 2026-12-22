// Feux de piste : s'allument de proche en proche.
attribute float aC;
uniform float uAllume, uPixel;
uniform vec2 uEcran;
varying float vA, vC;
void main() {
  vC = aC;
  vec4 m = modelViewMatrix * vec4(position, 1.0);
  vA = smoothstep(0.0, 20.0, uAllume * 900.0 - abs(position.z)) * exp(m.z * 0.0025);
  gl_PointSize = clamp(2.6 * uEcran.y / -m.z, 2.5 * uPixel, 70.0 * uPixel);
  gl_Position = projectionMatrix * m;
}
