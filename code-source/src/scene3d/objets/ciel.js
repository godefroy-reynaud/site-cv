/**
 * @file Le ciel : un dôme bleu nuit et des étoiles.
 */
import * as THREE from 'three';
import { creerHasard } from '../outils/hasard.js';
import { TOUR } from '../outils/maths.js';
import cielVert from '../shaders/ciel.vert.glsl?raw';
import cielFrag from '../shaders/ciel.frag.glsl?raw';
import etoilesVert from '../shaders/etoiles.vert.glsl?raw';
import etoilesFrag from '../shaders/etoiles.frag.glsl?raw';

const NOMBRE_ETOILES = 1500;
const DISTANCE_ETOILES = 2500;

/**
 * @param {object} partage
 * @returns {THREE.Mesh}
 */
function creerDome(partage) {
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(3000, 32, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      depthTest: false,
      uniforms: { ...partage, uSol: { value: 0 } },
      vertexShader: cielVert,
      fragmentShader: cielFrag,
    }),
  );
  dome.renderOrder = -20;
  return dome;
}

/**
 * @param {object} partage
 * @returns {THREE.Points}
 */
function creerEtoiles(partage) {
  const hasard = creerHasard(3);
  const positions = new Float32Array(NOMBRE_ETOILES * 3);
  const graines = new Float32Array(NOMBRE_ETOILES);
  for (let i = 0; i < NOMBRE_ETOILES; i++) {
    const y = hasard() * 1.7 - 0.7;
    const angle = hasard() * TOUR;
    const rayon = Math.sqrt(Math.max(0, 1 - y * y));
    positions.set(
      [Math.cos(angle) * rayon, y, Math.sin(angle) * rayon].map((x) => x * DISTANCE_ETOILES),
      i * 3,
    );
    graines[i] = hasard();
  }
  const geometrie = new THREE.BufferGeometry();
  geometrie.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometrie.setAttribute('aS', new THREE.BufferAttribute(graines, 1));
  const etoiles = new THREE.Points(
    geometrie,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { ...partage },
      vertexShader: etoilesVert,
      fragmentShader: etoilesFrag,
    }),
  );
  etoiles.frustumCulled = false;
  etoiles.renderOrder = -19;
  return etoiles;
}

/**
 * Crée le ciel.
 * @param {object} partage uniformes communs à toute la scène
 * @returns {{groupe: THREE.Group, dome: THREE.Mesh}}
 */
export function creerCiel(partage) {
  const dome = creerDome(partage);
  const groupe = new THREE.Group();
  groupe.add(dome, creerEtoiles(partage));
  return { groupe, dome };
}
