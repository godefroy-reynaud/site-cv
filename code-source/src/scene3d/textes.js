/**
 * @file Fait apparaître et disparaître les textes posés sur l'animation.
 */
import { adoucir } from './outils/maths.js';
import { ARRIVEE } from './scenario.js';

const VITESSE_DECOLLAGE = 180; // en nœuds
const METRES_EN_PIEDS = 3.281;

/**
 * Règle l'opacité et la hauteur d'un élément.
 * @param {HTMLElement} element
 * @param {number} opacite de 0 à 1
 * @param {number} [decalage] vers le bas, en pixels
 */
function montrer(element, opacite, decalage = 0) {
  element.style.opacity = opacite.toFixed(3);
  element.style.visibility = opacite < 0.01 ? 'hidden' : 'visible';
  element.style.transform = `translate3d(0, ${decalage.toFixed(1)}px, 0)`;
}

/**
 * Prépare les textes de l'animation.
 * @returns {{animer: (t: number, scene: object) => void, relireEtapes: () => void}}
 */
export function creerTextes() {
  const accueil = document.querySelector('#accueil');
  const indication = document.querySelector('#indication');
  const instruments = document.querySelector('#instruments');
  const vitesse = document.querySelector('#vitesse');
  const altitude = document.querySelector('#altitude');
  const legendes = [...document.querySelectorAll('.legende')].map((element) => ({
    element,
    debut: Number(element.dataset.debut),
    fin: Number(element.dataset.fin),
  }));
  let etapes = [];

  /** Relit les étapes du parcours, quand le contenu de la page a changé. */
  function relireEtapes() {
    etapes = [...document.querySelectorAll('.etape')].map((element) => ({
      element,
      place: Number(element.dataset.place),
    }));
  }

  /**
   * Affiche la vitesse et l'altitude pendant le décollage.
   * @param {number} t
   * @param {object} scene
   */
  function animerInstruments(t, scene) {
    montrer(instruments, adoucir(6.3, 6.6, t) * (1 - adoucir(8.05, 8.3, t)));
    const elan = Math.min(1, scene.lireVitesse(t) / 13.5);
    vitesse.textContent = Math.round(elan * VITESSE_DECOLLAGE);
    altitude.textContent = Math.round((scene.lireAltitude() * METRES_EN_PIEDS) / 10) * 10;
  }

  /** Chaque étape apparaît juste après le passage de l'avion. */
  function animerEtapes(t, scene) {
    for (const { element, place } of etapes) {
      const opacite = t < ARRIVEE ? 0 : adoucir(place + 0.06, place + 0.13, scene.lireAvancement());
      if (opacite > 0) {
        const [x, y] = scene.placerSurTrainee(place);
        element.style.left = `${x}px`;
        element.style.top = `${y}px`;
      }
      montrer(element, opacite, 12 * (1 - opacite));
    }
  }

  /**
   * Met tous les textes à jour.
   * @param {number} t avancement dans le scénario
   * @param {object} scene voir creerScene
   */
  function animer(t, scene) {
    montrer(accueil, 1 - adoucir(0.7, 1.35, t), -40 * adoucir(0.5, 1.45, t));
    // transparent mais présent : c'est le titre de la page pour les lecteurs d'écran
    accueil.style.visibility = 'visible';
    montrer(indication, 1 - adoucir(0.1, 0.5, t));
    for (const { element, debut, fin } of legendes) {
      const entree = adoucir(debut, debut + 0.3, t);
      const sortie = adoucir(fin - 0.3, fin, t);
      montrer(element, entree * (1 - sortie), 24 * (1 - entree));
    }
    animerInstruments(t, scene);
    animerEtapes(t, scene);
  }

  relireEtapes();
  return { animer, relireEtapes };
}
