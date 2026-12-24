/**
 * @file Suit la lecture du CV : l'avion descend le long de chaque fil et le menu
 * souligne la section affichée.
 */

/** Hauteur du point de lecture dans la fenêtre, de 0 (haut) à 1 (bas). */
const REPERE_AVION = 0.6;
const REPERE_MENU = 0.45;
const HAUTEUR_ENTETE = 90;

/**
 * Démarre le suivi.
 * @returns {{actualiser: () => void, lirePosition: () => number}} actualiser : les textes
 *   ont changé ; lirePosition : dernier défilement connu dans le CV
 */
export function creerLecture() {
  const piste = document.querySelector('#piste');
  const menu = document.querySelector('header nav');
  const liens = [...menu.querySelectorAll('a')];
  let lienActif;
  let position = 0;
  let fils;

  /** Place chaque avion à hauteur de lecture et allume les jalons dépassés. */
  function avancerAvions() {
    for (const { fil, jalons } of fils) {
      const { top, height } = fil.getBoundingClientRect();
      const distance = Math.min(height, Math.max(0, innerHeight * REPERE_AVION - top));
      fil.style.setProperty('--avancement', `${distance}px`);
      for (const jalon of jalons) {
        jalon.classList.toggle('passe', jalon.offsetTop + 12 < distance);
      }
    }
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
    avancerAvions();
    soulignerMenu();
  }

  /** Retrouve les éléments de la page, après un changement de contenu. */
  function actualiser() {
    fils = [...document.querySelectorAll('.fil')].map((fil) => ({
      fil,
      jalons: [...fil.querySelectorAll('.jalon')],
    }));
    suivre();
  }

  addEventListener('scroll', suivre, { passive: true });
  addEventListener('resize', suivre);
  actualiser();
  return { actualiser, lirePosition: () => position };
}
