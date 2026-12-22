/**
 * @file Reflet de l'avion sur la piste.
 */
import * as THREE from 'three';

/**
 * Crée le reflet de l'avion : la même maquette, retournée sous le sol.
 * @param {{groupe: THREE.Group, train: THREE.Mesh}} rafale
 * @returns {{miroir: THREE.Group, support: THREE.Group, train: THREE.Object3D}}
 */
export function creerReflet(rafale) {
  const copie = rafale.groupe.clone();
  copie.traverse((objet) => {
    objet.frustumCulled = false;
    if (!objet.isGroup) objet.renderOrder = -8;
  });
  const support = new THREE.Group();
  support.add(copie);
  const miroir = new THREE.Group();
  miroir.scale.y = -1;
  miroir.add(support);
  const train = copie.children[rafale.groupe.children.indexOf(rafale.train)];
  return { miroir, support, train };
}
