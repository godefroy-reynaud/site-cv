// Ciel : dégradé bleu nuit, avec une lueur à l'horizon au décollage.
uniform float uSol, uFeu;
varying vec3 vP;
void main() {
  float y = vP.y;
  vec3 c =
      mix(vec3(0.0022, 0.006, 0.019), vec3(0.0008, 0.0018, 0.0065), smoothstep(-0.3, 0.8, abs(y)));
  c += vec3(0.006, 0.034, 0.075) * exp(-abs(y) * 9.0) * uSol;
  c += vec3(0.02, 0.10, 0.17) * exp(-abs(y) * 60.0) * uSol;
  gl_FragColor = vec4(c, 1.0);
}
