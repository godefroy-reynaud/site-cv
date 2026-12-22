/**
 * @file Éléments communs à tous les champs : étiquette, aide, erreurs et cadre.
 */
(function (Editeur) {
  'use strict';

  const { creerElement } = Editeur.outils;

  /**
   * Ce dont un champ a besoin pour s'afficher et signaler un changement.
   *
   * @typedef {Object} Contexte
   * @property {Object} element Élément du contenu modifié par la fiche.
   * @property {Object} champ Description du champ (voir configuration.js).
   * @property {string[]} erreurs Messages d'erreur du champ.
   * @property {function(): void} signaler À appeler après chaque modification.
   * @property {function(): HTMLElement} redessiner Reconstruit ce champ et rend le nouveau.
   */

  /** Donne l'id HTML de la saisie d'un champ. */
  function idSaisie(champ) {
    return `champ-${champ.cle}`;
  }

  /** Donne la classe CSS d'une saisie, selon la présence d'erreurs. */
  function classeSaisie(erreurs) {
    return erreurs.length ? 'invalide' : undefined;
  }

  /** Texte d'aide d'un champ, s'il en a un. */
  function creerAide(champ) {
    return (
      champ.aide &&
      creerElement('span', { class: 'aide', id: `${idSaisie(champ)}-aide` }, champ.aide)
    );
  }

  /** Messages d'erreur d'un champ. */
  function creerErreurs(erreurs) {
    return erreurs.map((message) => creerElement('p', { class: 'message-erreur' }, message));
  }

  /** Cadre d'un champ à saisie unique, relié à son étiquette. */
  function creerCadreSimple({ champ, erreurs }, saisie) {
    return creerElement(
      'div',
      { class: 'champ', 'data-champ': champ.cle },
      creerElement('label', { class: 'etiquette', htmlFor: idSaisie(champ) }, nomComplet(champ)),
      creerAide(champ),
      saisie,
      creerErreurs(erreurs),
    );
  }

  /** Cadre d'un champ composé de plusieurs saisies. */
  function creerCadreGroupe({ champ, erreurs }, ...saisies) {
    return creerElement(
      'fieldset',
      { class: 'champ', 'data-champ': champ.cle },
      creerElement('legend', { class: 'etiquette' }, nomComplet(champ)),
      creerAide(champ),
      saisies,
      creerErreurs(erreurs),
    );
  }

  /** Nom affiché, avec la mention « obligatoire » si besoin. */
  function nomComplet(champ) {
    return champ.requis ? `${champ.nom} (obligatoire)` : champ.nom;
  }

  Editeur.champsCommuns = { idSaisie, classeSaisie, creerAide, creerCadreSimple, creerCadreGroupe };
})((window.Editeur ||= {}));
