/**
 * @file Suit la lecture du CV : l'avion parcourt la frise des expériences et le
 * menu souligne la section affichée.
 */

// Hauteurs dans la fenêtre, de 0 (haut) à 1 (bas).
/** Hauteur de la frise quand l'avion part, puis quand il arrive à aujourd'hui. */
const DEPART_AVION = 0.85;
const ARRIVEE_AVION = 0.35;
/** Une section est lue quand son début dépasse cette hauteur. */
const REPERE_MENU = 0.45;
const HAUTEUR_ENTETE = 90;

/**
 * Démarre le suivi.
 * @param {{calme: boolean}} options calme : la frise reste complète, sans mouvement
 * @returns {{actualiser: () => void, lirePosition: () => number}} actualiser : les textes
 *   ont changé ; lirePosition : dernier défilement connu dans le CV
 */
export function creerLecture({ calme }) {
  const piste = document.querySelector('#piste');
  const menu = document.querySelector('header nav');
  const liens = [...menu.querySelectorAll('a')];
  let lienActif;
  let position = 0;
  let frise;

  /** Fait avancer l'avion sur la frise, qui se dessine derrière lui. */
  function avancerAvion() {
    if (calme || !frise) return;
    const hauteur = frise.getBoundingClientRect().top / innerHeight;
    const avancement = (DEPART_AVION - hauteur) / (DEPART_AVION - ARRIVEE_AVION);
    frise.style.setProperty('--avancement', Math.min(1, Math.max(0, avancement)).toFixed(4));
  }

  /** Souligne dans le menu la dernière section atteinte. */
  function soulignerMenu() {
    const estAtteinte = (lien) => {
      const section = document.getElementById(lien.hash.slice(1));
      return section?.getBoundingClientRect().top < innerHeight * REPERE_MENU;
    };
    const actif = liens.findLast(estAtteinte);
    if (actif === lienActif) return;
    lienActif?.removeAttribute('aria-current');
    actif?.setAttribute('aria-current', 'true');
    lienActif = actif;
    // sur téléphone, le menu défile pour garder le lien actif visible
    if (actif) menu.scrollTo({ left: actif.offsetLeft - menu.offsetLeft - 40 });
  }

  /** Met la page à jour à chaque défilement. */
  function suivre() {
    if (document.body.classList.contains('lecture')) return; // une page projet est ouverte
    position = scrollY;
    const basAnimation = piste.getBoundingClientRect().bottom;
    document.body.classList.toggle('atterri', basAnimation < HAUTEUR_ENTETE);
    if (basAnimation > innerHeight) return; // l'animation occupe encore l'écran
    avancerAvion();
    soulignerMenu();
  }

  /** Retrouve les éléments de la page, après un changement de contenu. */
  function actualiser() {
    frise = document.querySelector('.frise');
    suivre();
  }

  addEventListener('scroll', suivre, { passive: true });
  addEventListener('resize', suivre);
  actualiser();
  return { actualiser, lirePosition: () => position };
}
