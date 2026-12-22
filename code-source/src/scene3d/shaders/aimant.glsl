// Aimant : rapproche de la souris les points qui passent près d'elle.
// Fonction ajoutée en tête des shaders du réseau (objets/reseau.js et matieres/lignes.js).
uniform vec3 uAimant;  // x, y : souris à l'écran (de -1 à 1) ; z : force de l'attraction

const float RAYON_AIMANT = 0.62;  // portée, en demi-hauteurs d'écran
const float ATTRACTION = 0.75;    // part du chemin parcourue tout près de la souris (< 1)

// vue : position du point dans le repère de la caméra.
vec4 aimanter(vec4 vue) {
  if (uAimant.z == 0.0)
    return vue;
  vec4 ecran = projectionMatrix * vue;
  float aspect = projectionMatrix[1][1] / projectionMatrix[0][0];
  vec2 ecart = (uAimant.xy - ecran.xy / ecran.w) * vec2(aspect, 1.0);
  float proximite = smoothstep(0.0, 1.0, 1.0 - length(ecart) / RAYON_AIMANT);
  // on convertit l'écart mesuré à l'écran en distance dans la scène
  vue.xy += ecart * proximite * ATTRACTION * uAimant.z * -vue.z / projectionMatrix[1][1];
  return vue;
}

