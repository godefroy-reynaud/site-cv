// Ligne épaisse : étire un petit rectangle entre deux points, face à l'écran.
// Avec MORPH, la ligne passe du réseau de neurones à la peau de l'avion.
attribute vec3 aA, aB;
attribute vec4 aT;
attribute vec2 aR;
#ifdef MORPH
attribute vec3 aA2, aB2;
attribute vec2 aLien;
#endif
uniform vec2 uEcran;
uniform float uEpais, uMorph, uTime, uPixel;
varying float vT, vG, vF, vC, vZ, vM;
// ecart : déplacement du point dans le réseau, effacé quand l'avion se forme
vec3 place(vec3 fin, vec3 deb, vec3 ecart, float r) {
  float m = smoothstep(r * 0.6, r * 0.6 + 0.4, uMorph);
  vec3 p = mix(deb + ecart, fin, m);
  float t = sin(m * 3.14159);
  p.xy += vec2(-p.y, p.x) * t * 0.22;
  return p + (1.0 - m) * 0.35 * sin(uTime * 0.5 + deb.yzx * 0.7);
}
void main() {
  vec3 a = aA, b = aB;
  vM = 1.0;
#ifdef MORPH
  a = place(aA, aA2, lireDeplacement(aLien, aT.x), aR.x);
  b = place(aB, aB2, lireDeplacement(aLien, aT.y), aR.y);
  vM = smoothstep(aR.x * 0.6, aR.x * 0.6 + 0.4, uMorph);
#endif
  vec4 pa = modelViewMatrix * vec4(a, 1.0), pb = modelViewMatrix * vec4(b, 1.0);
#ifdef MORPH
  pa = aimanter(pa);
  pb = aimanter(pb);
#endif
  vZ = -pa.z;
  if (pa.z > -0.1 && pb.z < -0.1)
    pa = mix(pa, pb, (-0.1 - pa.z) / (pb.z - pa.z));
  if (pb.z > -0.1 && pa.z < -0.1)
    pb = mix(pb, pa, (-0.1 - pb.z) / (pa.z - pb.z));
  // on rapproche la ligne de 5 cm pour qu'elle reste posée sur la coque
  pa.xyz *= 1.0 - 0.05 / max(length(pa.xyz), 0.5);
  pb.xyz *= 1.0 - 0.05 / max(length(pb.xyz), 0.5);
  vec4 ca = projectionMatrix * pa, cb = projectionMatrix * pb;
  vec2 d = (cb.xy / cb.w - ca.xy / ca.w) * uEcran;
  d = length(d) < 1e-4 ? vec2(1.0, 0.0) : normalize(d);
  vec4 c = mix(ca, cb, position.x);
  float e = (uEpais * uPixel + 1.5);
  c.xy += (vec2(-d.y, d.x) * position.y + d * (position.x * 2.0 - 1.0) * 0.4) * e / uEcran * c.w;
  vT = mix(aT.x, aT.y, position.x);
  vG = aT.z;
  vF = aT.w;
  vC = position.y * e;
  gl_Position = c;
}
