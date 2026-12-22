// Flammes : cône qui s'allonge et vibre avec la puissance des réacteurs.
uniform float uFeu, uR, uTime;
varying float vL, vN;
void main() {
  float l = -position.z;
  vL = l;
  float r = uR * (1.0 + 0.25 * sin(l * 3.14159)) * (1.0 - pow(l, 1.6) * 0.85);
  r *= 1.0 + 0.05 * sin(uTime * 41.0 + l * 30.0);
  vec3 p =
      vec3(normalize(position.xy) * r, -l * (1.2 + uFeu * 5.8) * (1.0 + 0.05 * sin(uTime * 53.0)));
  vec4 m = modelViewMatrix * vec4(p, 1.0);
  vN = abs(dot(normalize(normalMatrix * vec3(position.xy, 0.12)), normalize(-m.xyz)));
  gl_Position = projectionMatrix * m;
}
