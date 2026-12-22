/**
 * @file Section « Aviation et engagements ».
 */
import { afficherImage } from '../elements.js';
import { echapper, joindre, nettoyer, paragraphes } from '../texte.js';

/**
 * La première image trouvée s'affiche en grand, les autres dans la liste.
 * @param {object} contenu
 * @returns {string} rien si la section est vide
 */
export function afficherEngagements({ engagements }) {
  const tous = nettoyer(engagements);
  if (!tous.length) return '';
  const premiereImage = ({ images }) => nettoyer(images)[0];
  const vedette = tous.find(premiereImage);

  const lignes = joindre(tous, (engagement) => {
    const image = engagement !== vedette && premiereImage(engagement);
    return `
      <li>
        <span class="annee">${echapper(engagement.date)}</span>
        <div>
          <h3>${echapper(engagement.titre)}</h3>
          ${paragraphes(engagement.texte)}
          ${image ? afficherImage(image, { avecLegende: true }) : ''}
        </div>
      </li>`;
  });
  const grandeImage = vedette && afficherImage(premiereImage(vedette), { avecLegende: true });
  return `
    <section id="engagements">
      <h2>Aviation et engagements</h2>
      <div class="engagements ${vedette ? 'avec-image' : ''}">
        ${vedette ? `<div class="vedette">${grandeImage}</div>` : ''}
        <ul>${lignes}</ul>
      </div>
    </section>`;
}
