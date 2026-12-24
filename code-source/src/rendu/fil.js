/**
 * @file Le fil vertical que descend l'avion, commun aux expériences et aux
 * engagements. Il prolonge la traînée de l'animation (voir scripts/lecture.js).
 */

/** Silhouette du Rafale vu de dessus, nez vers le bas. */
const AVION = `
  <svg class="avion" viewBox="-20 -34 40 68" aria-hidden="true">
    <path class="feu" d="M-4-24L-2.6-34L-1.2-24ZM4-24L2.6-34L1.2-24Z"/>
    <path d="M0 34L2.6 20L3.2 12L9 7.5V5L3.6 5.5L4.2 2L18-14V-18L5-18L4.6-24H-4.6L-5-18L-18-18V-14L-4.2 2L-3.6 5.5L-9 5V7.5L-3.2 12L-2.6 20Z"/>
  </svg>`;

/**
 * Une étape du fil : un repère à gauche, le contenu à droite.
 * @param {string} repereHtml
 * @param {string} contenuHtml
 * @returns {string}
 */
export function afficherJalon(repereHtml, contenuHtml) {
  return `
    <div class="jalon">
      <div class="repere">${repereHtml}</div>
      <div class="etage">${contenuHtml}</div>
    </div>`;
}

/**
 * @param {string} jalonsHtml
 * @returns {string}
 */
export function afficherFil(jalonsHtml) {
  return `
    <div class="fil">
      <i class="trace"></i>
      ${AVION}
      ${jalonsHtml}
    </div>`;
}
