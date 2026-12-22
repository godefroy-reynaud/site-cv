/**
 * @file Un cadenas holographique : corps, anse mobile et circuit imprimé.
 */
import * as THREE from 'three';
import { ajouterGrilleVide, creerMatiereCoque } from '../matieres/coque.js';
import { CYAN } from '../matieres/couleurs.js';
import { creerLignes, decouperEnSegments } from '../matieres/lignes.js';
import { TOUR } from '../outils/maths.js';

const DEMI_LARGEUR = 0.95;
const DEMI_HAUTEUR = 0.78;
const ARRONDI = 0.2;
const RAYON_ANSE = 0.58;
const FACE = 0.26; // profondeur de la face avant

/**
 * Contour du corps : un rectangle aux coins arrondis.
 * @returns {THREE.Shape}
 */
function dessinerContour() {
  const l = DEMI_LARGEUR;
  const h = DEMI_HAUTEUR;
  const r = ARRONDI;
  return new THREE.Shape()
    .moveTo(-l + r, -h)
    .lineTo(l - r, -h)
    .quadraticCurveTo(l, -h, l, -h + r)
    .lineTo(l, h - r)
    .quadraticCurveTo(l, h, l - r, h)
    .lineTo(-l + r, h)
    .quadraticCurveTo(-l, h, -l, h - r)
    .lineTo(-l, -h + r)
    .quadraticCurveTo(-l, -h, -l + r, -h);
}

/**
 * Anse en U. Sa grande branche, à gauche, sert d'axe de rotation (x = 0).
 * @returns {THREE.BufferGeometry}
 */
function creerGeometrieAnse() {
  const points = [];
  for (let i = 0; i <= 6; i++) points.push(new THREE.Vector3(0, 0.2 + i * 0.13, 0));
  for (let i = 1; i < 20; i++) {
    const angle = Math.PI - (i / 20) * Math.PI;
    points.push(
      new THREE.Vector3(RAYON_ANSE + Math.cos(angle) * RAYON_ANSE, 0.98 + Math.sin(angle) * 0.6, 0),
    );
  }
  for (let i = 0; i <= 4; i++) points.push(new THREE.Vector3(2 * RAYON_ANSE, 0.98 - i * 0.09, 0));
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 60, 0.12, 12);
}

/**
 * Traits lumineux : contour, trou de serrure et circuit imprimé.
 * @param {THREE.Shape} contour
 * @returns {import('../matieres/lignes.js').Segment[]}
 */
function dessinerTraits(contour) {
  const point = (x, y) => new THREE.Vector3(x, y, FACE);
  const cercle = (x, y, rayon, cotes = 24) =>
    Array.from({ length: cotes + 1 }, (_, i) => {
      const angle = (i / cotes) * TOUR;
      return point(x + Math.cos(angle) * rayon, y + Math.sin(angle) * rayon);
    });

  const bord = contour.getPoints(10);
  const segments = [0.25, -0.25].flatMap((z) =>
    decouperEnSegments(
      [...bord, bord[0]].map(({ x, y }) => new THREE.Vector3(x, y, z)),
      1,
      0.3,
    ),
  );

  const serrure = [point(-0.07, -0.05), point(-0.11, -0.4), point(0.11, -0.4), point(0.07, -0.05)];
  segments.push(
    ...decouperEnSegments(cercle(0, 0.12, 0.19), 1.6, 0.1),
    ...decouperEnSegments(serrure, 1.6, 0.2),
  );

  for (const c of [1, -1]) {
    const pisteHaute = [
      point(c * 0.3, 0.12),
      point(c * 0.5, 0.12),
      point(c * 0.66, 0.34),
      point(c * 0.66, 0.5),
    ];
    const pisteBasse = [point(c * 0.24, -0.2), point(c * 0.45, -0.2), point(c * 0.62, -0.42)];
    segments.push(
      ...decouperEnSegments(pisteHaute, 0.6, 0.5),
      ...decouperEnSegments(pisteBasse, 0.6, 0.8),
      ...decouperEnSegments(cercle(c * 0.66, 0.55, 0.05, 10), 0.8, 0.4),
      ...decouperEnSegments(cercle(c * 0.65, -0.46, 0.05, 10), 0.8, 0.4),
    );
  }
  return segments;
}

/**
 * @typedef {object} Cadenas
 * @property {THREE.Group} groupe
 * @property {THREE.Group} anse
 * @property {THREE.Mesh} lignes
 * @property {THREE.ShaderMaterial} matiere
 */

/**
 * Crée un cadenas.
 * @param {object} partage uniformes communs à toute la scène
 * @returns {Cadenas}
 */
export function creerCadenas(partage) {
  const contour = dessinerContour();
  const matiere = creerMatiereCoque(
    { ...partage, uForme: { value: 2 }, uFeu: { value: 0 } },
    { fond: 0x04152b, trame: 0, lueur: 1.25 },
  );

  const corps = new THREE.ExtrudeGeometry(contour, {
    depth: 0.36,
    bevelEnabled: true,
    bevelSize: 0.05,
    bevelThickness: 0.06,
    bevelSegments: 3,
    curveSegments: 10,
  }).translate(0, 0, -0.18);
  ajouterGrilleVide(corps);

  const formeAnse = creerGeometrieAnse();
  ajouterGrilleVide(formeAnse);
  const anse = new THREE.Group();
  anse.position.x = -RAYON_ANSE;
  anse.add(new THREE.Mesh(formeAnse, matiere));

  const lignes = creerLignes(dessinerTraits(contour), partage, {
    epaisseur: 1.5,
    couleur: CYAN.clone(),
  });

  const groupe = new THREE.Group();
  groupe.add(new THREE.Mesh(corps, matiere), anse, lignes);
  return { groupe, anse, lignes, matiere };
}
