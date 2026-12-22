/**
 * @file Flammes de postcombustion : deux cônes par réacteur, un large et un vif.
 */
import * as THREE from 'three';
import { TUYERES } from '../avion/cotes.js';
import { ORANGE } from '../matieres/couleurs.js';
import vertexShader from '../shaders/flammes.vert.glsl?raw';
import fragmentShader from '../shaders/flammes.frag.glsl?raw';

const CONES = [
  { rayon: 0.4, force: 1 },
  { rayon: 0.24, force: 2 },
];

/**
 * Crée les flammes. L'uniforme partagé uFeu règle leur puissance.
 * @param {object} partage uniformes communs à toute la scène
 * @returns {THREE.Group}
 */
export function creerFlammes(partage) {
  const cylindre = new THREE.CylinderGeometry(1, 1, 1, 32, 40, true)
    .rotateX(-Math.PI / 2)
    .translate(0, 0, -0.5);
  const groupe = new THREE.Group();
  for (const { rayon, force } of CONES) {
    const matiere = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        ...partage,
        uR: { value: rayon },
        uForce: { value: force },
        uOrange: { value: ORANGE },
      },
      vertexShader,
      fragmentShader,
    });
    for (const cote of [1, -1]) {
      const flamme = new THREE.Mesh(cylindre, matiere);
      flamme.position.set(cote * TUYERES.x, TUYERES.y, TUYERES.z + 0.35);
      flamme.renderOrder = 6;
      groupe.add(flamme);
    }
  }
  return groupe;
}
