/**
 * @file État de l'éditeur : le contenu ouvert et la sélection en cours.
 *
 * Toutes les données qui changent pendant l'utilisation sont ici. Les autres
 * fichiers les lisent et les modifient, puis demandent un nouvel affichage.
 */
(function (Editeur) {
  'use strict';

  const { RUBRIQUES, RUBRIQUE_INITIALE } = Editeur.configuration;
  const { imagesUtilisees } = Editeur.contenu;

  const etat = {
    /** Contenu en cours de modification, ou null si aucun fichier n'est ouvert. */
    contenu: null,

    /** Nom du fichier ouvert. */
    nomFichier: '',

    /** Vrai pour le contenu d'exemple, qui ne s'enregistre pas. */
    estExemple: false,

    /** Vrai s'il reste des modifications non enregistrées. */
    modifie: false,

    /** Rubrique affichée. */
    rubrique: RUBRIQUE_INITIALE,

    /** Position de l'élément affiché dans sa rubrique. */
    index: 0,

    /** Erreurs trouvées au dernier enregistrement (voir validation.js). */
    erreurs: [],

    /** Images ajoutées depuis l'ouverture : nom de fichier -> Blob. */
    imagesAjoutees: new Map(),

    /** Noms des images présentes à l'ouverture ou déjà enregistrées depuis. */
    imagesConnues: new Set(),

    /** Éléments jamais enregistrés : leur identifiant suit encore leur titre. */
    elementsNouveaux: new WeakSet(),

    /** Expériences dont « En cours » est décoché : la date de fin est obligatoire. */
    finsObligatoires: new WeakSet(),
  };

  /**
   * Remplace le contenu ouvert et remet l'état à zéro.
   *
   * @param {Object} contenu Contenu lu par contenu.js.
   * @param {string} nomFichier
   * @param {boolean} [estExemple]
   */
  function ouvrir(contenu, nomFichier, estExemple = false) {
    Object.assign(etat, {
      contenu,
      nomFichier,
      estExemple,
      modifie: false,
      rubrique: RUBRIQUE_INITIALE,
      index: 0,
      erreurs: [],
      imagesAjoutees: new Map(),
      imagesConnues: imagesUtilisees(contenu),
      elementsNouveaux: new WeakSet(),
      finsObligatoires: new WeakSet(),
    });
  }

  /**
   * Donne l'élément affiché dans la fiche.
   *
   * @returns {Object|undefined} undefined si la rubrique est vide.
   */
  function elementChoisi() {
    const { contenu, rubrique, index } = etat;
    return RUBRIQUES[rubrique].unique ? contenu[rubrique] : contenu[rubrique][index];
  }

  Editeur.etat = etat;
  Editeur.etat.ouvrir = ouvrir;
  Editeur.etat.elementChoisi = elementChoisi;
})((window.Editeur ||= {}));
