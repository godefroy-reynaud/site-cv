/**
 * @file Le scénario de l'animation. Pour changer le rythme, le trajet de
 * l'avion ou les mouvements de caméra, c'est ici.
 *
 * Tout dépend d'un seul nombre, t, qui suit le défilement de la page :
 *   0   à 1,5   le réseau de neurones
 *   1,5 à 3,9   la formation de l'avion
 *   3,9 à 5,8   le verrouillage
 *   5,8 à 8,45  le décollage
 *   8,45 à 10   l'arrivée sur le parcours
 */
import { creerCourbe } from './outils/courbe.js';

/** Valeur de t en bas de l'animation. */
export const FIN = 10;

/** Instant où l'avion quitte la piste pour rejoindre le parcours. */
export const ARRIVEE = 8.45;

/** Hauteur de l'avion posé sur ses roues, en mètres. */
export const HAUTEUR_AU_SOL = 2.1;

/** Champ vertical de la caméra, en degrés. */
export const CHAMP_CAMERA = 38;

/** Caméra avant l'arrivée : t, position (x, y, z) et point visé (x, y, z) par rapport à l'avion. */
export const CAMERA = creerCourbe([
  [0, 0, 0.5, 40, 0, 0, 0],
  [1.2, 1.5, 1, 38, 0, 0, 0],
  [2.3, 13, 6, 26, 0, 0, 0],
  [3.1, 14, 13, 14, 0, 0, 0],
  [3.9, 18.5, 10, 10, 0, 0, 0],
  [5.2, 26, 5.5, 13, 0, 0, 0],
  [5.8, 22, 1.6, -7, 0, 0, -1],
  [6.4, 7.5, -0.7, -20, 0, 0.2, -3],
  [6.9, 9.5, -1.0, -17, 0, 0.2, -1],
  [7.3, 15.5, -0.2, 6, 0, 0.3, 0.3],
  [7.6, 11, -1.4, 19, 0, 0.8, 0],
  [7.9, 7, -10, 15, 0, 0, 0],
  [8.15, 3, -26, -19, 0, 0, 0],
  [ARRIVEE, 0, -60, -120, 0, 0, 0],
]);

/** Vol avant l'arrivée : t, distance sur la piste, hauteur, cabré et roulis (en radians). */
export const VOL = creerCourbe([
  [5.7, 0, 9, 0, 0],
  [6.2, 0, HAUTEUR_AU_SOL, 0, 0],
  [6.6, 0, HAUTEUR_AU_SOL, 0, 0],
  [7.0, 45, HAUTEUR_AU_SOL, 0, 0],
  [7.4, 170, HAUTEUR_AU_SOL, 0.03, 0],
  [7.6, 260, HAUTEUR_AU_SOL + 1.4, 0.24, 0],
  [7.9, 390, 26, 0.5, 0.08],
  [8.15, 500, 95, 0.85, 0.3],
  [ARRIVEE, 640, 420, 1.2, 0.6],
]);

/**
 * Trajet de l'arrivée : position à l'écran (x et y de -1 à 1, au-delà hors
 * champ), puis distance à la caméra en mètres.
 */
export const TRAJET_LARGE = [
  [-1.6, -1.7, 9],
  [-1.05, -0.85, 16],
  [-0.72, -0.42, 26],
  [-0.34, -0.2, 34],
  [0.02, -0.02, 40],
  [0.32, 0.17, 45],
  [0.6, 0.38, 46],
];

/** Même trajet sur téléphone : la traînée monte à gauche, le texte se lit à droite. */
export const TRAJET_ETROIT = [
  [-1.9, -1.5, 9],
  [-1.15, -1.0, 20],
  [-0.78, -0.62, 34],
  [-0.74, -0.2, 44],
  [-0.7, 0.18, 50],
  [-0.42, 0.45, 60],
  [0.14, 0.6, 66],
];
