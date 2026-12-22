/**
 * @file Réglages communs à toute la scène, transmis à la carte graphique.
 */
import * as THREE from 'three';

/**
 * Crée les valeurs lues par tous les shaders. Les modifier ici change toute la
 * scène d'un coup.
 * @returns {object}
 */
export function creerUniformesPartages() {
  return {
    uTime: { value: 0 }, // temps écoulé, en secondes
    uMorph: { value: 0 }, // passage du réseau à l'avion, de 0 à 1
    uForme: { value: 0 }, // apparition de la coque, de 0 à 1
    uFeu: { value: 0 }, // puissance des réacteurs, de 0 à 1
    uImpulsion: { value: 1 }, // intensité des impulsions lumineuses
    uAimant: { value: new THREE.Vector3() }, // souris (x, y) et force d'attraction
    uDeplacements: { value: null }, // écart de chaque neurone à sa place (objets/reseau.js)
    uEcran: { value: new THREE.Vector2(1, 1) }, // taille de l'image, en pixels
    uPixel: { value: 1 }, // densité de l'écran
  };
}
