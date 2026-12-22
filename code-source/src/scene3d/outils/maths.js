/**
 * @file Petites fonctions mathématiques partagées par toute la scène.
 */

/** Un tour complet, en radians. */
export const TOUR = Math.PI * 2;

/**
 * Garde une valeur entre deux limites.
 * @param {number} x
 * @param {number} [min]
 * @param {number} [max]
 * @returns {number}
 */
export function borner(x, min = 0, max = 1) {
  return Math.min(max, Math.max(min, x));
}

/**
 * Mélange deux valeurs : a quand t = 0, b quand t = 1.
 * @param {number} a
 * @param {number} b
 * @param {number} t
 * @returns {number}
 */
export function melanger(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Passe en douceur de 0 à 1 quand x va de debut à fin.
 * @param {number} debut
 * @param {number} fin
 * @param {number} x
 * @returns {number}
 */
export function adoucir(debut, fin, x) {
  const t = borner((x - debut) / (fin - debut));
  return t * t * (3 - 2 * t);
}
