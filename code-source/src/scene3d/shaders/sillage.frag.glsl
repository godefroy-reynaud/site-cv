// Traînée : orange près des réacteurs, puis bleu.
uniform vec3 uCoul, uGlace, uOrange;
varying float vA, vAge, vS;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  if (d > 1.0)
    discard;
  vec3 c = mix(uOrange, mix(uCoul, uGlace, vS * 0.5), smoothstep(0.0, 0.16, vAge));
  gl_FragColor = vec4(c * pow(1.0 - d, 1.6) * vA * (1.0 + exp(-vAge * 20.0) * 1.5), 1.0);
}
