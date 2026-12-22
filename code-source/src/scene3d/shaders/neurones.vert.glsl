// Neurones : chaque point voyage de sa place dans le réseau vers l'avion.
attribute vec3 aDeb, aInf;
attribute vec3 aLien;  // numéros des deux neurones suivis, place entre eux
uniform float uMorph, uTime, uPixel;
uniform vec2 uEcran;
varying float vI, vG, vM;
void main() {
  float m = smoothstep(aInf.y * 0.6, aInf.y * 0.6 + 0.4, uMorph);
  vec3 p = mix(aDeb + lireDeplacement(aLien.xy, aLien.z), position, m);
  p.xy += vec2(-p.y, p.x) * sin(m * 3.14159) * 0.22;
  p += (1.0 - m) * 0.35 * sin(uTime * 0.5 + aDeb.yzx * 0.7);
  vec4 q = aimanter(modelViewMatrix * vec4(p, 1.0));
  q.xyz *= 1.0 - 0.07 / max(length(q.xyz), 0.5);
  vI = aInf.x;
  vM = m;
  vG = 0.55 + 0.45 * sin(uTime * (1.0 + aInf.z * 2.0) + aInf.z * 40.0);
  float t = mix(aInf.x * 1.5, 0.17 + aInf.x * 0.06, m) * (1.0 + (1.0 - m) * vG * 0.3);
  gl_PointSize = clamp(t * uEcran.y * 1.45 / -q.z, 1.5 * uPixel, 90.0 * uPixel);
  gl_Position = projectionMatrix * q;
}
