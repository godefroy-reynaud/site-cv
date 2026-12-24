/**
 * @file Petits éléments communs à plusieurs sections : images, liens, boutons.
 */
import { echapper } from './texte.js';

/**
 * Garde seulement le nom d'un fichier : contenu.json ne peut pas désigner un
 * fichier placé ailleurs que prévu.
 * @param {string} nom
 * @returns {string}
 */
function nettoyerNomDeFichier(nom) {
  const dernierMorceau = String(nom ?? '')
    .split(/[\\/]/)
    .pop();
  return encodeURIComponent(dernierMorceau);
}

/**
 * Affiche une image du dossier images/.
 * @param {{fichier: string, alt?: string, legende?: string}} image
 * @param {{avecLegende?: boolean}} [options]
 * @returns {string}
 */
export function afficherImage({ fichier, alt, legende }, { avecLegende = false } = {}) {
  const source = `images/${nettoyerNomDeFichier(fichier)}`;
  return `
    <figure>
      <img src="${source}" alt="${echapper(alt)}" loading="lazy" decoding="async">
      ${avecLegende && legende ? `<figcaption>${echapper(legende)}</figcaption>` : ''}
    </figure>`;
}

/**
 * Lien vers un autre site, ouvert dans un nouvel onglet. Les adresses qui ne
 * commencent pas par http sont refusées.
 * @param {string} [adresse]
 * @param {string} texte
 * @param {'lien' | 'bouton'} [style]
 * @returns {string} rien si l'adresse est absente ou refusée
 */
export function afficherLienExterne(adresse, texte, style = 'lien') {
  if (!/^https?:\/\//i.test(adresse ?? '')) return '';
  const cible = echapper(adresse);
  return `<a class="${style}" href="${cible}" target="_blank" rel="noopener">${echapper(texte)}</a>`;
}

/**
 * Bouton qui ouvre le CV en PDF, dans un nouvel onglet.
 * @param {string} [fichier] nom du PDF, placé à côté de contenu.json
 * @returns {string}
 */
export function afficherBoutonCv(fichier) {
  if (!fichier) return '';
  const adresse = nettoyerNomDeFichier(fichier);
  return `<a class="bouton" href="${adresse}" target="_blank" rel="noopener">CV en PDF</a>`;
}
