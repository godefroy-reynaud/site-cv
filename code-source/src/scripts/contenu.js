/**
 * @file Lit contenu.json, la seule source des textes et des images du site.
 */
import {
  afficherAccueil,
  afficherEtapes,
  afficherPagesProjet,
  afficherSections,
  calculerEmpreinte,
} from '../rendu/index.js';

/**
 * Remplace les textes de la page.
 * @param {object} contenu
 */
function remplacerTextes(contenu) {
  document.querySelector('#accueil').innerHTML = afficherAccueil(contenu);
  document.querySelector('#etapes').innerHTML = afficherEtapes(contenu);
  document.querySelector('#suite').innerHTML = afficherSections(contenu);
  document.querySelector('#modeles').innerHTML = afficherPagesProjet(contenu);
}

/**
 * Charge contenu.json et met la page à jour s'il a changé depuis la
 * construction du site. S'il est absent ou illisible, la page garde les textes
 * qu'elle contient déjà.
 * @param {{surChangement: () => void}} options appelée quand les textes ont changé
 * @returns {Promise<void>}
 */
export async function chargerContenu({ surChangement }) {
  try {
    // no-cache : le navigateur demande toujours au serveur si le fichier a changé
    const reponse = await fetch('contenu.json', { cache: 'no-cache' });
    if (!reponse.ok) throw new Error(`réponse ${reponse.status} du serveur`);
    const contenu = await reponse.json();
    if (calculerEmpreinte(contenu) !== document.body.dataset.empreinte) {
      remplacerTextes(contenu);
      surChangement();
    }
  } catch (erreur) {
    console.warn('contenu.json est illisible : la page garde ses textes actuels.', erreur);
  }
}
