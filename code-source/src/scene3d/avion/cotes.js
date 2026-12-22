/**
 * @file Cotes du Rafale : 15,3 m de long, 10,8 m d'envergure, 5,3 m de haut.
 * Pour changer la silhouette de l'avion, c'est ici.
 *
 * Repère de construction, en mètres : s = distance depuis la pointe du nez,
 * x = droite ou gauche, y = haut. Le nez regarde ensuite vers +z.
 */
import * as THREE from 'three';
import { creerCourbe } from '../outils/courbe.js';

/** Distance entre la pointe du nez et l'origine de l'avion. */
export const CENTRE = 8.5;

/** Position des tuyères : ±x, y, z. */
export const TUYERES = { x: 0.6, y: 0.02, z: CENTRE - 15.15 };

/**
 * Convertit un point du repère de construction en point de la scène.
 * @param {number} x
 * @param {number} y
 * @param {number} s distance depuis le nez
 * @returns {THREE.Vector3}
 */
export function placer(x, y, s) {
  return new THREE.Vector3(x, y, CENTRE - s);
}

// Chaque ligne décrit une coupe du corps :
// s, demi-largeur, haut, bas, hauteur du milieu, galbe du haut, galbe du bas.
// Un galbe de 2 donne une ellipse, une valeur plus grande un rectangle arrondi.

/** Fuselage, du nez aux réacteurs. */
export const FUSELAGE = creerCourbe([
  [0, 0.012, -0.2, -0.224, -0.212, 2, 2],
  [0.25, 0.15, -0.055, -0.36, -0.21, 2, 2],
  [0.8, 0.33, 0.12, -0.53, -0.2, 2, 2],
  [1.6, 0.5, 0.29, -0.69, -0.18, 2, 2],
  [2.5, 0.63, 0.43, -0.8, -0.14, 2, 1.95],
  [3.6, 0.73, 0.55, -0.87, -0.08, 2.05, 1.85],
  [4.8, 0.8, 0.62, -0.91, -0.02, 2.1, 1.8],
  [6.0, 0.95, 0.68, -0.93, 0.02, 2.2, 1.9],
  [7.4, 1.16, 0.72, -0.93, 0.05, 2.35, 2.3],
  [9.0, 1.32, 0.73, -0.9, 0.05, 2.4, 2.7],
  [11, 1.38, 0.69, -0.82, 0.04, 2.4, 2.8],
  [12.6, 1.3, 0.62, -0.68, 0.03, 2.4, 2.7],
  [13.6, 1.18, 0.56, -0.56, 0.02, 2.4, 2.5],
  [14.2, 1.1, 0.5, -0.49, 0.02, 2.5, 2.5],
]);

/** Verrière du cockpit. */
export const VERRIERE = creerCourbe([
  [2.35, 0.02, 0.41, 0.1, 0.3, 2, 2],
  [2.7, 0.24, 0.64, 0.1, 0.3, 2, 2],
  [3.2, 0.4, 0.93, 0.1, 0.35, 2.1, 2],
  [3.8, 0.47, 1.12, 0.1, 0.4, 2.15, 2],
  [4.4, 0.48, 1.17, 0.1, 0.42, 2.15, 2],
  [5.0, 0.46, 1.12, 0.1, 0.42, 2.1, 2],
  [5.6, 0.42, 1.03, 0.1, 0.42, 2.1, 2],
]);

/** Arête dorsale, de la verrière au pied de la dérive. */
export const ARETE = creerCourbe([
  [5.55, 0.42, 1.04, 0.1, 0.42, 2.1, 2],
  [6.6, 0.37, 0.96, 0.1, 0.42, 2.1, 2],
  [8.2, 0.33, 0.93, 0.1, 0.42, 2.1, 2],
  [10.5, 0.27, 0.9, 0.1, 0.4, 2, 2],
  [12.6, 0.19, 0.8, 0.1, 0.35, 2, 2],
  [14.3, 0.14, 0.62, 0.1, 0.3, 2, 2],
]);

/** Entrées d'air sous les joues : s, centre x, puis les mêmes valeurs que ci-dessus. */
export const ENTREE = creerCourbe([
  [4.95, 0.98, 0.4, 0.02, -0.92, -0.36, 2.5, 2.1],
  [5.6, 0.98, 0.45, 0.1, -0.97, -0.36, 2.5, 2.1],
  [6.6, 0.98, 0.5, 0.2, -0.99, -0.34, 2.5, 2.2],
  [8.0, 0.96, 0.5, 0.26, -0.96, -0.3, 2.5, 2.4],
  [9.8, 0.88, 0.48, 0.24, -0.88, -0.28, 2.5, 2.4],
  [12.2, 0.74, 0.44, 0.15, -0.68, -0.25, 2.4, 2.4],
]);

// Chaque ligne décrit une section de voilure, de l'emplanture au bout :
// envergure, bord d'attaque, bord de fuite, hauteur, épaisseur.

/** Aile delta. */
export const AILE = [
  [0.95, 5.95, 13.15, 0.06, 0.05],
  [1.28, 7.05, 13.2, 0.06, 0.22],
  [1.75, 8.15, 13.2, 0.05, 0.27],
  [5.15, 11.95, 13.05, -0.02, 0.06],
];

/** Plan canard, à l'avant. */
export const CANARD = [
  [0.72, 5.15, 6.75, 0.4, 0.1],
  [1.0, 5.4, 6.85, 0.42, 0.1],
  [2.62, 7.02, 7.62, 0.5, 0.03],
];

/** Dérive verticale. */
export const DERIVE = [
  [0.45, 8.9, 13.7, 0, 0.16],
  [0.95, 9.75, 13.75, 0, 0.17],
  [3.22, 12.35, 14.05, 0, 0.05],
];
