/**
 * @file La protection des données : quatre cadenas se ferment l'un après
 * l'autre, et chacun déploie une partie du bouclier.
 */
import * as THREE from 'three';
import { adoucir } from '../outils/maths.js';
import { creerBouclier, RAYONS } from './bouclier.js';
import { creerCadenas } from './cadenas.js';

/** Place de chaque cadenas autour de l'avion. */
const DIRECTIONS = [
  [0.5, 0.66, 0.6],
  [0.62, 0.62, -0.55],
  [0.72, -0.55, 0.62],
  [0.78, -0.5, -0.5],
].map((direction) => new THREE.Vector3(...direction).normalize());

/**
 * Avancement du mouvement d'un cadenas à l'instant t. Il arrive ouvert, son
 * anse pivote au-dessus du trou, puis descend s'enclencher.
 * @param {number} rang de 0 à 3
 * @param {number} t
 * @returns {{arrivee: number, pivot: number, fermeture: number, onde: number}} de 0 à 1
 */
function lireMouvement(rang, t) {
  const debutArrivee = 3.85 + rang * 0.07;
  const debutPivot = 4.5 + rang * 0.19;
  return {
    arrivee: adoucir(debutArrivee, debutArrivee + 0.5, t),
    pivot: adoucir(debutPivot, debutPivot + 0.2, t),
    fermeture: adoucir(debutPivot + 0.19, debutPivot + 0.28, t),
    onde: adoucir(debutPivot + 0.25, debutPivot + 1.1, t),
  };
}

/**
 * Crée les cadenas et le bouclier.
 * @param {object} partage uniformes communs à toute la scène
 * @returns {{groupe: THREE.Group,
 *   animer: (t: number, camera: THREE.Camera, temps: number) => void}}
 */
export function creerVerrouillage(partage) {
  const ondes = DIRECTIONS.map(() => new THREE.Vector4());
  const bouclier = creerBouclier(partage, ondes);
  const cadenas = DIRECTIONS.map(() => creerCadenas(partage));
  const places = DIRECTIONS.map((d) => d.clone().multiply(RAYONS).multiplyScalar(1.04));

  const groupe = new THREE.Group();
  groupe.add(bouclier, ...cadenas.map((c) => c.groupe));

  /**
   * @param {number} rang
   * @param {number} t
   * @param {number} sortie de 0 à 1, quand la protection se fond dans l'avion
   * @param {THREE.Camera} camera
   * @param {number} temps
   */
  function animerCadenas(rang, t, sortie, camera, temps) {
    const { groupe: objet, anse, lignes, matiere } = cadenas[rang];
    const { arrivee, pivot, fermeture, onde } = lireMouvement(rang, t);
    const choc = Math.sin(fermeture * Math.PI); // éclat bref au moment de l'enclenchement
    const { x, y, z } = DIRECTIONS[rang];
    ondes[rang].set(x, y, z, onde * 1.9);

    objet.visible = arrivee > 0.001 && sortie < 0.9;
    objet.position
      .copy(places[rang])
      .multiplyScalar((1 + (1 - arrivee) * 1.6) * (1 - sortie * 0.45));
    objet.quaternion.copy(camera.quaternion);
    objet.rotateY(Math.sin(temps * 0.5 + rang * 2) * 0.3 + (1 - arrivee) * 3);
    objet.scale.setScalar(1.1 * (0.3 + 0.7 * arrivee) * (1 - sortie) * (1 + choc * 0.12) + 0.001);
    anse.position.y = 0.42 * (1 - fermeture);
    anse.rotation.y = -2.3 * (1 - pivot);
    lignes.material.uniforms.uAlpha.value =
      (0.55 + fermeture * 0.5 + choc * 0.9) * (1 - sortie) ** 2;
    matiere.uniforms.uLueur.value = 1 + choc * 0.8;
  }

  /**
   * Place les cadenas et le bouclier.
   * @param {number} t avancement dans le scénario
   * @param {THREE.Camera} camera les cadenas lui font toujours face
   * @param {number} temps en secondes
   */
  function animer(t, camera, temps) {
    const sortie = adoucir(5.75, 6.25, t);
    groupe.visible = t > 3.8 && sortie < 1;
    if (!groupe.visible) return;
    bouclier.scale.copy(RAYONS).multiplyScalar(1 - sortie * 0.3);
    bouclier.material.uniforms.uAlpha.value = 1 - sortie;
    cadenas.forEach((_, rang) => animerCadenas(rang, t, sortie, camera, temps));
  }

  return { groupe, animer };
}
