/**
 * @file Entrées d'air et tuyères. Chaque fonction renvoie la surface extérieure
 * et l'intérieur, qui reste sombre.
 */
import { creerCourbe } from '../outils/courbe.js';
import { melanger, TOUR } from '../outils/maths.js';
import { ENTREE, TUYERES } from './cotes.js';
import { creerSurface, pointDuContour } from './surfaces.js';

/** Début des entrées d'air, et hauteur de leur milieu. */
const LEVRE = 4.95;
const MILIEU = -0.36;
/** Pente de la lèvre : le haut avance, le bas recule. */
const INCLINAISON = -0.45;

/**
 * @param {number} s
 * @returns {{centre: number, coupe: number[]}}
 */
function lireEntree(s) {
  const [centre, ...coupe] = ENTREE(s);
  return { centre, coupe };
}

/**
 * Contour de la lèvre, pour la souligner d'un trait lumineux.
 * @param {number} cote 1 à droite, -1 à gauche
 * @returns {number[][]} liste de [x, y, s]
 */
export function contourLevre(cote) {
  const { centre, coupe } = lireEntree(LEVRE);
  return Array.from({ length: 49 }, (_, i) => {
    const [x, y] = pointDuContour(coupe, i / 48);
    return [cote * (centre + x * 1.01), y, LEVRE - 0.01 + (y - MILIEU) * INCLINAISON];
  });
}

/**
 * @param {number} cote 1 à droite, -1 à gauche
 * @returns {{exterieur: THREE.BufferGeometry, interieur: THREE.BufferGeometry}}
 */
export function creerEntreeAir(cote) {
  const exterieur = creerSurface(
    (u, v) => {
      const s = melanger(LEVRE, 12.2, u);
      const { centre, coupe } = lireEntree(s);
      const [x, y] = pointDuContour(coupe, v);
      return [cote * (centre + x), y, s + (1 - u) ** 3 * (y - MILIEU) * INCLINAISON];
    },
    { lignes: 44, colonnes: 48, grille: [13, 12] },
  );
  const interieur = creerSurface(
    (u, v) => {
      const { centre, coupe } = lireEntree(LEVRE);
      const [x, y] = pointDuContour(coupe, v);
      const retrait = 0.93 - u * 0.25;
      return [
        cote * (centre + x * retrait),
        MILIEU + (y - MILIEU) * retrait,
        LEVRE + u * 1.4 + (y - MILIEU) * INCLINAISON * (1 - u),
      ];
    },
    { lignes: 8, colonnes: 48, grille: [3, 0] },
  );
  return { exterieur, interieur };
}

/**
 * @param {number} cote 1 à droite, -1 à gauche
 * @returns {{exterieur: THREE.BufferGeometry, interieur: THREE.BufferGeometry}}
 */
export function creerTuyere(cote) {
  const rayonExterieur = creerCourbe([
    [13.7, 0.47],
    [14.3, 0.51],
    [14.6, 0.5],
    [15.27, 0.385],
  ]);
  const cercle = (v, rayon, s) => [
    cote * TUYERES.x + Math.cos(v * TOUR) * rayon,
    TUYERES.y + Math.sin(v * TOUR) * rayon,
    s,
  ];
  const exterieur = creerSurface(
    (u, v) => {
      const s = melanger(13.7, 15.27, u);
      return cercle(v, rayonExterieur(s)[0], s);
    },
    { lignes: 14, colonnes: 40, grille: [3, 16] },
  );
  const interieur = creerSurface((u, v) => cercle(v, 0.36 - u * 0.1, 15.27 - u * 1.1), {
    lignes: 8,
    colonnes: 40,
    grille: [3, 16],
  });
  return { exterieur, interieur };
}
