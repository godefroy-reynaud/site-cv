/**
 * @file Choix de la fonction qui dessine chaque type de champ.
 *
 * Pour créer un nouveau type : écrire sa fonction dans un des fichiers champs-…,
 * puis l'ajouter à CONSTRUCTEURS.
 */
(function (Editeur) {
  'use strict';

  const { creerTexte, creerTexteLong, creerCase, creerChoix, creerChoixProjet } =
    Editeur.champsSimples;
  const { creerDate, creerDateFin } = Editeur.champsDates;
  const { creerLignes, creerLiens } = Editeur.champsListes;
  const { creerImages } = Editeur.champsImages;

  /** Type de champ (voir configuration.js) -> fonction qui le dessine. */
  const CONSTRUCTEURS = {
    texte: creerTexte,
    long: creerTexteLong,
    case: creerCase,
    choix: creerChoix,
    projet: creerChoixProjet,
    date: creerDate,
    fin: creerDateFin,
    lignes: creerLignes,
    liens: creerLiens,
    images: creerImages,
  };

  /**
   * Construit un champ complet : nom, aide, saisie et erreurs.
   *
   * @param {Object} contexte Voir le type Contexte dans champs-communs.js.
   * @returns {HTMLElement}
   */
  function construire(contexte) {
    return CONSTRUCTEURS[contexte.champ.type](contexte);
  }

  Editeur.champs = { construire };
})((window.Editeur ||= {}));
