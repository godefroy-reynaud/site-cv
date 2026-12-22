// Image finale : aberration légère, vignette, conversion des couleurs et grain.
uniform sampler2D tDiffuse;
uniform float uTime;
varying vec2 vUv;
void main() {
  vec2 d = vUv - 0.5;
  float r = dot(d, d);
  vec3 c = vec3(texture2D(tDiffuse, vUv - d * r * 0.006).r, texture2D(tDiffuse, vUv).g,
                texture2D(tDiffuse, vUv + d * r * 0.006).b);
  c *= 1.0 - r * 0.75;
  c = c / (1.0 + max(max(c.r, c.g), c.b) * 0.18) *
      1.12;  // garde des couleurs vives dans les lumières fortes
  c = mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  c += (fract(sin(dot(gl_FragCoord.xy + fract(uTime) * 61.0, vec2(12.9898, 78.233))) * 43758.5453) -
        0.5) *
       0.018;
  gl_FragColor = vec4(c, 1.0);
}
