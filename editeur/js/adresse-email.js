/**
 * @file Masquage de l'adresse e-mail dans contenu.json.
 *
 * Le fichier est public : en clair, l'adresse serait ramassée par les robots
 * qui envoient du courrier indésirable. Elle est donc encodée en base64, puis
 * écrite à l'envers. Le site fait l'opération inverse
 * (code-source/src/scripts/adresse-email.js).
 *
 * C'est une gêne pour les robots, pas un chiffrement.
 */
(function (Editeur) {
  'use strict';

  /** Écrit un texte à l'envers. */
  function inverser(texte) {
    return [...texte].reverse().join('');
  }

  /**
   * @param {string} adresse
   * @returns {string}
   */
  function masquer(adresse) {
    return adresse && inverser(btoa(encodeURIComponent(adresse)));
  }

  /**
   * @param {string} masque
   * @returns {string} Une chaîne vide si le masque est illisible.
   */
  function demasquer(masque) {
    try {
      return decodeURIComponent(atob(inverser(masque)));
    } catch {
      return '';
    }
  }

  Editeur.adresseEmail = { masquer, demasquer };
})((window.Editeur ||= {}));
