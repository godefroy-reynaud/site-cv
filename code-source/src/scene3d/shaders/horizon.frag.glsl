// Horizon : crête lumineuse sur un relief sombre.
uniform float uAlpha, uForce;
uniform vec3 uCoul;
varying vec2 vB;
void main() {
  float w = fwidth(vB.x);
  float l = 1.0 - smoothstep(w, w * 2.2, vB.x);
  vec3 c = mix(vec3(0.004, 0.021, 0.042), vec3(0.0018, 0.008, 0.02),
               clamp((vB.y - vB.x) / 60.0, 0.0, 1.0)) +
           uCoul * l * 0.3 * uForce;
  gl_FragColor = vec4(c, uAlpha);
}
