/**
 * @file Le réseau de neurones de la première page, qui se transforme en avion.
 * Chaque point et chaque connexion connaît deux places : l'une dans le réseau,
 * l'autre sur la peau du Rafale. Les shaders passent de l'une à l'autre.
 */
import * as THREE from 'three';
import { CYAN, GLACE } from '../matieres/couleurs.js';
import { creerLignes } from '../matieres/lignes.js';
import { creerHasard } from '../outils/hasard.js';
import {
  placerPointsSurLignes,
  repartirNeurones,
  tirerPointsSurCoque,
  trouverPointAMoyenneDistance,
  vecteurAleatoire,
} from './placements.js';
import aimant from '../shaders/aimant.glsl?raw';
import deplacement from '../shaders/deplacement.glsl?raw';
import vertexShader from '../shaders/neurones.vert.glsl?raw';
import fragmentShader from '../shaders/neurones.frag.glsl?raw';

/** @typedef {import('./placements.js').Hasard} Hasard */

/**
 * Une connexion entre deux neurones.
 * @typedef {object} Chemin
 * @property {THREE.QuadraticBezierCurve3} courbe
 * @property {[number, number]} lien numéros des deux neurones
 */

const POINTS_SUR_COQUE = 2300;
const VOISINS_MAX = 3;
const PORTEE_CONNEXION = 13;
const SEGMENTS_PAR_CONNEXION = 10;

/**
 * Relie chaque neurone à ses plus proches voisins par des courbes souples,
 * comme des axones.
 * @param {THREE.Vector3[]} neurones
 * @param {THREE.Vector3[]} surface places d'arrivée sur l'avion
 * @param {(point: THREE.Vector3) => number} calculerRetard
 * @param {Hasard} hasard
 * @returns {{segments: import('../matieres/lignes.js').Segment[],
 *   chemins: Chemin[]}}
 */
function relierNeurones(neurones, surface, calculerRetard, hasard) {
  const segments = [];
  const chemins = [];
  neurones.forEach((neurone, i) => {
    const voisins = neurones
      .map((autre, j) => ({ autre, j, distance: autre.distanceTo(neurone) }))
      .filter(({ j }) => j > i)
      .sort((x, y) => x.distance - y.distance)
      .slice(0, VOISINS_MAX)
      .filter(({ distance }) => distance <= PORTEE_CONNEXION);

    for (const { autre, j, distance } of voisins) {
      const milieu = neurone
        .clone()
        .add(autre)
        .multiplyScalar(0.5)
        .add(vecteurAleatoire(hasard).multiplyScalar(distance * 0.5));
      const courbe = new THREE.QuadraticBezierCurve3(neurone, milieu, autre);
      const lien = [i, j];
      chemins.push({ courbe, lien });

      const arriveeA = surface[(i * 37) % surface.length];
      const arriveeB = trouverPointAMoyenneDistance(surface, arriveeA);
      const graine = hasard();
      const force = 0.35 + hasard() * 0.65;
      const retard = calculerRetard(arriveeA);
      for (let k = 0; k < SEGMENTS_PAR_CONNEXION; k++) {
        const debut = k / SEGMENTS_PAR_CONNEXION;
        const fin = (k + 1) / SEGMENTS_PAR_CONNEXION;
        segments.push({
          a2: courbe.getPoint(debut),
          b2: courbe.getPoint(fin),
          lien,
          a: arriveeA.clone().lerp(arriveeB, debut),
          b: arriveeA.clone().lerp(arriveeB, fin),
          ta: debut,
          tb: fin,
          ra: retard,
          rb: retard,
          g: graine,
          f: force,
        });
      }
    }
  });
  return { segments, chemins };
}

/**
 * Une fois l'avion formé, relie les points voisins sur sa peau.
 * @param {THREE.Vector3[]} surface
 * @param {Hasard} hasard
 * @returns {import('../matieres/lignes.js').Segment[]}
 */
function relierPeau(surface, hasard) {
  const segments = [];
  surface.forEach((point, i) => {
    const proches = [];
    surface.forEach((autre, j) => {
      if (j === i) return;
      const distance = autre.distanceTo(point);
      if (distance < 0.95 && distance > 0.15) proches.push({ j, distance });
    });
    proches.sort((x, y) => x.distance - y.distance);
    for (const { j } of proches.slice(0, VOISINS_MAX)) {
      if (j > i || hasard() < 0.2) {
        segments.push({ a: point, b: surface[j], g: hasard(), f: 0.3 + hasard() * 0.7 });
      }
    }
  });
  return segments;
}

/**
 * Crée tous les points lumineux : les petits, semés le long des connexions,
 * puis les neurones.
 * @param {object} donnees
 * @param {THREE.Vector3[]} donnees.neurones
 * @param {THREE.Vector3[]} donnees.surface
 * @param {Chemin[]} donnees.chemins
 * @param {(point: THREE.Vector3) => number} donnees.calculerRetard
 * @param {object} partage uniformes communs à toute la scène
 * @param {Hasard} hasard
 * @returns {THREE.Points}
 */
function creerPoints({ neurones, surface, chemins, calculerRetard }, partage, hasard) {
  const total = surface.length + neurones.length;
  const arrivees = new Float32Array(total * 3);
  const departs = new Float32Array(total * 3);
  const infos = new Float32Array(total * 3); // taille, retard, graine
  const liens = new Float32Array(total * 3); // deux neurones, place entre eux

  const semerSurUnChemin = () => {
    const { courbe, lien } = chemins[Math.floor(hasard() * chemins.length)];
    const part = hasard();
    const decalage = vecteurAleatoire(hasard);
    const depart = courbe.getPoint(part).add(decalage.multiplyScalar(hasard() < 0.6 ? 0.5 : 4));
    return { depart, lien: [...lien, part] };
  };

  const placerNeurone = (numero) => ({ depart: neurones[numero], lien: [numero, numero, 0] });

  for (let i = 0; i < total; i++) {
    const estNeurone = i >= surface.length;
    const arrivee = surface[estNeurone ? (i * 53) % surface.length : i];
    const { depart, lien } = estNeurone ? placerNeurone(i - surface.length) : semerSurUnChemin();
    const taille = estNeurone ? 1 : 0.16 + hasard() * 0.2;
    arrivee.toArray(arrivees, i * 3);
    depart.toArray(departs, i * 3);
    liens.set(lien, i * 3);
    infos.set([taille, calculerRetard(arrivee), hasard()], i * 3);
  }

  const geometrie = new THREE.BufferGeometry();
  geometrie.setAttribute('position', new THREE.BufferAttribute(arrivees, 3));
  geometrie.setAttribute('aDeb', new THREE.BufferAttribute(departs, 3));
  geometrie.setAttribute('aInf', new THREE.BufferAttribute(infos, 3));
  geometrie.setAttribute('aLien', new THREE.BufferAttribute(liens, 3));
  const matiere = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      ...partage,
      uAlpha: { value: 1 },
      uCoul: { value: CYAN },
      uGlace: { value: GLACE },
    },
    vertexShader: aimant + deplacement + vertexShader,
    fragmentShader,
  });
  const points = new THREE.Points(geometrie, matiere);
  points.frustumCulled = false;
  return points;
}

/**
 * Crée le tableau, lu par les shaders, qui contient l'écart de chaque neurone à sa place.
 * @param {number} nombre de neurones
 * @returns {THREE.DataTexture} quatre valeurs par neurone : x, y, z et une inutilisée
 */
function creerDeplacements(nombre) {
  const valeurs = new Float32Array(nombre * 4);
  const texture = new THREE.DataTexture(valeurs, nombre, 1, THREE.RGBAFormat, THREE.FloatType);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Crée le réseau.
 * @param {{coque: THREE.BufferGeometry,
 *   lignesDeForce: import('../avion/lignes-de-force.js').LigneDeForce[]}} rafale
 * @param {object} partage uniformes communs à toute la scène
 * @returns {{groupe: THREE.Group, connexions: THREE.Mesh, peau: THREE.Mesh, points: THREE.Points,
 *   neurones: THREE.Vector3[], deplacements: THREE.DataTexture}}
 */
export function creerReseau({ coque, lignesDeForce }, partage) {
  const hasard = creerHasard(7);
  const neurones = repartirNeurones(hasard);
  const surface = [
    ...tirerPointsSurCoque(coque, POINTS_SUR_COQUE, hasard),
    ...placerPointsSurLignes(lignesDeForce),
  ];
  // l'avant de l'avion se forme en premier
  const calculerRetard = (point) => Math.min(1, ((7 - point.z) / 15) * 0.6 + hasard() * 0.4);

  const deplacements = creerDeplacements(neurones.length);
  partage.uDeplacements.value = deplacements;

  const { segments, chemins } = relierNeurones(neurones, surface, calculerRetard, hasard);
  const connexions = creerLignes(segments, partage, { epaisseur: 1.25, morph: true });
  const peau = creerLignes(relierPeau(surface, hasard), partage, {
    epaisseur: 1,
    effet: 'al *= smoothstep(0.0, 0.25, uForme * 1.3 - vG * 0.3);',
  });
  const points = creerPoints({ neurones, surface, chemins, calculerRetard }, partage, hasard);

  const groupe = new THREE.Group();
  groupe.add(connexions, peau, points);
  return { groupe, connexions, peau, points, neurones, deplacements };
}
