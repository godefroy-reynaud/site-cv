/**
 * @file L'aimant : sur la première page, chaque neurone assez proche de la
 * souris est attiré vers elle. Un ressort relie chaque neurone à sa place ; il
 * a son propre caractère, donc sa propre vitesse. Les déplacements calculés ici
 * sont lus par shaders/deplacement.glsl, qui fait suivre les connexions.
 */
import * as THREE from 'three';
import { creerHasard } from './outils/hasard.js';
import { borner, melanger } from './outils/maths.js';

// Distances à l'écran, en demi-hauteurs d'écran. Chaque neurone tire ses
// réglages au hasard entre les deux valeurs.
const PORTEE = [0.35, 0.65]; // distance à partir de laquelle il sent la souris
const ATTIRANCE = [0.55, 1]; // part du chemin parcourue tout près de la souris
const DISTANCE_ARRET = [0.03, 0.13]; // il s'arrête avant la souris, pour éviter les amas
const RAIDEUR = [5, 60]; // plus c'est grand, plus il réagit vite
const REBOND = [0.45, 0.8]; // 1 : aucun rebond ; plus c'est petit, plus il oscille

/** Sous cette vitesse et cet écart, en mètres, un neurone est considéré immobile. */
const REPOS = 0.0005;

/**
 * Un neurone et son ressort.
 * @typedef {object} Neurone
 * @property {THREE.Vector3} place sa place dans le réseau
 * @property {THREE.Vector3} ecart son déplacement par rapport à cette place
 * @property {THREE.Vector3} vitesse
 * @property {number} portee
 * @property {number} attirance
 * @property {number} arret
 * @property {number} raideur
 * @property {number} amortissement
 */

/**
 * Donne à chaque neurone un caractère différent.
 * @param {THREE.Vector3[]} places
 * @returns {Neurone[]}
 */
function creerNeurones(places) {
  const hasard = creerHasard(23);
  const tirer = ([min, max]) => melanger(min, max, hasard());
  return places.map((place) => {
    const raideur = tirer(RAIDEUR);
    return {
      place,
      ecart: new THREE.Vector3(),
      vitesse: new THREE.Vector3(),
      portee: tirer(PORTEE),
      attirance: tirer(ATTIRANCE),
      arret: tirer(DISTANCE_ARRET),
      raideur,
      amortissement: 2 * Math.sqrt(raideur) * tirer(REBOND),
    };
  });
}

/**
 * @param {THREE.Vector3} vecteur
 * @returns {boolean} vrai si le vecteur est trop petit pour se voir
 */
function estNul(vecteur) {
  return vecteur.lengthSq() < REPOS * REPOS;
}

/**
 * Crée l'aimant.
 * @param {object} reseau voir objets/reseau.js
 * @param {THREE.Vector3[]} reseau.neurones place de chaque neurone
 * @param {THREE.DataTexture} reseau.deplacements reçoit l'écart de chaque neurone
 * @param {THREE.Group} reseau.groupe
 * @returns {{deplacer: (x: number, y: number) => void, relacher: () => void,
 *   animer: (temps: number, visibilite: number, camera: THREE.PerspectiveCamera) => void}}
 */
export function creerAimant({ neurones: places, deplacements, groupe }) {
  const neurones = creerNeurones(places);
  const souris = { x: 0, y: 0, presente: false };
  let tempsPrecedent = 0;

  // objets réutilisés à chaque image, pour ne pas solliciter la mémoire
  const versCamera = new THREE.Matrix4();
  const versReseau = new THREE.Matrix3();
  const position = new THREE.Vector3();
  const cible = new THREE.Vector3();

  /**
   * Place d'un neurone vue par la caméra, avec le flottement du réseau
   * (le même calcul que dans shaders/neurones.vert.glsl).
   */
  function placerDevantCamera({ place: { x, y, z } }, temps) {
    const flotter = (valeur) => 0.35 * Math.sin(temps * 0.5 + valeur * 0.7);
    return position.set(x + flotter(y), y + flotter(z), z + flotter(x)).applyMatrix4(versCamera);
  }

  /** Calcule où la souris attire un neurone, sous forme d'écart à sa place. */
  function viser(neurone, temps, visibilite, camera) {
    cible.set(0, 0, 0);
    if (!souris.presente || visibilite === 0) return;
    const vue = placerDevantCamera(neurone, temps);
    if (vue.z > -camera.near) return; // derrière la caméra

    // distance entre la souris et le neurone, à la profondeur de celui-ci
    const echelle = -vue.z / camera.projectionMatrix.elements[5]; // mètres par demi-hauteur
    const x = souris.x * camera.aspect - vue.x / echelle;
    const y = souris.y - vue.y / echelle;
    const distance = Math.hypot(x, y);
    if (distance >= neurone.portee || distance <= neurone.arret) return;

    const proximite = 1 - (distance / neurone.portee) ** 2;
    const chemin = (distance - neurone.arret) * proximite * neurone.attirance * visibilite;
    cible.set(x, y, 0).multiplyScalar((chemin / distance) * echelle);
    cible.applyMatrix3(versReseau);
  }

  /** Fait avancer le ressort d'un neurone vers sa cible. */
  function tirer({ ecart, vitesse, raideur, amortissement }, duree) {
    vitesse.addScaledVector(cible.sub(ecart), raideur * duree);
    vitesse.divideScalar(1 + amortissement * duree);
    ecart.addScaledVector(vitesse, duree);
  }

  return {
    /** Suit la souris. Coordonnées de -1 à 1, y vers le haut. */
    deplacer(x, y) {
      Object.assign(souris, { x, y, presente: true });
    },

    /** La souris a quitté la page : les neurones reprennent leur place. */
    relacher() {
      souris.presente = false;
    },

    /**
     * Déplace chaque neurone. À appeler une fois la caméra en place.
     * @param {number} temps en secondes
     * @param {number} visibilite de 1 (première page) à 0 (l'avion se forme)
     * @param {THREE.PerspectiveCamera} camera
     */
    animer(temps, visibilite, camera) {
      const duree = borner(temps - tempsPrecedent, 0, 0.05);
      tempsPrecedent = temps;
      groupe.updateWorldMatrix(true, false);
      versCamera.multiplyMatrices(camera.matrixWorldInverse, groupe.matrixWorld);
      versReseau.setFromMatrix4(versCamera).invert();

      let enMouvement = false;
      neurones.forEach((neurone, i) => {
        const { ecart, vitesse } = neurone;
        viser(neurone, temps, visibilite, camera);
        if (estNul(cible) && estNul(ecart) && estNul(vitesse)) return;
        tirer(neurone, duree);
        ecart.toArray(deplacements.image.data, i * 4);
        enMouvement = true;
      });
      deplacements.needsUpdate = enMouvement;
    },
  };
}
