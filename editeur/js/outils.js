/**
 * @file Petites fonctions générales, sans lien avec le contenu du CV.
 */
(function (Editeur) {
  'use strict';

  /**
   * Trouve un élément de la page par son id.
   *
   * @param {string} id
   * @returns {HTMLElement}
   */
  function parId(id) {
    return document.getElementById(id);
  }

  /**
   * Crée un élément HTML avec ses attributs, ses évènements et ses enfants.
   *
   * Les textes sont insérés comme du texte, jamais comme du HTML : un contenu
   * saisi dans l'éditeur ne peut donc pas exécuter de code.
   *
   * @example
   * creerElement('button', { class: 'lien', onclick: ouvrir }, 'Ouvrir')
   *
   * @param {string} balise
   * @param {Object<string, *>} [attributs] Une clé « onxxx » ajoute un écouteur
   *   d'évènement. Une valeur undefined, null ou false est ignorée.
   * @param {...(Node|string|null|undefined|false|Array)} enfants Les valeurs vides sont ignorées.
   * @returns {HTMLElement}
   */
  function creerElement(balise, attributs = {}, ...enfants) {
    const element = document.createElement(balise);

    for (const [cle, valeur] of Object.entries(attributs)) {
      if (valeur === undefined || valeur === null || valeur === false) {
        continue;
      }
      if (cle.startsWith('on')) {
        element.addEventListener(cle.slice(2), valeur);
      } else if (cle === 'class') {
        element.className = valeur;
      } else if (cle in element && !cle.startsWith('aria')) {
        element[cle] = valeur;
      } else {
        element.setAttribute(cle, valeur);
      }
    }

    element.append(...enfants.flat(Infinity).filter(Boolean));
    return element;
  }

  /**
   * Déplace un élément dans un tableau, sur place.
   *
   * @param {Array} tableau
   * @param {number} depuis Position de départ.
   * @param {number} vers Position d'arrivée.
   */
  function deplacer(tableau, depuis, vers) {
    const [element] = tableau.splice(depuis, 1);
    tableau.splice(vers, 0, element);
  }

  /**
   * Transforme un titre en identifiant : minuscules sans accent, chiffres et tirets.
   * Ajoute un numéro si l'identifiant est déjà pris.
   *
   * @example
   * creerIdentifiant('Été à Lyon', new Set(['ete-a-lyon'])) // 'ete-a-lyon-2'
   *
   * @param {string} titre
   * @param {Set<string>} dejaPris
   * @returns {string}
   */
  function creerIdentifiant(titre, dejaPris) {
    const base =
      String(titre || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // accents, séparés des lettres par normalize
        .toLowerCase()
        .replace(/œ/g, 'oe')
        .replace(/æ/g, 'ae')
        .replace(/[^a-z0-9]+/g, '-')
        .slice(0, 50)
        .replace(/^-+|-+$/g, '') || 'element';

    let identifiant = base;
    for (let numero = 2; dejaPris.has(identifiant); numero++) {
      identifiant = `${base}-${numero}`;
    }
    return identifiant;
  }

  /**
   * Fait télécharger un fichier par le navigateur.
   *
   * @param {string} nom Nom proposé pour le fichier.
   * @param {Blob} contenu
   */
  function telecharger(nom, contenu) {
    const adresse = URL.createObjectURL(contenu);
    const lien = creerElement('a', { href: adresse, download: nom });
    document.body.append(lien);
    lien.click();
    lien.remove();
    // L'adresse reste valable une minute, le temps que le téléchargement démarre.
    setTimeout(() => URL.revokeObjectURL(adresse), 60000);
  }

  Editeur.outils = { parId, creerElement, deplacer, creerIdentifiant, telecharger };
})((window.Editeur ||= {}));
