// Bouclier : contour des cellules, scintillement et front de l'onde.
uniform float uTime, uAlpha;
uniform vec3 uCoul, uGlace;
varying float vB, vF, vD, vR, vS;
void main() {
  float w = fwidth(vB), b = clamp(vB, 0.0, 1.0), s = clamp(vS, 0.0, 1.0);
  float ligne = 1.0 - smoothstep(w * 0.8, w * 2.0, b);
  float halo = pow(1.0 - b, 5.0) * 0.12;
  float clin = pow(0.5 + 0.5 * sin(uTime * (0.5 + vR) + vR * 50.0), 14.0) * 0.16;
  float r = 0.14 + s * s * 0.8;
  float a = (ligne * 0.5 + halo * 0.6 + clin * 0.7) * r * vD + vF * (ligne * 0.5 + 0.05) * vD;
  gl_FragColor = vec4(mix(uCoul, uGlace, vF * 0.6) * a * uAlpha, 1.0);
}
