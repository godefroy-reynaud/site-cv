// Flammes : dégradé orange et disques de Mach.
uniform float uFeu, uForce, uTime;
uniform vec3 uOrange;
varying float vL, vN;
void main() {
  float l = clamp(vL, 0.0, 1.0);
  float disques = pow(clamp(0.5 + 0.5 * cos(l * 42.0), 0.0, 1.0), 5.0) * (1.0 - l) * uFeu;
  float a = pow(1.0 - l, 1.7) * pow(clamp(vN, 0.0, 1.0), 1.4) * (0.65 + disques * 1.5);
  vec3 c = mix(uOrange, vec3(1.0, 0.72, 0.38),
               clamp(pow(1.0 - l, 3.0) * 0.7 * uForce * 0.5 + disques * 0.5, 0.0, 1.0));
  gl_FragColor = vec4(c * a * uFeu * uForce * 1.35, 1.0);
}
