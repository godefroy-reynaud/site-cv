// Traînée : les particules s'écartent de la courbe en vieillissant.
attribute vec3 aTan;
attribute vec4 aInf;
uniform float uTete, uTime, uPixel;
uniform vec2 uEcran;
varying float vA, vAge, vS;
void main() {
  float age = uTete - aInf.x;
  vAge = age;
  vS = aInf.w;
  vec3 n = normalize(cross(aTan, vec3(0.0, 0.0, 1.0))), b = cross(aTan, n);
  float l = 0.12 + 0.75 * smoothstep(0.0, 0.5, age);
  vec3 p =
      position + (n * aInf.y + b * aInf.z) * l * (1.0 + 0.2 * sin(uTime * 0.6 + aInf.w * 40.0));
  p += aTan * sin(uTime * 0.3 + aInf.w * 60.0) * 0.5;
  vec4 m = modelViewMatrix * vec4(p, 1.0);
  vA = step(0.0, age) * (0.35 + 0.65 * aInf.w) * (0.7 + 0.3 * sin(uTime * 2.0 + aInf.w * 80.0));
  gl_PointSize =
      clamp((0.07 + 0.12 * pow(aInf.w, 4.0)) * uEcran.y * 1.45 / -m.z, 1.2 * uPixel, 26.0 * uPixel);
  gl_Position = projectionMatrix * m;
}
