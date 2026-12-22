// Coque de l'avion : hologramme sombre, bords lumineux, trame et impulsions.
uniform vec3 uFond, uCyan, uGlace, uOrange;
uniform float uTime, uForme, uTrame, uLueur, uFeu, uPlat, uImpulsion;
varying vec3 vN, vV, vP;
varying vec2 vG;
varying float vH;
float h(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float trait(float x, float l) {
  float d = abs(fract(x - 0.5) - 0.5) / max(fwidth(x), 1e-5);
  return 1.0 - smoothstep(l - 0.5, l + 0.7, d);
}
void main() {
  // apparition par petites cellules, avec un front lumineux
  float s = (7.4 - vP.z) / 15.0;
  float cel = h(floor(vG * 2.0) + floor(vP.z * 2.0));
  float a = uForme * 1.35 - s - cel * 0.3;
  if (a < 0.0)
    discard;
  float front = exp(-a * 34.0) * step(uForme, 0.999);

  vec3 V = normalize(vV), N = normalize(vN);
  float nv = min(abs(dot(N, V)), 1.0);
  if (dot(N, V) < 0.0)
    N = -N;
  float bordure = pow(1.0 - nv, 3.4);
  float jour = max(dot(N, normalize(vec3(-0.45, 0.8, 0.35))), 0.0);
  float reflet = pow(max(dot(reflect(-V, N), normalize(vec3(-0.3, 0.75, 0.5))), 0.0), 26.0);

  vec3 c = uFond + uCyan * (0.004 + 0.05 * jour * jour) * uLueur;
  c += uCyan * bordure * 0.72 * uLueur + uGlace * reflet * 0.22 * uLueur;

  // trame fine + impulsions qui circulent comme dans un réseau de neurones
  float la = trait(vG.y, 0.35), lb = trait(vG.x, 0.35);
  float ligne = floor(vG.y + 0.5);
  float onde = fract(vP.z * 0.09 + uTime * 0.28 + h(vec2(ligne, 3.0)));
  float imp = pow(onde, 22.0) * step(0.45, h(vec2(ligne, 9.0)));
  c += uCyan * (la * 0.22 + lb * 0.13) * uTrame;
  c += uGlace * la * imp * 1.7 * uTrame * uImpulsion;

  // balayage lumineux et lignes d'écran très légères
  float b = fract(-vP.z * 0.035 + uTime * 0.11);
  c += uCyan * exp(-abs(b - 0.5) * 110.0) * 0.28;
  c *= 0.94 + 0.06 * sin(gl_FragCoord.y * 1.6);
  // la postcombustion éclaire l'arrière
  c += uOrange * uFeu * smoothstep(-3.5, -6.9, vP.z) * (0.06 + bordure * 0.5);
  c += uGlace * front * 0.8;
  c = mix(c, uFond + uOrange * uFeu * 1.6 * step(vP.z, -4.0) + uCyan * la * 0.1, uPlat);
  if (vH < 0.0)
    c *= 2.6;  // renfort du reflet sur la piste
  gl_FragColor = vec4(c, 1.0);
}
