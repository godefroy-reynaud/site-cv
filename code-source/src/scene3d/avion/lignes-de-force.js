/**
 * @file Lignes de force : bords d'attaque, verrière, gouvernes, lèvres...
 * Ce sont elles qui rendent la silhouette du Rafale reconnaissable.
 */
import { borner, melanger, TOUR } from '../outils/maths.js';
import { AILE, DERIVE, FUSELAGE, placer, TUYERES, VERRIERE } from './cotes.js';
import { contourLevre } from './reacteurs.js';
import { pointDuContour } from './surfaces.js';

/** Écart infime qui pose les lignes juste au-dessus de la peau. */
const DECOLLEMENT = 1.004;

/** Colonnes des tables de voilure (voir cotes.js). */
const ATTAQUE = 1;
const FUITE = 2;

/**
 * @typedef {object} LigneDeForce
 * @property {THREE.Vector3[]} points
 * @property {number} force intensité de la lumière
 */

/**
 * Points répartis entre deux valeurs.
 * @param {number} nombre
 * @param {(t: number) => THREE.Vector3} lire reçoit t de 0 à 1
 * @returns {THREE.Vector3[]}
 */
function echantillonner(nombre, lire) {
  return Array.from({ length: nombre + 1 }, (_, i) => lire(i / nombre));
}

/**
 * Point posé sur le fuselage ou la verrière.
 * @param {(s: number) => ArrayLike<number>} coupes
 * @param {number} s
 * @param {number} v
 * @returns {THREE.Vector3}
 */
function surLaPeau(coupes, s, v) {
  const [x, y] = pointDuContour(coupes(s), v);
  return placer(x * DECOLLEMENT, y * DECOLLEMENT, s);
}

/**
 * Lignes présentes à droite et à gauche.
 * @param {number} cote 1 à droite, -1 à gauche
 * @returns {LigneDeForce[]}
 */
function lignesDuCote(cote) {
  const bordAile = (sections, colonne) =>
    sections.map((section) => placer(cote * section[0], section[3], section[colonne]));
  const lignes = [
    { points: bordAile(AILE, ATTAQUE), force: 1.5 },
    { points: bordAile(AILE.slice(1), FUITE), force: 1.2 },
    { points: [placer(cote * 5.2, -0.02, 11.4), placer(cote * 5.2, -0.02, 13.5)], force: 1.2 },
  ];

  // élevons, dessus puis dessous
  for (const epaisseur of [0.075, -0.075]) {
    const hauteur = (x) => {
      const bout = borner((x - 1.75) / 3.4);
      return melanger(0.05, -0.02, bout) + epaisseur * melanger(1, 0.3, bout);
    };
    lignes.push({
      points: [placer(cote * 1.45, hauteur(1.75), 12.2), placer(cote * 4.95, hauteur(4.95), 12.45)],
      force: 0.8,
    });
    for (const x of [1.45, 3.2, 4.95]) {
      const charniere = placer(cote * x, hauteur(Math.max(1.75, x)), 12.2 + (x - 1.45) * 0.07);
      lignes.push({ points: [charniere, placer(cote * x, 0.03, 13.15)], force: 0.8 });
    }
  }

  // plan canard et lèvre de l'entrée d'air
  lignes.push({
    points: [
      placer(cote * 1.05, 0.42, 5.44),
      placer(cote * 2.62, 0.5, 7.02),
      placer(cote * 2.62, 0.5, 7.62),
      placer(cote * 1.0, 0.42, 6.85),
    ],
    force: 1.5,
  });
  lignes.push({ points: contourLevre(cote).map((point) => placer(...point)), force: 1.7 });

  // cercles de la tuyère : [s, rayon]
  for (const [s, rayon] of [
    [14.3, 0.515],
    [15.27, 0.388],
  ]) {
    const cercle = (t) =>
      placer(
        cote * TUYERES.x + Math.cos(t * TOUR) * rayon,
        TUYERES.y + Math.sin(t * TOUR) * rayon,
        s,
      );
    lignes.push({ points: echantillonner(40, cercle), force: 1.2 });
  }

  // arceau de la verrière, dans la longueur
  const arceau = (t) => surLaPeau(VERRIERE, melanger(2.5, 5.5, t), 0.5 + cote * 0.2);
  lignes.push({ points: echantillonner(40, arceau), force: 1.1 });
  return lignes;
}

/**
 * Lignes placées dans l'axe de l'avion.
 * @returns {LigneDeForce[]}
 */
function lignesCentrales() {
  const anneau = (coupes, s, debut, fin) =>
    echantillonner(40, (t) => surLaPeau(coupes, s, melanger(debut, fin, t)));
  const gouverne = (x) => [
    placer(x, 0.95, 12.95),
    placer(x * 0.4, 2.75, 13.4),
    placer(x * 0.4, 2.75, 14.0),
  ];
  return [
    { points: DERIVE.map((section) => placer(0, section[0], section[ATTAQUE])), force: 1.5 },
    {
      points: [placer(0, 0.95, 13.75), placer(0, 3.22, 14.05), placer(0, 3.22, 12.35)],
      force: 1.4,
    },
    { points: gouverne(0.05), force: 0.8 },
    { points: gouverne(-0.05), force: 0.8 },
    { points: anneau(VERRIERE, 2.98, 0.27, 0.73), force: 1.2 },
    { points: anneau(VERRIERE, 4.95, 0.27, 0.73), force: 0.9 },
    { points: anneau(FUSELAGE, 1.75, 0, 1), force: 1.1 },
    { points: anneau(FUSELAGE, 14.15, 0, 1), force: 0.8 },
  ];
}

/**
 * @returns {LigneDeForce[]}
 */
export function creerLignesDeForce() {
  return [...lignesDuCote(1), ...lignesDuCote(-1), ...lignesCentrales()];
}
