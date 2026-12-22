// Ligne épaisse : bord adouci et impulsion lumineuse qui la parcourt.
// Le repère EFFET est remplacé par le code propre à chaque usage (matieres/lignes.js).
uniform float uTime, uAlpha, uEpais, uForme, uPixel, uTete, uImpulsion;
uniform vec3 uCoul, uGlace, uOrange;
varying float vT, vG, vF, vC, vZ, vM;
void main() {
  float w = uEpais * uPixel * 0.5;
  float bord = 1.0 - smoothstep(w - 0.5, w + 1.0, abs(vC));
  float al = uAlpha * vF * bord;
  vec3 c = uCoul;
  float o = fract(vT - uTime * (0.16 + vG * 0.12) + vG * 7.0);
  float imp = smoothstep(0.9, 1.0, o) * uImpulsion;
  // {{EFFET}}
  c = mix(c, uGlace, imp) * (1.0 + imp * 3.0);
  gl_FragColor = vec4(c * al, al);
}
