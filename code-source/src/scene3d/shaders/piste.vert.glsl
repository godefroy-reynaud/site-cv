// Piste : transmet la position au sol et la distance à la caméra.
varying vec3 vW;
varying float vD;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  vec4 m = viewMatrix * w;
  vD = -m.z;
  gl_Position = projectionMatrix * m;
}
