/**
 * @file Montagnes en fil lumineux, à l'horizon de la piste.
 */
import * as THREE from 'three';
import { creerHasard } from '../outils/hasard.js';
import { TOUR } from '../outils/maths.js';
import vertexShader from '../shaders/horizon.vert.glsl?raw';
import fragmentShader from '../shaders/horizon.frag.glsl?raw';

/** Deux chaînes de montagnes, la plus lointaine d'abord (distances en mètres). */
const CHAINES = [
  { rayon: 1500, hauteur: 150, force: 0.35 },
  { rayon: 1100, hauteur: 85, force: 0.6 },
];
const NOMBRE_POINTS = 220;
/** Un relief réaliste est une somme d'ondes, des plus larges aux plus fines. */
const FREQUENCES = [3, 7, 13, 29, 53, 80];

/**
 * @param {number} rayon
 * @param {number} hauteurMax
 * @param {() => number} hasard
 * @returns {THREE.BufferGeometry}
 */
function creerRelief(rayon, hauteurMax, hasard) {
  const decalages = FREQUENCES.map(() => hasard() * 6.28);
  const hauteurEn = (angle) =>
    FREQUENCES.reduce(
      (somme, frequence, i) =>
        somme + Math.abs(Math.sin(angle * frequence * 0.5 + decalages[i])) / (1 + i * 0.9),
      0,
    ) *
    hauteurMax *
    0.42;

  const positions = [];
  const bords = []; // distance sous la crête, hauteur de la crête
  const triangles = [];
  for (let i = 0; i <= NOMBRE_POINTS; i++) {
    const angle = (i / NOMBRE_POINTS) * TOUR;
    // le dernier point reprend la hauteur du premier, pour fermer le cercle
    const hauteur = i === NOMBRE_POINTS ? positions[1] : hauteurEn(angle);
    const x = Math.cos(angle) * rayon;
    const z = Math.sin(angle) * rayon;
    positions.push(x, hauteur, z, x, -5, z);
    bords.push(0, hauteur, hauteur, hauteur);
    if (i < NOMBRE_POINTS) {
      const a = i * 2;
      triangles.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const geometrie = new THREE.BufferGeometry();
  geometrie.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometrie.setAttribute('aB', new THREE.Float32BufferAttribute(bords, 2));
  geometrie.setIndex(triangles);
  return geometrie;
}

/**
 * Crée l'horizon.
 * @param {object} uniformes ceux de la piste, pour apparaître en même temps qu'elle
 * @returns {THREE.Group}
 */
export function creerHorizon(uniformes) {
  const hasard = creerHasard(21);
  const horizon = new THREE.Group();
  CHAINES.forEach(({ rayon, hauteur, force }, rang) => {
    const chaine = new THREE.Mesh(
      creerRelief(rayon, hauteur, hasard),
      new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: false,
        uniforms: { ...uniformes, uForce: { value: force } },
        vertexShader,
        fragmentShader,
      }),
    );
    chaine.renderOrder = -10 + rang;
    chaine.frustumCulled = false;
    horizon.add(chaine);
  });
  return horizon;
}
