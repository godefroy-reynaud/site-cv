// Étoiles : simple point bleuté.
varying float vA;
void main() {
  gl_FragColor = vec4(vec3(0.6, 0.85, 1.0) * vA, 1.0);
}
