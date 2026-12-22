/**
 * @file Pages détaillées des projets. Leur adresse finit par #projet-identifiant :
 * elles s'ouvrent sans recharger la page, et le bouton Précédent fonctionne.
 */
import { afficherPageProjet } from '../rendu/index.js';

const PREFIXE = '#projet-';

/**
 * @returns {string | null} identifiant du projet demandé par l'adresse
 */
function lireProjetDemande() {
  const { hash } = location;
  return hash.startsWith(PREFIXE) ? decodeURIComponent(hash.slice(PREFIXE.length)) : null;
}

/**
 * Gère l'ouverture et la fermeture des pages projet.
 * @param {object} options
 * @param {() => number} options.lirePosition dernière position de lecture dans le CV
 * @param {() => void} options.surRetour appelée au retour sur la page principale
 * @returns {{recevoirContenu: (contenu: object | null) => void}}
 */
export function creerPagesProjet({ lirePosition, surRetour }) {
  const fiche = document.querySelector('#fiche');
  const titreDuSite = document.title;
  let contenu = null;
  let positionAvantOuverture = null;

  const estOuverte = () => document.body.classList.contains('lecture');

  /**
   * Affiche une page projet à la place du CV.
   * @param {string} html
   * @param {string} titre
   */
  function ouvrir(html, titre) {
    if (!estOuverte()) positionAvantOuverture = lirePosition();
    fiche.innerHTML = html;
    document.body.classList.add('lecture');
    document.title = `${titre}, ${titreDuSite}`;
    scrollTo({ top: 0, behavior: 'instant' });
    // les lecteurs d'écran annoncent ainsi la nouvelle page
    fiche.querySelector('h1').focus({ preventScroll: true });
  }

  /** Revient au CV. */
  function fermer() {
    document.body.classList.remove('lecture');
    fiche.innerHTML = '';
    document.title = titreDuSite;
    surRetour();

    // retour là où on lisait, sauf si le menu demande une autre section
    const section = document.getElementById(location.hash.slice(1));
    const retourAuxProjets = !section || section.id === 'projets';
    if (retourAuxProjets && positionAvantOuverture !== null) {
      scrollTo({ top: positionAvantOuverture, behavior: 'instant' });
    } else {
      section?.scrollIntoView({ behavior: 'instant' });
    }
    positionAvantOuverture = null;
  }

  /** Affiche la page que demande l'adresse. */
  function actualiser() {
    const id = lireProjetDemande();
    const html = id && contenu && afficherPageProjet(contenu, id);
    if (html) ouvrir(html, contenu.projets.find((projet) => projet?.id === id).titre);
    else if (estOuverte()) fermer();
  }

  addEventListener('hashchange', actualiser);
  return {
    recevoirContenu(nouveau) {
      contenu = nouveau;
      actualiser();
    },
  };
}
