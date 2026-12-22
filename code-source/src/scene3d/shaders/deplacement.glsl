// Déplacement des neurones, calculé un par un dans aimant.js.
// Fonction ajoutée en tête des shaders du réseau (objets/reseau.js et matieres/lignes.js).
uniform sampler2D uDeplacements;  // un pixel par neurone : son écart à sa place

// Un point posé sur une connexion suit les deux neurones qu'elle relie.
// lien : numéros des deux neurones ; part : place du point entre eux, de 0 à 1.
vec3 lireDeplacement(vec2 lien, float part) {
  vec3 debut = texelFetch(uDeplacements, ivec2(int(lien.x), 0), 0).xyz;
  vec3 fin = texelFetch(uDeplacements, ivec2(int(lien.y), 0), 0).xyz;
  return mix(debut, fin, part);
}

