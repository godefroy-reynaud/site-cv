/**
 * @file Affiche l'adresse e-mail aux visiteurs, sans la laisser aux robots.
 *
 * La page et contenu.json ne contiennent qu'une forme masquée de l'adresse.
 * Elle est écrite en clair quand deux conditions sont réunies : le visiteur a
 * fait un geste (souris, doigt ou clavier) et la section « Contact » approche.
 * Un robot qui lit les fichiers, ou qui ouvre la page sans agir, ne la voit pas.
 *
 * C'est une gêne, pas un secret : un robot écrit pour ce site la retrouverait.
 */

/** Gestes qui montrent la présence d'un visiteur. */
const GESTES = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'keydown'];

/**
 * Retrouve une adresse masquée par l'éditeur (editeur/js/adresse-email.js) :
 * le texte est encodé en base64, puis écrit à l'envers.
 * @param {string} masque
 * @returns {string} une chaîne vide si le masque est illisible
 */
function demasquer(masque) {
  try {
    return decodeURIComponent(atob([...masque].reverse().join('')));
  } catch {
    return '';
  }
}

/**
 * Remplace le bouton « Afficher l'adresse e-mail » par un lien vers l'adresse.
 * @param {HTMLElement} bouton
 */
function reveler(bouton) {
  const adresse = demasquer(bouton.dataset.masque);
  if (!adresse) return;
  const lien = document.createElement('a');
  lien.className = 'mail';
  lien.href = `mailto:${adresse}`;
  lien.textContent = adresse;
  const avaitLeFocus = document.activeElement === bouton;
  bouton.replaceWith(lien);
  if (avaitLeFocus) lien.focus();
}

/**
 * Attend un geste du visiteur.
 * @returns {Promise<void>}
 */
function attendreGeste() {
  return new Promise((resoudre) => {
    const surGeste = (evenement) => {
      if (!evenement.isTrusted) return; // geste simulé par un script
      GESTES.forEach((geste) => removeEventListener(geste, surGeste));
      resoudre();
    };
    GESTES.forEach((geste) => addEventListener(geste, surGeste, { passive: true }));
  });
}

/**
 * Surveille l'adresse masquée de la page.
 * @returns {{actualiser: () => void}} à appeler quand les textes ont changé
 */
export function protegerAdresse() {
  const geste = attendreGeste();
  const observateur = new IntersectionObserver(
    (entrees) => {
      for (const { isIntersecting, target } of entrees) {
        if (!isIntersecting) continue;
        observateur.unobserve(target);
        geste.then(() => reveler(target));
      }
    },
    { rootMargin: '300px' },
  );

  /** Cherche le bouton dans la page et commence à le surveiller. */
  function actualiser() {
    observateur.disconnect();
    const bouton = document.querySelector('.mail[data-masque]');
    if (!bouton) return;
    bouton.addEventListener('click', () => reveler(bouton));
    observateur.observe(bouton);
  }

  actualiser();
  return { actualiser };
}
