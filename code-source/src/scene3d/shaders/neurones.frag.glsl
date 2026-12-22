// Neurones : un cœur brillant, un halo et un anneau pour les plus gros.
uniform float uAlpha;
uniform vec3 uCoul, uGlace;
varying float vI, vG, vM;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  if (d > 1.0)
    discard;
  float coeur = 1.0 - smoothstep(0.1, 0.26, d), halo = pow(1.0 - d, 2.6);
  float anneau = (1.0 - smoothstep(0.0, 0.07, abs(d - 0.52))) * step(0.9, vI) * (1.0 - vM);
  float a = (coeur * (0.7 + vI * 0.7) + halo * (0.12 + vI * 0.3) + anneau * 0.4) * uAlpha *
            mix(0.6 + vG * 0.5, 0.75, vM);
  gl_FragColor = vec4(mix(uCoul, uGlace, coeur) * a, a);
}
