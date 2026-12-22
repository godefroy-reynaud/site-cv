/**
 * @file Section « Ma façon de travailler » : des qualités prouvées par des faits.
 */
import { afficherImage } from '../elements.js';
import { echapper, joindre, nettoyer, paragraphes, puces } from '../texte.js';

/**
 * @param {object} qualite
 * @returns {string}
 */
function afficherQualite({ titre, texte, preuves, grand, images }) {
  const [image] = nettoyer(images);
  return `
    <article class="${grand ? 'grand' : 'petit'}">
      ${image ? afficherImage(image) : ''}
      <h3>${echapper(titre)}</h3>
      ${paragraphes(texte)}
      ${puces(preuves)}
    </article>`;
}

/**
 * @param {object} contenu
 * @returns {string} rien si la section est vide
 */
export function afficherFacon({ facon }) {
  const qualites = nettoyer(facon);
  if (!qualites.length) return '';
  const grandes = qualites.filter((qualite) => qualite.grand);
  const petites = qualites.filter((qualite) => !qualite.grand);
  return `
    <section id="facon">
      <h2>Ma façon de travailler</h2>
      <div class="facon">
        ${joindre(grandes, afficherQualite)}
        <div>${joindre(petites, afficherQualite)}</div>
      </div>
    </section>`;
}
