/**
 * @file Train d'atterrissage : jambes et roues.
 */
import * as THREE from 'three';
import { CENTRE, placer } from './cotes.js';
import { assembler } from './surfaces.js';

/**
 * Tige cylindrique entre deux points.
 * @param {THREE.Vector3} depart
 * @param {THREE.Vector3} arrivee
 * @param {number} rayon
 * @returns {THREE.BufferGeometry}
 */
function creerJambe(depart, arrivee, rayon) {
  const axe = arrivee.clone().sub(depart);
  const milieu = depart.clone().add(arrivee).multiplyScalar(0.5);
  const orientation = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    axe.clone().normalize(),
  );
  return new THREE.CylinderGeometry(rayon, rayon, axe.length(), 10)
    .applyQuaternion(orientation)
    .translate(milieu.x, milieu.y, milieu.z);
}

/**
 * @param {number} x
 * @param {number} y
 * @param {number} s distance depuis le nez
 * @param {number} rayon
 * @param {number} largeur
 * @returns {THREE.BufferGeometry}
 */
function creerRoue(x, y, s, rayon, largeur) {
  return new THREE.CylinderGeometry(rayon, rayon, largeur, 28)
    .rotateZ(Math.PI / 2)
    .translate(x, y, CENTRE - s);
}

/**
 * @returns {THREE.BufferGeometry} les trois jambes et leurs roues
 */
export function creerTrain() {
  const pieces = [
    // train avant : jambe, contrefiche et roue double
    creerJambe(placer(0, -0.8, 4.35), placer(0, -1.82, 4.6), 0.07),
    creerJambe(placer(0, -0.85, 5.1), placer(0, -1.4, 4.5), 0.04),
    creerRoue(0.17, -1.82, 4.6, 0.28, 0.14),
    creerRoue(-0.17, -1.82, 4.6, 0.28, 0.14),
  ];
  for (const cote of [1, -1]) {
    pieces.push(
      creerJambe(placer(cote * 0.95, -0.7, 9.6), placer(cote * 1.3, -1.7, 9.8), 0.09),
      creerJambe(placer(cote * 0.6, -0.8, 9.1), placer(cote * 1.2, -1.4, 9.7), 0.05),
      creerRoue(cote * 1.45, -1.7, 9.8, 0.4, 0.24),
    );
  }
  // la grille lumineuse suit le déroulé des cylindres
  for (const piece of pieces) {
    const grille = Array.from(piece.attributes.uv.array, (x, i) => (i % 2 ? x : x * 8));
    piece.setAttribute('aGrille', new THREE.Float32BufferAttribute(grille, 2));
  }
  return assembler(pieces);
}
