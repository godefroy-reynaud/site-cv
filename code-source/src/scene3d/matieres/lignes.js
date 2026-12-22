/**
 * @file Lignes lumineuses épaisses. WebGL ne sait tracer que des lignes d'un
 * pixel : chaque segment est donc un petit rectangle tourné vers l'écran.
 */
import * as THREE from 'three';
import aimant from '../shaders/aimant.glsl?raw';
import deplacement from '../shaders/deplacement.glsl?raw';
import vertexShader from '../shaders/ligne.vert.glsl?raw';
import fragmentShader from '../shaders/ligne.frag.glsl?raw';
import { CYAN, GLACE, ORANGE } from './couleurs.js';

/**
 * Un segment de ligne.
 * @typedef {object} Segment
 * @property {THREE.Vector3} a début
 * @property {THREE.Vector3} b fin
 * @property {THREE.Vector3} [a2] début dans le réseau de neurones (option morph)
 * @property {THREE.Vector3} [b2] fin dans le réseau de neurones (option morph)
 * @property {[number, number]} [lien] numéros des neurones reliés (option morph)
 * @property {number} [ta] avancement le long de la ligne au début (0 à 1)
 * @property {number} [tb] avancement le long de la ligne à la fin (0 à 1)
 * @property {number} [ra] retard du début dans la transformation (option morph)
 * @property {number} [rb] retard de la fin dans la transformation (option morph)
 * @property {number} [g] graine : décale l'impulsion lumineuse
 * @property {number} [f] force : intensité de la lumière
 */

/**
 * Range les segments dans les tampons lus par la carte graphique.
 * @param {Segment[]} segments
 * @param {boolean} morph
 * @returns {THREE.InstancedBufferGeometry}
 */
function creerGeometrie(segments, morph) {
  const nombre = segments.length;
  const geometrie = new THREE.InstancedBufferGeometry();
  const rectangle = [0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0];
  geometrie.setAttribute('position', new THREE.Float32BufferAttribute(rectangle, 3));
  geometrie.setIndex([0, 1, 2, 0, 2, 3]);
  geometrie.instanceCount = nombre;

  const ajouter = (nom, taille, lire) => {
    const valeurs = new Float32Array(nombre * taille);
    segments.forEach((segment, i) => valeurs.set(lire(segment), i * taille));
    geometrie.setAttribute(nom, new THREE.InstancedBufferAttribute(valeurs, taille));
  };
  ajouter('aA', 3, (s) => s.a.toArray());
  ajouter('aB', 3, (s) => s.b.toArray());
  ajouter('aT', 4, (s) => [s.ta ?? 0, s.tb ?? 1, s.g ?? 0, s.f ?? 1]);
  ajouter('aR', 2, (s) => [s.ra ?? 0, s.rb ?? 0]);
  if (morph) {
    ajouter('aA2', 3, (s) => s.a2.toArray());
    ajouter('aB2', 3, (s) => s.b2.toArray());
    ajouter('aLien', 2, (s) => s.lien);
  }
  return geometrie;
}

/**
 * Crée un ensemble de lignes lumineuses.
 * @param {Segment[]} segments
 * @param {object} partage uniformes communs à toute la scène
 * @param {object} [options]
 * @param {number} [options.epaisseur] en pixels
 * @param {THREE.Color} [options.couleur]
 * @param {boolean} [options.morph] les lignes partent du réseau de neurones et
 *   sont attirées par la souris
 * @param {string} [options.effet] instructions GLSL ajoutées au fragment shader,
 *   qui peuvent modifier la couleur c et l'intensité al
 * @returns {THREE.Mesh}
 */
export function creerLignes(
  segments,
  partage,
  { epaisseur = 1.4, couleur = CYAN, morph = false, effet = '' } = {},
) {
  const matiere = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    defines: morph ? { MORPH: 1 } : {},
    uniforms: {
      ...partage,
      uAlpha: { value: 1 },
      uEpais: { value: epaisseur },
      uCoul: { value: couleur },
      uGlace: { value: GLACE },
      uTete: { value: 1 },
      uOrange: { value: ORANGE },
    },
    vertexShader: aimant + deplacement + vertexShader,
    fragmentShader: fragmentShader.replace('// {{EFFET}}', effet),
  });
  const lignes = new THREE.Mesh(creerGeometrie(segments, morph), matiere);
  lignes.frustumCulled = false;
  return lignes;
}

/**
 * Découpe une suite de points en segments.
 * @param {THREE.Vector3[]} points
 * @param {number} [force]
 * @param {number} [graine]
 * @returns {Segment[]}
 */
export function decouperEnSegments(points, force = 1, graine = 0) {
  const nombre = points.length - 1;
  return points.slice(1).map((b, i) => ({
    a: points[i],
    b,
    ta: i / nombre,
    tb: (i + 1) / nombre,
    f: force,
    g: graine,
  }));
}
