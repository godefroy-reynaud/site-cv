/**
 * @file Présentation, juste après l'animation.
 */
import { afficherBoutonCv } from '../elements.js';
import { echapper } from '../texte.js';

/**
 * @param {object} contenu
 * @returns {string}
 */
export function afficherProfil({ profil = {} }) {
  return `
    <section id="profil" tabindex="-1">
      <p class="chapeau">${echapper(profil.texte)}</p>
      <p class="actions">
        ${afficherBoutonCv(profil.cvPdf)}
        <a class="lien" href="#contact">Me contacter</a>
      </p>
    </section>`;
}
