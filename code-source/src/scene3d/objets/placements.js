/**
 * @file Choisit la place des neurones : dans le réseau, puis sur l'avion.
 */
import * as THREE from 'three';

const NOMBRE_NEURONES = 260;
const ECART_MINIMAL = 2.6; // entre deux neurones

/** @typedef {() => number} Hasard générateur de nombres entre 0 et 1 */

/**
 * Vecteur aléatoire, chaque composante entre -0,5 et 0,5.
 * @param {Hasard} hasard
 * @returns {THREE.Vector3}
 */
export function vecteurAleatoire(hasard) {
  return new THREE.Vector3(hasard() - 0.5, hasard() - 0.5, hasard() - 0.5);
}

/**
 * Répartit les neurones autour du nom : le centre et le bas restent dégagés.
 * @param {Hasard} hasard
 * @returns {THREE.Vector3[]}
 */
export function repartirNeurones(hasard) {
  const neurones = [];
  while (neurones.length < NOMBRE_NEURONES) {
    const point = new THREE.Vector3(
      (hasard() * 2 - 1) * 30,
      (hasard() * 2 - 1) * 16,
      -26 + hasard() * 38,
    );
    // position apparente à l'écran, la caméra étant à 40 m
    const perspective = 40 / (40 - point.z);
    const x = point.x * perspective;
    const y = point.y * perspective;
    const surLeNom = Math.hypot(x / 15, y / 5.6) < 1;
    const surLIndication = Math.hypot(x / 5.5, (y + 11.5) / 2.6) < 1;
    if (surLeNom || surLIndication) continue;
    if (neurones.some((autre) => autre.distanceTo(point) < ECART_MINIMAL)) continue;
    neurones.push(point);
  }
  return neurones;
}

/**
 * Tire des points au hasard sur la coque, en proportion de la surface de
 * chaque triangle : la densité est ainsi la même partout.
 * @param {THREE.BufferGeometry} coque
 * @param {number} nombre
 * @param {Hasard} hasard
 * @returns {THREE.Vector3[]}
 */
export function tirerPointsSurCoque(coque, nombre, hasard) {
  const positions = coque.attributes.position;
  const sommets = coque.index.array;
  const [a, b, c, ab, ac] = Array.from({ length: 5 }, () => new THREE.Vector3());
  const lireTriangle = (t) => {
    a.fromBufferAttribute(positions, sommets[t * 3]);
    b.fromBufferAttribute(positions, sommets[t * 3 + 1]);
    c.fromBufferAttribute(positions, sommets[t * 3 + 2]);
    ab.subVectors(b, a);
    ac.subVectors(c, a);
  };

  const airesCumulees = new Float32Array(sommets.length / 3);
  let total = 0;
  for (let t = 0; t < airesCumulees.length; t++) {
    lireTriangle(t);
    total += ab.cross(ac).length();
    airesCumulees[t] = total;
  }

  return Array.from({ length: nombre }, () => {
    // recherche par dichotomie du triangle tiré
    const cible = hasard() * total;
    let bas = 0;
    let haut = airesCumulees.length - 1;
    while (bas < haut) {
      const milieu = (bas + haut) >> 1;
      if (airesCumulees[milieu] < cible) bas = milieu + 1;
      else haut = milieu;
    }
    lireTriangle(bas);
    let u = hasard();
    let v = hasard();
    if (u + v > 1) {
      u = 1 - u;
      v = 1 - v;
    }
    return a.clone().addScaledVector(ab, u).addScaledVector(ac, v);
  });
}

/**
 * Points régulièrement espacés sur les lignes de force de l'avion.
 * @param {import('../avion/lignes-de-force.js').LigneDeForce[]} lignesDeForce
 * @returns {THREE.Vector3[]}
 */
export function placerPointsSurLignes(lignesDeForce) {
  return lignesDeForce.flatMap(({ points }) => {
    const courbe = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0);
    const nombre = Math.max(2, Math.round(courbe.getLength() * 1.6));
    return Array.from({ length: nombre + 1 }, (_, i) => courbe.getPoint(i / nombre));
  });
}

/**
 * Cherche le point dont la distance à l'origine est la plus proche d'1,6 m.
 * @param {THREE.Vector3[]} points
 * @param {THREE.Vector3} origine
 * @returns {THREE.Vector3}
 */
export function trouverPointAMoyenneDistance(points, origine) {
  const erreur = (point) => Math.abs(point.distanceTo(origine) - 1.6);
  return points.reduce(
    (meilleur, point) =>
      point.distanceTo(origine) > 0.6 && erreur(point) < erreur(meilleur) ? point : meilleur,
    points[0],
  );
}
