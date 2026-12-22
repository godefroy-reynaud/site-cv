/**
 * @file Courbes qui passent par des points clés. Elles servent aux formes de
 * l'avion comme aux mouvements de la caméra.
 */
import { borner } from './maths.js';

/**
 * Calcule la pente de la courbe à chaque clé. Une pente nulle aux sommets
 * empêche la courbe de dépasser les valeurs demandées (interpolation monotone).
 * @param {number[][]} cles
 * @param {number} dimensions nombre de valeurs par clé
 * @returns {Float64Array[]}
 */
function calculerPentes(cles, dimensions) {
  const pentes = cles.map(() => new Float64Array(dimensions));
  for (let d = 0; d < dimensions; d++) {
    const penteEntre = (i) => (cles[i + 1][d + 1] - cles[i][d + 1]) / (cles[i + 1][0] - cles[i][0]);
    for (let i = 1; i < cles.length - 1; i++) {
      const avant = penteEntre(i - 1);
      const apres = penteEntre(i);
      if (avant * apres <= 0) continue;
      const largeurAvant = cles[i][0] - cles[i - 1][0];
      const largeurApres = cles[i + 1][0] - cles[i][0];
      pentes[i][d] =
        (3 * (largeurAvant + largeurApres)) /
        ((2 * largeurApres + largeurAvant) / avant + (largeurApres + 2 * largeurAvant) / apres);
    }
  }
  return pentes;
}

/**
 * Crée une fonction qui donne les valeurs de la courbe en tout point.
 * Attention : le tableau renvoyé est réutilisé à chaque appel, pour ne pas
 * créer d'objets à chaque image. Il faut le copier pour le conserver.
 * @param {number[][]} cles liste de [x, valeur1, valeur2...], x croissant
 * @returns {(x: number) => Float64Array}
 */
export function creerCourbe(cles) {
  const derniere = cles.length - 1;
  const dimensions = cles[0].length - 1;
  const pentes = calculerPentes(cles, dimensions);
  const resultat = new Float64Array(dimensions);

  return (x) => {
    x = borner(x, cles[0][0], cles[derniere][0]);
    let i = 0;
    while (i < derniere - 1 && x > cles[i + 1][0]) i++;

    // interpolation cubique d'Hermite entre les clés i et i + 1
    const largeur = cles[i + 1][0] - cles[i][0];
    const t = (x - cles[i][0]) / largeur;
    const t2 = t * t;
    const t3 = t2 * t;
    for (let d = 0; d < dimensions; d++) {
      resultat[d] =
        (2 * t3 - 3 * t2 + 1) * cles[i][d + 1] +
        (t3 - 2 * t2 + t) * largeur * pentes[i][d] +
        (3 * t2 - 2 * t3) * cles[i + 1][d + 1] +
        (t3 - t2) * largeur * pentes[i + 1][d];
    }
    return resultat;
  };
}
