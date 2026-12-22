/**
 * @file Textes de l'animation : le nom sur la première page et les étapes
 * posées sur la traînée de l'avion.
 */
import { ecrirePeriode } from '../dates.js';
import { echapper, joindre, nettoyer } from '../texte.js';

/** Au-delà, les textes se chevaucheraient sur la traînée. */
const ETAPES_MAX = 4;
/** Partie de la traînée occupée par les étapes, de 0 (début) à 1 (avion). */
const PREMIERE_PLACE = 0.31;
const DERNIERE_PLACE = 0.745;

/**
 * @param {object} contenu
 * @returns {string}
 */
export function afficherAccueil({ profil = {} }) {
  return `
    <h1>${echapper(profil.nom)}</h1>
    <p>${echapper(profil.titre)}</p>
    <p>${echapper(profil.accroche)}</p>`;
}

/**
 * Place les expériences « à la une » sur la traînée, de la plus ancienne à la
 * plus récente et à intervalles réguliers.
 * @param {object} contenu
 * @returns {string}
 */
export function afficherEtapes({ experiences }) {
  const etapes = nettoyer(experiences)
    .filter((experience) => experience.aLaUne)
    .slice(0, ETAPES_MAX)
    .reverse();
  const intervalle = (DERNIERE_PLACE - PREMIERE_PLACE) / Math.max(1, etapes.length - 1);
  return joindre(etapes, (experience, rang) => {
    const place = PREMIERE_PLACE + intervalle * rang;
    return `
      <li class="etape" data-place="${place.toFixed(3)}">
        <div>
          <span>${echapper(ecrirePeriode(experience))}</span>
          <strong>${echapper(experience.organisation || experience.titre)}</strong>
          <em>${echapper(experience.resume || experience.titre)}</em>
        </div>
      </li>`;
  });
}
