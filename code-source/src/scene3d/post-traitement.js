/**
 * @file Traitement de l'image finale : halo lumineux, vignette, conversion des
 * couleurs et grain.
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import vertexShader from './shaders/image-finale.vert.glsl?raw';
import fragmentShader from './shaders/image-finale.frag.glsl?raw';

/**
 * Prépare la chaîne de traitement.
 * @param {THREE.WebGLRenderer} rendu
 * @param {THREE.Scene} scene
 * @param {THREE.Camera} camera
 * @param {object} partage uniformes communs à toute la scène
 * @returns {{dessiner: () => void, reglerHalo: (force: number) => void,
 *   redimensionner: (largeur: number, hauteur: number, densite: number) => void}}
 */
export function creerPostTraitement(rendu, scene, camera, partage) {
  // image intermédiaire précise (16 bits) et aux contours lissés (4 échantillons)
  const cible = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
  const chaine = new EffectComposer(rendu, cible);
  const halo = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.3, 0.45, 0.45);
  chaine.addPass(new RenderPass(scene, camera));
  chaine.addPass(halo);
  chaine.addPass(
    new ShaderPass({
      uniforms: { tDiffuse: { value: null }, uTime: partage.uTime },
      vertexShader,
      fragmentShader,
    }),
  );

  return {
    dessiner: () => chaine.render(),
    reglerHalo(force) {
      halo.strength = force;
    },
    redimensionner(largeur, hauteur, densite) {
      chaine.setPixelRatio(densite);
      chaine.setSize(largeur, hauteur);
      halo.setSize((largeur * densite) / 2, (hauteur * densite) / 2);
    },
  };
}
