// Feux de piste : point brillant et halo.
uniform float uAlpha;
uniform vec3 uGlace, uOrange;
varying float vA, vC;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = pow(max(1.0 - d, 0.0), 3.0) * 0.7 + (1.0 - smoothstep(0.08, 0.2, d)) * 1.6;
  gl_FragColor = vec4(mix(uGlace, vec3(0.2, 1.0, 0.75), vC) * a * vA * uAlpha, 1.0);
}
