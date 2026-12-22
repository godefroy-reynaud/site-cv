// Piste : marquages, quadrillage, flux de données et lumière de l'avion.
// DEMI_PISTE (demi-largeur en mètres) est fourni par objets/piste.js.
uniform float uAllume, uAlpha, uFeu, uTime;
uniform vec3 uCoul, uGlace, uOrange, uAvion;
varying vec3 vW;
varying float vD;
float bande(float x, float c, float l) {
  float w = fwidth(x) * 0.75;
  return 1.0 - smoothstep(l - w, l + w, abs(x - c));
}
float quad(float x, float p) {
  float k = x / p, w = fwidth(k);
  return (1.0 - smoothstep(0.0, w * 1.4, abs(fract(k - 0.5) - 0.5))) *
         clamp(1.0 - w * 3.0, 0.0, 1.0);
}
void main() {
  float ax = abs(vW.x);
  float dz = abs(vW.z - uAvion.z), loin = exp(-vD * 0.0032);
  float on = smoothstep(0.0, 30.0, uAllume * 900.0 - abs(vW.z));
  float front =
      exp(-abs(uAllume * 900.0 - abs(vW.z)) * 0.06) * step(0.001, uAllume) * step(uAllume, 0.99);
  float piste = bande(ax, 0.0, DEMI_PISTE);
  vec3 c = mix(vec3(0.0012, 0.0045, 0.012), vec3(0.0022, 0.006, 0.013), piste);
  // quadrillage numérique hors piste
  float q = max(quad(vW.x, 6.0), quad(vW.z, 6.0));
  c += uCoul * q * 0.16 * (1.0 - piste) * exp(-vD * 0.011) * on;
  // marquages
  float bord = bande(ax, DEMI_PISTE - 0.6, 0.16);
  float tirets = bande(ax, 0.0, 0.2) * step(fract((vW.z + 6.0) / 24.0), 0.58);
  float seuil = step(-34.0, vW.z) * step(vW.z, -20.0) * step(1.6, ax) * step(ax, 11.8) *
                step(fract((ax - 1.6) / 1.7), 0.56);
  float cible = step(70.0, vW.z) * step(vW.z, 88.0) * bande(ax, 5.0, 1.0);
  c += mix(uCoul, uGlace, 0.5) * (bord * 0.8 + tirets * 0.75 + seuil * 0.55 + cible * 0.5) * on *
       loin;
  // données qui filent sous l'avion
  float col = floor(vW.x * 1.2), g = fract(sin(col * 91.7) * 4375.5);
  float flux = pow(fract(vW.z * 0.012 - uTime * (0.25 + g * 0.4) + g * 9.0), 30.0) *
               bande(fract(vW.x * 1.2), 0.5, 0.06) * step(0.55, g);
  c += uGlace * flux * piste * 0.7 * on * loin;
  c += uGlace * front * (0.05 + bord + q * 0.3) * 1.2;
  // lumière portée par l'avion et par ses réacteurs
  vec2 d = vec2(vW.x, vW.z - uAvion.z);
  float haut = max(uAvion.y, 1.0);
  c += uCoul * 0.05 * exp(-dot(d, d) / (30.0 + haut * haut * 6.0)) * 4.0 / haut;
  vec2 f = vec2(vW.x, (vW.z - uAvion.z + 11.0) * 0.42);
  c += uOrange * uFeu * exp(-dot(f, f) / (7.0 + haut * 3.0)) * 1.1 / haut;
  float brume = exp(-vD * 0.0018);
  c = mix(vec3(0.004, 0.021, 0.042), c, brume);
  float fres = mix(0.62, 0.86, piste < 0.5 ? 1.0 : 0.0);
  gl_FragColor = vec4(c, uAlpha * mix(1.0, fres, exp(-vD * 0.02)));
}
