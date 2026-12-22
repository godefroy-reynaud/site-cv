/**
 * @file Matière holographique des surfaces pleines (avion et cadenas).
 */
import * as THREE from 'three';
import vertexShader from '../shaders/coque.vert.glsl?raw';
import fragmentShader from '../shaders/coque.frag.glsl?raw';
import { CYAN, GLACE, ORANGE } from './couleurs.js';

/**
 * Crée la matière. L'uniforme partagé uForme règle son apparition :
 * 0 = invisible, 1 = complète, du nez vers les tuyères.
 * @param {object} partage uniformes communs à toute la scène
 * @param {object} [options]
 * @param {number} [options.fond] couleur de fond, en hexadécimal
 * @param {number} [options.trame] intensité de la grille lumineuse
 * @param {number} [options.lueur] intensité des bords et des reflets
 * @param {number} [options.plat] 1 pour un intérieur sombre, sans relief
 * @returns {THREE.ShaderMaterial}
 */
export function creerMatiereCoque(
  partage,
  { fond = 0x020916, trame = 1, lueur = 1, plat = 0 } = {},
) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      ...partage,
      uFond: { value: new THREE.Color(fond) },
      uCyan: { value: CYAN },
      uGlace: { value: GLACE },
      uOrange: { value: ORANGE },
      uTrame: { value: trame },
      uLueur: { value: lueur },
      uPlat: { value: plat },
    },
    vertexShader,
    fragmentShader,
  });
}

/**
 * Donne à une géométrie une grille vide : la matière y sera unie.
 * @param {THREE.BufferGeometry} geometrie
 */
export function ajouterGrilleVide(geometrie) {
  const grille = new Float32Array(geometrie.attributes.position.count * 2).fill(0.5);
  geometrie.setAttribute('aGrille', new THREE.Float32BufferAttribute(grille, 2));
}
