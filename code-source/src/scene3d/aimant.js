/**
 * @file L'aimant : sur la première page, les neurones proches de la souris
 * sont attirés vers elle. Ce fichier calcule la position et la force de
 * l'aimant ; le déplacement de chaque neurone se fait dans shaders/aimant.glsl.
 */
import { borner } from './outils/maths.js';

const VITESSE_SUIVI = 11; // plus c'est grand, plus l'aimant colle à la souris
const RAIDEUR = 60; // ressort qui fait apparaître et relâche l'attraction
const AMORTISSEMENT = 9; // assez faible pour un léger rebond au relâchement

/**
 * Crée l'aimant.
 * @param {THREE.Vector3} uniforme reçoit x, y (souris à l'écran) et z (force)
 * @returns {{deplacer: (x: number, y: number) => void, relacher: () => void,
 *   animer: (temps: number, visibilite: number) => void}}
 */
export function creerAimant(uniforme) {
  const souris = { x: 0, y: 0, presente: false };
  let force = 0;
  let vitesse = 0;
  let tempsPrecedent = 0;

  return {
    /** Suit la souris. Coordonnées de -1 à 1, y vers le haut. */
    deplacer(x, y) {
      // à l'entrée de la souris, l'aimant apparaît sur place au lieu de traverser l'écran
      if (!souris.presente && Math.abs(force) < 0.05) uniforme.set(x, y, 0);
      Object.assign(souris, { x, y, presente: true });
    },

    /** La souris a quitté la page : les neurones reprennent leur place. */
    relacher() {
      souris.presente = false;
    },

    /**
     * @param {number} temps en secondes
     * @param {number} visibilite de 1 (première page) à 0 (l'avion se forme)
     */
    animer(temps, visibilite) {
      const duree = borner(temps - tempsPrecedent, 0, 0.05);
      tempsPrecedent = temps;
      const suivi = 1 - Math.exp(-duree * VITESSE_SUIVI);
      uniforme.x += (souris.x - uniforme.x) * suivi;
      uniforme.y += (souris.y - uniforme.y) * suivi;

      const cible = souris.presente ? 1 : 0;
      vitesse += ((cible - force) * RAIDEUR - vitesse * AMORTISSEMENT) * duree;
      force += vitesse * duree;
      const auRepos = Math.abs(force) < 0.001 && Math.abs(vitesse) < 0.001;
      uniforme.z = auRepos ? 0 : force * visibilite;
    },
  };
}
