/**
 * @file Bouclier hexagonal qui entoure l'avion pendant le verrouillage.
 */
import * as THREE from 'three';
import { CYAN, GLACE } from '../matieres/couleurs.js';
import vertexShader from '../shaders/bouclier.vert.glsl?raw';
import fragmentShader from '../shaders/bouclier.frag.glsl?raw';

/** Demi-axes du bouclier, en mètres. */
export const RAYONS = new THREE.Vector3(8.6, 5.6, 10.6);

const DETAIL = 8; // finesse du maillage

/**
 * Regroupe les triangles d'une sphère géodésique autour de leurs sommets.
 * Relier les centres des triangles voisins d'un sommet dessine un hexagone.
 * @returns {{sommet: THREE.Vector3, centres: THREE.Vector3[]}[]}
 */
function creerCellules() {
  const sphere = new THREE.IcosahedronGeometry(1, DETAIL).attributes.position;
  const cellules = new Map();
  for (let i = 0; i < sphere.count; i += 3) {
    const centre = new THREE.Vector3();
    const voisines = [0, 1, 2].map((k) => {
      const sommet = new THREE.Vector3().fromBufferAttribute(sphere, i + k).normalize();
      centre.add(sommet);
      // les sommets confondus ont la même clé, malgré les erreurs d'arrondi
      const cle = sommet
        .toArray()
        .map((x) => Math.round(x * 1e4) + 0)
        .join();
      if (!cellules.has(cle)) cellules.set(cle, { sommet, centres: [] });
      return cellules.get(cle);
    });
    centre.normalize();
    voisines.forEach((cellule) => cellule.centres.push(centre));
  }
  return [...cellules.values()];
}

/**
 * Range les centres d'une cellule dans l'ordre, en tournant autour du sommet.
 * @param {{sommet: THREE.Vector3, centres: THREE.Vector3[]}} cellule
 * @returns {THREE.Vector3[]}
 */
function ordonnerCentres({ sommet, centres }) {
  const axeX = new THREE.Vector3(0.31, 0.9, 0.2).cross(sommet).normalize();
  const axeY = new THREE.Vector3().crossVectors(sommet, axeX);
  const angle = (point) => Math.atan2(point.dot(axeY), point.dot(axeX));
  return [...centres].sort((a, b) => angle(a) - angle(b));
}

/**
 * @returns {THREE.BufferGeometry}
 */
function creerGeometrie() {
  const positions = [];
  const centres = [];
  const bords = []; // 1 au centre de la cellule, 0 sur son contour
  for (const cellule of creerCellules()) {
    const sommet = cellule.sommet.toArray();
    const contour = ordonnerCentres(cellule);
    contour.forEach((point, i) => {
      const suivant = contour[(i + 1) % contour.length];
      positions.push(...sommet, ...point.toArray(), ...suivant.toArray());
      centres.push(...sommet, ...sommet, ...sommet);
      bords.push(1, 0, 0);
    });
  }
  const geometrie = new THREE.BufferGeometry();
  geometrie.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometrie.setAttribute('aCentre', new THREE.Float32BufferAttribute(centres, 3));
  geometrie.setAttribute('aBord', new THREE.Float32BufferAttribute(bords, 1));
  return geometrie;
}

/**
 * Crée le bouclier.
 * @param {object} partage uniformes communs à toute la scène
 * @param {THREE.Vector4[]} ondes une onde par cadenas : direction (x, y, z) et avancement (w)
 * @returns {THREE.Mesh}
 */
export function creerBouclier(partage, ondes) {
  const matiere = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      ...partage,
      uAlpha: { value: 1 },
      uOndes: { value: ondes },
      uCoul: { value: CYAN },
      uGlace: { value: GLACE },
    },
    vertexShader,
    fragmentShader,
  });
  const bouclier = new THREE.Mesh(creerGeometrie(), matiere);
  bouclier.frustumCulled = false;
  bouclier.renderOrder = 5;
  return bouclier;
}
