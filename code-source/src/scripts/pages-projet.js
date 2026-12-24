/**
 * @file Pages détaillées des projets. Leur adresse finit par #projet-identifiant :
 * elles s'ouvrent sans recharger la page, et le bouton Précédent fonctionne.
 * Leur HTML est déjà dans la page, dans les balises <template> de #modeles.
 */
const PREFIXE = '#projet-';

/**
 * @returns {string | null} identifiant du projet demandé par l'adresse
 */
function lireProjetDemande() {
  const { hash } = location;
  if (!hash.startsWith(PREFIXE)) return null;
  try {
    return decodeURIComponent(hash.slice(PREFIXE.length));
  } catch {
    return null; // adresse mal formée, par exemple #projet-%
  }
}

/**
 * Gère l'ouverture et la fermeture des pages projet.
 * @param {object} options
 * @param {() => number} options.lirePosition dernière position de lecture dans le CV
 * @param {() => void} options.surRetour appelée au retour sur la page principale
 * @returns {{actualiser: () => void}} à appeler quand les textes ont changé
 */
export function creerPagesProjet({ lirePosition, surRetour }) {
  const fiche = document.querySelector('#fiche');
  const titreDuSite = document.title;
  let positionAvantOuverture = null;

  const estOuverte = () => document.body.classList.contains('lecture');

  /**
   * Affiche une page projet à la place du CV.
   * @param {HTMLTemplateElement} modele
   */
  function ouvrir(modele) {
    if (!estOuverte()) positionAvantOuverture = lirePosition() || null;
    fiche.replaceChildren(modele.content.cloneNode(true));
    document.body.classList.add('lecture');
    document.title = `${modele.dataset.titre}, ${document.querySelector('header .nom').textContent.trim()}`;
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
    const retourALaLecture = !section || section.classList.contains('experience');
    if (retourALaLecture && positionAvantOuverture !== null) {
      scrollTo({ top: positionAvantOuverture, behavior: 'instant' });
    } else {
      section?.scrollIntoView({ behavior: 'instant' });
    }
    positionAvantOuverture = null;
  }

  /** Affiche la page que demande l'adresse. */
  function actualiser() {
    const id = lireProjetDemande();
    const modele = id && document.querySelector(`#modeles [data-projet="${CSS.escape(id)}"]`);
    if (modele) ouvrir(modele);
    else if (estOuverte()) fermer();
  }

  addEventListener('hashchange', actualiser);
  actualiser();
  return { actualiser };
}
