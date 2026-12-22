// Coque de l'avion : prépare la normale, la direction du regard et la trame.
attribute vec2 aGrille;
varying vec3 vN, vV, vP;
varying vec2 vG;
varying float vH;
void main() {
  vH = (modelMatrix * vec4(position, 1.0)).y;
  vG = aGrille;
  vP = position;
  vec4 m = modelViewMatrix * vec4(position, 1.0);
  vN = normalMatrix * normal;
  vV = -m.xyz;
  gl_Position = projectionMatrix * m;
}
