/**
 * @file Transforme contenu.json en HTML. Ce module sert deux fois :
 *  - à la construction du site, pour que la page contienne déjà les textes
 *    (affichage immédiat, et lecture par les moteurs de recherche) ;
 *  - dans le navigateur, si contenu.json a changé depuis la construction.
 */
import { afficherCompetences } from './sections/competences.js';
import { afficherContact } from './sections/contact.js';
import { afficherEngagements } from './sections/engagements.js';
import { afficherExperiences } from './sections/experiences.js';
import { afficherFacon } from './sections/facon.js';
import { afficherProfil } from './sections/profil.js';
import { afficherProjets } from './sections/projets.js';

export { afficherAccueil, afficherEtapes } from './sections/accueil.js';
export { afficherPagesProjet } from './sections/projets.js';

/** Les sections, dans l'ordre d'affichage. */
const SECTIONS = [
  afficherProfil,
  afficherExperiences,
  afficherProjets,
  afficherFacon,
  afficherCompetences,
  afficherEngagements,
  afficherContact,
];

/**
 * Toutes les sections qui suivent l'animation.
 * @param {object} contenu voir FORMAT-CONTENU.md
 * @returns {string}
 */
export function afficherSections(contenu) {
  return SECTIONS.map((afficher) => afficher(contenu)).join('');
}

/**
 * Résume un contenu en un nombre court. Deux contenus différents donnent deux
 * empreintes différentes : le navigateur sait ainsi si la page est à jour.
 * @param {object} contenu
 * @returns {string}
 */
export function calculerEmpreinte(contenu) {
  let empreinte = 5381;
  for (const caractere of JSON.stringify(contenu)) {
    empreinte = (Math.imul(empreinte, 33) ^ caractere.codePointAt(0)) >>> 0;
  }
  return empreinte.toString(36);
}
