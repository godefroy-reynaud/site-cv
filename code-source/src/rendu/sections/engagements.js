/**
 * @file Section « Aviation et engagements », le long du fil que descend l'avion.
 */
import { afficherImage } from '../elements.js';
import { afficherFil, afficherJalon } from '../fil.js';
import { echapper, joindre, nettoyer, paragraphes } from '../texte.js';

/**
 * @param {object} engagement
 * @returns {string}
 */
function afficherEngagement({ titre, date, texte, images }) {
  const vignettes = joindre(images, (image) => afficherImage(image, { avecLegende: true }));
  return afficherJalon(
    `<p>${echapper(date)}</p>`,
    `<h3>${echapper(titre)}</h3>
     ${paragraphes(texte)}
     ${vignettes && `<div class="vignettes">${vignettes}</div>`}`,
  );
}

/**
 * @param {object} contenu
 * @returns {string} rien si la section est vide
 */
export function afficherEngagements({ engagements }) {
  if (!nettoyer(engagements).length) return '';
  return `
    <section id="engagements">
      <h2>Aviation et engagements</h2>
      ${afficherFil(joindre(engagements, afficherEngagement))}
    </section>`;
}
