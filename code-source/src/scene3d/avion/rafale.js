/**
 * @file Le Rafale complet. Il est entièrement construit par le code : aucun
 * modèle 3D n'est téléchargé, donc aucune licence à respecter.
 */
import * as THREE from 'three';
import { ajouterGrilleVide, creerMatiereCoque } from '../matieres/coque.js';
import { GLACE } from '../matieres/couleurs.js';
import { creerLignes, decouperEnSegments } from '../matieres/lignes.js';
import { creerFlammes } from '../objets/flammes.js';
import { AILE, ARETE, CANARD, DERIVE, FUSELAGE, placer, VERRIERE } from './cotes.js';
import { creerLignesDeForce } from './lignes-de-force.js';
import { creerEntreeAir, creerTuyere } from './reacteurs.js';
import { assembler, creerCorps, creerFuseau, creerVoilure } from './surfaces.js';
import { creerTrain } from './train.js';

/**
 * Perche de ravitaillement, à droite du nez.
 * @returns {THREE.BufferGeometry}
 */
function creerPerche() {
  const axe = new THREE.CatmullRomCurve3([
    placer(-0.3, 0.3, 2.35),
    placer(-0.36, 0.52, 2.1),
    placer(-0.38, 0.64, 1.6),
    placer(-0.38, 0.68, 0.95),
  ]);
  const perche = new THREE.TubeGeometry(axe, 20, 0.042, 8);
  ajouterGrilleVide(perche);
  return perche;
}

/**
 * Modélise les pièces de l'avion.
 * @returns {{coque: THREE.BufferGeometry, interieurs: THREE.BufferGeometry}}
 */
function creerCoque() {
  const coque = [
    creerCorps(FUSELAGE, 0, 14.2, { lignes: 110, grille: [26, 20] }),
    creerCorps(ARETE, 5.55, 14.3, { lignes: 40, colonnes: 40, grille: [14, 12] }),
    creerVoilure(DERIVE, { verticale: true, grille: [4, 14] }),
    // carénage du haut de dérive, puis logement du parachute de freinage
    creerFuseau({ x: 0, y: 3.02, debut: 12.5, fin: 14.35, rayon: 0.085 }),
    creerFuseau({ x: 0, y: 0.72, debut: 12.9, fin: 14.75, rayon: 0.17 }),
    creerPerche(),
  ];
  const interieurs = [];
  for (const cote of [1, -1]) {
    const entree = creerEntreeAir(cote);
    const tuyere = creerTuyere(cote);
    coque.push(
      creerVoilure(AILE, { cote, grille: [5, 18] }),
      creerVoilure(CANARD, { cote, lignes: 14, grille: [3, 10] }),
      // rail de bout d'aile, puis carénage arrière
      creerFuseau({ x: cote * 5.2, y: -0.02, debut: 11.05, fin: 13.65, rayon: 0.085, pointe: 0.3 }),
      creerFuseau({ x: cote * 1.34, y: 0, debut: 12, fin: 14.55, rayon: 0.15, pointe: 0.2 }),
      entree.exterieur,
      tuyere.exterieur,
    );
    interieurs.push(entree.interieur, tuyere.interieur);
  }
  return { coque: assembler(coque), interieurs: assembler(interieurs) };
}

/**
 * Crée l'avion prêt à être ajouté à la scène.
 * @param {object} partage uniformes communs à toute la scène
 * @returns {{groupe: THREE.Group, train: THREE.Mesh, coque: THREE.BufferGeometry,
 *   lignesDeForce: import('./lignes-de-force.js').LigneDeForce[]}}
 */
export function creerRafale(partage) {
  const { coque, interieurs } = creerCoque();
  const verriere = creerCorps(VERRIERE, 2.35, 5.6, { lignes: 40, colonnes: 40, grille: [5, 10] });
  const lignesDeForce = creerLignesDeForce();

  const contours = creerLignes(
    lignesDeForce.flatMap(({ points, force }, i) =>
      decouperEnSegments(points, force, (i * 0.37) % 1),
    ),
    partage,
    {
      epaisseur: 1.5,
      couleur: GLACE.clone().multiplyScalar(0.75),
      effet: 'al *= smoothstep(0.55, 1.0, uForme);', // visibles une fois la coque en place
    },
  );
  // le train n'apparaît pas avec la coque : il est toujours complet (uForme fixe)
  const train = new THREE.Mesh(
    creerTrain(),
    creerMatiereCoque({ ...partage, uForme: { value: 2 } }, { trame: 0.8 }),
  );

  const groupe = new THREE.Group();
  groupe.add(
    new THREE.Mesh(coque, creerMatiereCoque(partage)),
    new THREE.Mesh(
      verriere,
      creerMatiereCoque(partage, { fond: 0x06263f, trame: 0.35, lueur: 1.9 }),
    ),
    new THREE.Mesh(interieurs, creerMatiereCoque(partage, { fond: 0x01030a, plat: 1 })),
    contours,
    train,
    creerFlammes(partage),
  );
  groupe.traverse((objet) => {
    objet.frustumCulled = false;
  });
  return { groupe, train, coque, lignesDeForce };
}
