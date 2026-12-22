// Horizon : transmet la hauteur sous la crête.
attribute vec2 aB;
varying vec2 vB;
void main() {
  vB = aB;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
