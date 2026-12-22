/**
 * @file Point d'entrée de l'animation : relie le défilement de la page à la
 * scène 3D et aux textes.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { creerScene } from './scene.js';
import { FIN } from './scenario.js';
import { creerTextes } from './textes.js';

/** Au-delà de cette durée par image, en ms, on considère que l'animation peine.
 *  Le mode économie d'énergie, limité à 30 images par seconde (33 ms), reste net. */
const DUREE_IMAGE_MAX = 42;
const IMAGES_PAR_MESURE = 50;
const DELAI_AVANT_MESURE = 3000; // le chargement de la page fausserait la mesure

/**
 * Crée une fonction qui surveille la fluidité, image après image.
 * @param {() => void} reduireQualite appelée après deux mesures lentes de suite
 * @returns {(duree: number) => void} à appeler avec la durée de chaque image, en ms
 */
function surveillerFluidite(reduireQualite) {
  const depart = performance.now();
  let total = 0;
  let images = 0;
  let mesuresLentes = 0;
  return (duree) => {
    const estUnePause = duree >= 200; // changement d'onglet, par exemple
    if (estUnePause || performance.now() - depart < DELAI_AVANT_MESURE) return;
    total += duree;
    images += 1;
    if (images < IMAGES_PAR_MESURE) return;
    mesuresLentes = total / images > DUREE_IMAGE_MAX ? mesuresLentes + 1 : 0;
    total = 0;
    images = 0;
    if (mesuresLentes === 2) {
      reduireQualite();
      mesuresLentes = 0;
    }
  };
}

/**
 * Transmet la souris à la scène : ses mouvements attirent les neurones, un clic
 * maintenu en attrape un. Au doigt, il n'y a pas de survol et glisser fait
 * défiler la page : on ignore les écrans tactiles.
 * @param {ReturnType<typeof creerScene>} scene
 * @returns {() => void} met à jour le curseur, à appeler à chaque image
 */
function suivreSouris(scene) {
  const cadre = document.querySelector('#cadre');
  const estDansLaPage = ({ clientX: x, clientY: y }) =>
    x >= 0 && y >= 0 && x < innerWidth && y < innerHeight;

  addEventListener('pointermove', (evenement) => {
    if (evenement.pointerType !== 'mouse') return;
    const x = (evenement.clientX / innerWidth) * 2 - 1;
    const y = 1 - (evenement.clientY / innerHeight) * 2;
    scene.suivreSouris(x, y);
  });
  document.documentElement.addEventListener('pointerleave', () => {
    // un neurone attrapé suit la souris même hors de la fenêtre
    if (scene.lirePrise() !== 'tenu') scene.oublierSouris();
  });

  cadre.addEventListener('pointerdown', (evenement) => {
    const estClicGauche = evenement.pointerType === 'mouse' && evenement.button === 0;
    if (estClicGauche && !evenement.target.closest('a, button')) scene.saisirNeurone();
  });
  cadre.addEventListener('mousedown', (evenement) => {
    // déplacer un neurone ne doit pas sélectionner le texte
    if (scene.lirePrise() === 'tenu') evenement.preventDefault();
  });
  addEventListener('pointerup', (evenement) => {
    if (scene.lirePrise() !== 'tenu') return;
    scene.lacherNeurone();
    if (!estDansLaPage(evenement)) scene.oublierSouris();
  });
  for (const interruption of ['pointercancel', 'blur']) {
    addEventListener(interruption, scene.lacherNeurone);
  }

  return () => {
    const prise = scene.lirePrise();
    cadre.classList.toggle('neurone-proche', prise === 'proche');
    cadre.classList.toggle('neurone-tenu', prise === 'tenu');
  };
}

/**
 * Démarre l'animation. Sans WebGL, la page reçoit la classe « sans3d » et les
 * textes s'affichent normalement, l'un sous l'autre.
 * @param {object} options
 * @param {boolean} options.calme vrai si le visiteur a demandé moins d'animations
 * @returns {{actualiser: () => void, reprendre: () => void}} actualiser : le contenu a
 *   changé ; reprendre : l'animation est de nouveau affichée
 */
export function demarrerAnimation({ calme }) {
  const racine = document.documentElement;
  const piste = document.querySelector('#piste');
  let scene;
  try {
    scene = creerScene(document.querySelector('#scene'), { calme });
  } catch (erreur) {
    console.warn("La 3D n'est pas disponible, la page s'affiche sans elle.", erreur);
    racine.classList.add('sans3d');
    return { actualiser() {}, reprendre() {} };
  }

  const textes = creerTextes();
  // la scène est figée si le visiteur a demandé moins d'animations
  const actualiserCurseur = calme ? () => {} : suivreSouris(scene);
  const afficher = (t, temps) => {
    scene.dessiner(t, temps);
    textes.animer(t, scene);
    actualiserCurseur();
  };
  scene.redimensionner();
  addEventListener('resize', scene.redimensionner);
  racine.classList.add('pret');

  if (location.hash === '#essai') {
    // mode de vérification : dans la console, essai(4.7, 0) affiche l'image t = 4,7
    window.essai = afficher;
    return { actualiser: textes.relireEtapes, reprendre: scene.redimensionner };
  }

  gsap.registerPlugin(ScrollTrigger);
  const avancement = { t: 0 };
  gsap.to(avancement, {
    t: FIN,
    ease: 'none',
    scrollTrigger: {
      trigger: piste,
      start: 'top top',
      end: 'bottom bottom',
      scrub: calme ? true : 1.1, // secondes de retard, pour un mouvement souple
    },
  });

  const mesurer = surveillerFluidite(scene.reduireQualite);
  gsap.ticker.add((temps, duree) => {
    // inutile de calculer la 3D quand on lit la suite du site
    const estVisible = piste.getBoundingClientRect().bottom > 0;
    if (document.hidden || !estVisible) return;
    afficher(avancement.t, calme ? 3 : temps);
    mesurer(duree);
  });

  return {
    actualiser: textes.relireEtapes,
    reprendre() {
      scene.redimensionner();
      ScrollTrigger.refresh();
    },
  };
}
