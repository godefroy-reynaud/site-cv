/**
 * @file La traînée finale : une courbe de particules sur laquelle se posent
 * les étapes du parcours.
 */
import * as THREE from 'three';
import { CYAN, GLACE, ORANGE } from '../matieres/couleurs.js';
import { creerLignes } from '../matieres/lignes.js';
import { creerHasard } from '../outils/hasard.js';
import { TOUR } from '../outils/maths.js';
import vertexShader from '../shaders/sillage.vert.glsl?raw';
import fragmentShader from '../shaders/sillage.frag.glsl?raw';

const NOMBRE_PARTICULES = 7000;
const NOMBRE_SEGMENTS = 160;

/** Cache le fil devant l'avion et le colore en orange près des réacteurs. */
const EFFET_FIL = /* glsl */ `
  float age = uTete - vT;
  if (age < 0.0) discard;
  c = mix(uOrange * 1.6, uCoul, smoothstep(0.0, 0.14, age));
  al *= 0.8;`;

/**
 * Crée les particules. Leur place sur la courbe est fixée ici, leur position
 * est calculée plus tard par tracer().
 * @param {object} partage
 * @param {{value: number}} uTete avancement de l'avion sur la courbe
 * @returns {{particules: THREE.Points, avancements: Float32Array}}
 */
function creerParticules(partage, uTete) {
  const hasard = creerHasard(11);
  const avancements = new Float32Array(NOMBRE_PARTICULES);
  const infos = new Float32Array(NOMBRE_PARTICULES * 4); // avancement, écarts, graine
  for (let i = 0; i < NOMBRE_PARTICULES; i++) {
    avancements[i] = hasard();
    const angle = hasard() * TOUR;
    const rayon = hasard() ** 1.8;
    infos.set([avancements[i], Math.cos(angle) * rayon, Math.sin(angle) * rayon, hasard()], i * 4);
  }
  const vide = () => new THREE.BufferAttribute(new Float32Array(NOMBRE_PARTICULES * 3), 3);
  const geometrie = new THREE.BufferGeometry();
  geometrie.setAttribute('position', vide());
  geometrie.setAttribute('aTan', vide());
  geometrie.setAttribute('aInf', new THREE.BufferAttribute(infos, 4));
  const particules = new THREE.Points(
    geometrie,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        ...partage,
        uTete,
        uCoul: { value: CYAN },
        uGlace: { value: GLACE },
        uOrange: { value: ORANGE },
      },
      vertexShader,
      fragmentShader,
    }),
  );
  particules.frustumCulled = false;
  return { particules, avancements };
}

/**
 * Crée le fil lumineux au centre de la traînée.
 * @param {object} partage
 * @param {{value: number}} uTete
 * @returns {THREE.Mesh}
 */
function creerFil(partage, uTete) {
  const segments = Array.from({ length: NOMBRE_SEGMENTS }, (_, i) => ({
    a: new THREE.Vector3(),
    b: new THREE.Vector3(),
    ta: i / NOMBRE_SEGMENTS,
    tb: (i + 1) / NOMBRE_SEGMENTS,
    g: 0.2,
  }));
  const fil = creerLignes(segments, partage, { epaisseur: 2, couleur: GLACE, effet: EFFET_FIL });
  fil.material.uniforms.uTete = uTete;
  return fil;
}

/**
 * Crée la traînée.
 * @param {object} partage uniformes communs à toute la scène
 * @returns {{groupe: THREE.Group, uTete: {value: number},
 *   tracer: (courbe: THREE.Curve) => void}}
 */
export function creerSillage(partage) {
  const uTete = { value: 0 };
  const { particules, avancements } = creerParticules(partage, uTete);
  const fil = creerFil(partage, uTete);
  const groupe = new THREE.Group();
  groupe.add(particules, fil);

  /**
   * Replace la traînée sur une courbe, quand la taille de l'écran change.
   * @param {THREE.Curve} courbe
   */
  function tracer(courbe) {
    const point = new THREE.Vector3();
    const { position, aTan } = particules.geometry.attributes;
    avancements.forEach((u, i) => {
      courbe.getPoint(u, point).toArray(position.array, i * 3);
      courbe.getTangent(u, point).toArray(aTan.array, i * 3);
    });
    const { aA, aB } = fil.geometry.attributes;
    for (let i = 0; i < NOMBRE_SEGMENTS; i++) {
      courbe.getPoint(i / NOMBRE_SEGMENTS, point).toArray(aA.array, i * 3);
      courbe.getPoint((i + 1) / NOMBRE_SEGMENTS, point).toArray(aB.array, i * 3);
    }
    for (const attribut of [position, aTan, aA, aB]) attribut.needsUpdate = true;
  }

  return { groupe, tracer, uTete };
}
