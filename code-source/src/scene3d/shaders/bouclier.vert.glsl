// Bouclier : les cellules hexagonales se déploient à partir de chaque cadenas.
attribute vec3 aCentre;
attribute float aBord;
uniform vec4 uOndes[4];
varying float vB, vF, vD, vR, vS;
void main() {
  float dehors = -1.0, front = 0.0;
  for (int i = 0; i < 4; i++) {
    float a = acos(clamp(dot(aCentre, uOndes[i].xyz), -1.0, 1.0));
    float e = uOndes[i].w - a;
    dehors = max(dehors, e);
    front = max(front, exp(-abs(e) * 7.0) * smoothstep(0.0, 0.25, uOndes[i].w) *
                           (1.0 - smoothstep(1.1, 1.75, uOndes[i].w)));
  }
  vD = smoothstep(0.0, 0.25, dehors);
  vF = front;
  vB = aBord;
  vR = fract(sin(dot(aCentre, vec3(12.9, 78.2, 37.7))) * 43758.5);
  vec3 p = mix(aCentre, position, 0.25 + 0.75 * vD) * (1.0 + (1.0 - vD) * 0.25);
  vec4 m = modelViewMatrix * vec4(p, 1.0);
  vec3 n = normalize(normalMatrix * aCentre);
  vS = 1.0 - abs(dot(n, normalize(-m.xyz)));
  gl_Position = projectionMatrix * m;
}
