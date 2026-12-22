/**
 * @file Hasard reproductible : la scène est identique à chaque visite.
 */

/**
 * Crée un générateur de nombres entre 0 et 1 (algorithme mulberry32).
 * La même graine donne toujours la même suite de nombres.
 * @param {number} [graine]
 * @returns {() => number}
 */
export function creerHasard(graine = 1) {
  let etat = graine;
  return () => {
    etat = (etat + 0x6d2b79f5) | 0;
    let t = Math.imul(etat ^ (etat >>> 15), 1 | etat);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
