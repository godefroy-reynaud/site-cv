/**
 * @file Section « Contact ». L'adresse e-mail y est masquée : le navigateur
 * l'écrit en clair pour les visiteurs (voir scripts/adresse-email.js).
 */
import { afficherBoutonCv, afficherLienExterne } from '../elements.js';
import { echapper } from '../texte.js';

/**
 * Bouton remplacé par l'adresse dès que le visiteur approche de la section.
 * @param {string} [masque]
 * @returns {string} rien si l'adresse est absente
 */
function afficherAdresseMasquee(masque) {
  if (!masque) return '';
  return `
    <button type="button" class="mail" data-masque="${echapper(masque)}">Afficher l’adresse e-mail</button>
    <noscript><p>L’adresse e-mail s’affiche avec JavaScript. Elle figure aussi dans le CV en PDF.</p></noscript>`;
}

/**
 * @param {object} contenu
 * @returns {string}
 */
export function afficherContact({ profil = {} }) {
  return `
    <section id="contact">
      <h2>Contact</h2>
      ${afficherAdresseMasquee(profil.emailMasque)}
      <p class="actions">
        ${afficherBoutonCv(profil.cvPdf)}
        ${afficherLienExterne(profil.linkedin, 'LinkedIn')}
        ${afficherLienExterne(profil.github, 'GitHub')}
      </p>
    </section>`;
}
