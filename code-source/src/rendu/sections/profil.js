/**
 * @file Présentation, juste après l'animation : qui, quoi, et comment aller plus
 * loin. À droite, les faits qu'un recruteur cherche en premier.
 */
import { afficherBoutonCv, afficherLienExterne } from '../elements.js';
import { echapper, joindre } from '../texte.js';

/**
 * @param {object[]} [essentiel]
 * @returns {string} rien si la liste est vide
 */
function afficherEssentiel(essentiel) {
  const faits = joindre(
    essentiel,
    ({ titre, texte }) => `<div><dt>${echapper(titre)}</dt><dd>${echapper(texte)}</dd></div>`,
  );
  return faits && `<dl class="essentiel">${faits}</dl>`;
}

/**
 * @param {object} contenu
 * @returns {string}
 */
export function afficherProfil({ profil = {}, essentiel }) {
  return `
    <section id="profil" tabindex="-1" aria-label="Profil">
      <p class="identite">${echapper(profil.nom)}, ${echapper(profil.titre)}</p>
      <div>
        <p class="chapeau">${echapper(profil.texte)}</p>
        <p class="actions">
          ${afficherBoutonCv(profil.cvPdf)}
          <a class="lien" href="#contact">Me contacter</a>
          ${afficherLienExterne(profil.linkedin, 'LinkedIn')}
          ${afficherLienExterne(profil.github, 'GitHub')}
        </p>
      </div>
      ${afficherEssentiel(essentiel)}
    </section>`;
}
