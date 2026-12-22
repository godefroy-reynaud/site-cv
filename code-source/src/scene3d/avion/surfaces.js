/**
 * @file Outils de modélisation : ils transforment des formules et des cotes en
 * surfaces 3D recouvertes d'une grille holographique.
 */
import * as THREE from 'three';
import { borner, melanger, TOUR } from '../outils/maths.js';
import { CENTRE } from './cotes.js';

/**
 * Lisse le raccord entre la première et la dernière colonne d'une surface fermée.
 * @param {THREE.BufferGeometry} geometrie
 * @param {number} lignes
 * @param {number} colonnes
 */
function lisserRaccord(geometrie, lignes, colonnes) {
  const normales = geometrie.attributes.normal;
  const premiere = new THREE.Vector3();
  const derniere = new THREE.Vector3();
  for (let i = 0; i <= lignes; i++) {
    const p = i * (colonnes + 1);
    const q = p + colonnes;
    premiere.fromBufferAttribute(normales, p);
    derniere.fromBufferAttribute(normales, q);
    const { x, y, z } = premiere.add(derniere).normalize();
    normales.setXYZ(p, x, y, z);
    normales.setXYZ(q, x, y, z);
  }
}

/**
 * Construit une surface à partir d'une formule.
 * @param {(u: number, v: number) => number[]} formule renvoie [x, y, s] pour u et v de 0 à 1
 * @param {object} options
 * @param {number} options.lignes découpage selon u
 * @param {number} options.colonnes découpage selon v
 * @param {[number, number]} options.grille nombre de lignes lumineuses selon u et v
 * @returns {THREE.BufferGeometry}
 */
export function creerSurface(formule, { lignes, colonnes, grille }) {
  const positions = [];
  const reperes = [];
  const triangles = [];
  for (let i = 0; i <= lignes; i++) {
    for (let j = 0; j <= colonnes; j++) {
      const [x, y, s] = formule(i / lignes, j / colonnes);
      positions.push(x, y, CENTRE - s);
      reperes.push((i / lignes) * grille[0], (j / colonnes) * grille[1]);
    }
  }
  for (let i = 0; i < lignes; i++) {
    for (let j = 0; j < colonnes; j++) {
      const a = i * (colonnes + 1) + j;
      const b = a + colonnes + 1;
      triangles.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geometrie = new THREE.BufferGeometry();
  geometrie.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometrie.setAttribute('aGrille', new THREE.Float32BufferAttribute(reperes, 2));
  geometrie.setIndex(triangles);
  geometrie.computeVertexNormals();
  lisserRaccord(geometrie, lignes, colonnes);
  return geometrie;
}

/**
 * Point du contour d'une coupe (superellipse).
 * @param {ArrayLike<number>} coupe demi-largeur, haut, bas, milieu, galbe haut, galbe bas
 * @param {number} v position sur le contour, de 0 (dessous) à 1 (tour complet)
 * @returns {[number, number]} x et y
 */
export function pointDuContour(coupe, v) {
  const [largeur, haut, bas, milieu, galbeHaut, galbeBas] = coupe;
  const angle = v * TOUR - Math.PI / 2;
  const cosinus = Math.cos(angle);
  const sinus = Math.sin(angle);
  const arrondir = (x, galbe) => Math.sign(x) * Math.pow(Math.abs(x), 2 / galbe);
  if (sinus > 0) {
    return [
      largeur * arrondir(cosinus, galbeHaut),
      milieu + (haut - milieu) * arrondir(sinus, galbeHaut),
    ];
  }
  return [
    largeur * arrondir(cosinus, galbeBas),
    milieu + (milieu - bas) * arrondir(sinus, galbeBas),
  ];
}

/**
 * Corps creux dont la coupe varie le long de l'avion.
 * @param {(s: number) => ArrayLike<number>} coupes voir cotes.js
 * @param {number} debut
 * @param {number} fin
 * @param {object} options voir creerSurface
 * @returns {THREE.BufferGeometry}
 */
export function creerCorps(coupes, debut, fin, { colonnes = 56, ...options }) {
  const formule = (u, v) => {
    const s = melanger(debut, fin, u);
    return [...pointDuContour(coupes(s), v), s];
  };
  return creerSurface(formule, { colonnes, ...options });
}

/**
 * Aile, plan canard ou dérive, avec un profil aérodynamique NACA.
 * @param {number[][]} sections voir cotes.js
 * @param {object} options
 * @param {number} [options.cote] 1 à droite, -1 à gauche
 * @param {boolean} [options.verticale] vrai pour la dérive
 * @param {number} [options.lignes] découpage entre deux sections
 * @param {[number, number]} options.grille lignes lumineuses, par section et en largeur
 * @returns {THREE.BufferGeometry}
 */
export function creerVoilure(sections, { cote = 1, verticale = false, lignes = 28, grille }) {
  const intervalles = sections.length - 1;
  const lireSection = (u) => {
    const t = u * intervalles;
    const i = Math.min(intervalles - 1, Math.floor(t));
    return sections[i].map((valeur, d) => melanger(valeur, sections[i + 1][d], t - i));
  };
  const formule = (u, v) => {
    const [envergure, attaque, fuite, hauteur, epaisseur] = lireSection(u);
    // corde : 0 = bord d'attaque, 1 = bord de fuite, avec plus de points à l'avant
    const c = Math.abs(v * 2 - 1);
    const corde = c * c * (3 - 2 * c) * 0.35 + c * 0.65;
    const demiEpaisseur =
      epaisseur *
      2.6 *
      (0.2969 * Math.sqrt(corde) -
        0.126 * corde -
        0.3516 * corde ** 2 +
        0.2843 * corde ** 3 -
        0.1036 * corde ** 4);
    const y = v < 0.5 ? demiEpaisseur : -demiEpaisseur;
    const s = melanger(attaque, fuite, corde);
    return verticale ? [y, envergure, s] : [cote * envergure, hauteur + y, s];
  };
  return creerSurface(formule, {
    lignes: lignes * intervalles,
    colonnes: 40,
    grille: [grille[0] * intervalles, grille[1]],
  });
}

/**
 * Fuseau allongé (rail de missile, carénage).
 * @param {object} forme
 * @param {number} forme.x
 * @param {number} forme.y
 * @param {number} forme.debut
 * @param {number} forme.fin
 * @param {number} forme.rayon
 * @param {number} [forme.pointe] part de la longueur qui s'affine à l'avant
 * @param {number} [forme.arriere] part de la longueur qui s'affine à l'arrière
 * @returns {THREE.BufferGeometry}
 */
export function creerFuseau({ x, y, debut, fin, rayon, pointe = 0.25, arriere = 0.15 }) {
  const formule = (u, v) => {
    const avant = Math.sqrt(borner(u / pointe));
    const bout = Math.sqrt(borner((1 - u) / arriere) * 0.75 + (u < 1 ? 0.25 : 0));
    const r = rayon * Math.min(1, avant, bout);
    const angle = v * TOUR;
    return [x + Math.cos(angle) * r, y + Math.sin(angle) * r, melanger(debut, fin, u)];
  };
  return creerSurface(formule, { lignes: 26, colonnes: 20, grille: [6, 6] });
}

/**
 * Réunit plusieurs géométries en une seule, plus rapide à dessiner.
 * @param {THREE.BufferGeometry[]} geometries
 * @returns {THREE.BufferGeometry}
 */
export function assembler(geometries) {
  const positions = [];
  const normales = [];
  const grilles = [];
  const triangles = [];
  let base = 0;
  for (const { attributes, index } of geometries) {
    positions.push(...attributes.position.array);
    normales.push(...attributes.normal.array);
    grilles.push(...attributes.aGrille.array);
    for (const i of index.array) triangles.push(i + base);
    base += attributes.position.count;
  }
  const resultat = new THREE.BufferGeometry();
  resultat.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  resultat.setAttribute('normal', new THREE.Float32BufferAttribute(normales, 3));
  resultat.setAttribute('aGrille', new THREE.Float32BufferAttribute(grilles, 2));
  resultat.setIndex(triangles);
  return resultat;
}
