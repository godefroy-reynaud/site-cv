// Étoiles : taille et scintillement propres à chacune.
attribute float aS;
uniform float uPixel, uTime;
varying float vA;
void main() {
  vA = pow(aS, 5.0) * 0.8 + 0.08;
  vA *= 0.75 + 0.25 * sin(uTime * (1.0 + aS) + aS * 90.0);
  gl_PointSize = (1.0 + pow(aS, 8.0) * 1.8) * uPixel;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
