/**
 * @file La piste de décollage : sol, marquages et feux de bord.
 */
import * as THREE from 'three';
import { CYAN, GLACE, ORANGE } from '../matieres/couleurs.js';
import pisteVert from '../shaders/piste.vert.glsl?raw';
import pisteFrag from '../shaders/piste.frag.glsl?raw';
import feuxVert from '../shaders/feux-piste.vert.glsl?raw';
import feuxFrag from '../shaders/feux-piste.frag.glsl?raw';
import { creerHorizon } from './horizon.js';

const DEMI_PISTE = 14; // demi-largeur, en mètres

/**
 * Sol légèrement transparent : il laisse voir l'avion miroir placé dessous,
 * ce qui donne l'effet d'une piste mouillée.
 * @param {object} uniformes
 * @returns {THREE.Mesh}
 */
function creerSol(uniformes) {
  const sol = new THREE.Mesh(
    new THREE.PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      defines: { DEMI_PISTE: DEMI_PISTE.toFixed(1) },
      uniforms: uniformes,
      vertexShader: pisteVert,
      fragmentShader: pisteFrag,
    }),
  );
  sol.renderOrder = -5;
  sol.frustumCulled = false;
  return sol;
}

/**
 * Feux de bord de piste, puis barre de feux verts au seuil.
 * @param {object} uniformes
 * @returns {THREE.Points}
 */
function creerFeux(uniformes) {
  const positions = [];
  const couleurs = []; // 0 = glace, 1 = vert
  for (let z = -40; z <= 1000; z += 13) {
    for (const cote of [1, -1]) {
      positions.push(cote * (DEMI_PISTE + 0.7), 0.35, z);
      couleurs.push(0);
    }
  }
  for (let x = -13; x <= 13; x += 2) {
    positions.push(x, 0.25, -42);
    couleurs.push(1);
  }
  const geometrie = new THREE.BufferGeometry();
  geometrie.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometrie.setAttribute('aC', new THREE.Float32BufferAttribute(couleurs, 1));
  const feux = new THREE.Points(
    geometrie,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: uniformes,
      vertexShader: feuxVert,
      fragmentShader: feuxFrag,
    }),
  );
  feux.frustumCulled = false;
  feux.renderOrder = 2;
  return feux;
}

/**
 * Crée la piste et son horizon.
 * @param {object} partage uniformes communs à toute la scène
 * @returns {{groupe: THREE.Group, uniformes: object, horizon: THREE.Group}}
 */
export function creerPiste(partage) {
  const uniformes = {
    ...partage,
    uAllume: { value: 0 },
    uAlpha: { value: 0 },
    uAvion: { value: new THREE.Vector3() },
    uCoul: { value: CYAN },
    uGlace: { value: GLACE },
    uOrange: { value: ORANGE },
  };
  const horizon = creerHorizon(uniformes);
  const groupe = new THREE.Group();
  groupe.add(creerSol(uniformes), creerFeux(uniformes), horizon);
  return { groupe, uniformes, horizon };
}
