/**
 * @file Vérification du contenu avant l'enregistrement.
 */
(function (Editeur) {
  'use strict';

  const { RUBRIQUES } = Editeur.configuration;
  const { elementsDe } = Editeur.contenu;

  const DATE_VALIDE = /^\d{4}(-(0[1-9]|1[0-2]))?$/;
  const EMAIL_VALIDE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const NOM_FICHIER_VALIDE = /^[^\\/:*?"<>|]+$/;

  /**
   * Problème trouvé dans le contenu.
   *
   * @typedef {Object} Erreur
   * @property {string} rubrique Clé de la rubrique.
   * @property {number} index Position de l'élément dans la rubrique.
   * @property {string} champ Clé du champ.
   * @property {string} lieu Endroit du problème, à afficher.
   * @property {string} message Explication, à afficher.
   */

  /**
   * Vérifie tout le contenu.
   *
   * @param {Object} contenu Contenu nettoyé.
   * @param {function(string, number): boolean} finObligatoire Dit si l'expérience
   *   (rubrique, index) doit avoir une date de fin.
   * @returns {Erreur[]} Liste vide si tout est correct.
   */
  function verifier(contenu, finObligatoire) {
    const erreurs = [];

    for (const [rubrique, { nom, unique, sansTitre, champs }] of Object.entries(RUBRIQUES)) {
      elementsDe(contenu, rubrique).forEach((element, index) => {
        const lieu = unique ? nom : `${nom}, ${element.titre || sansTitre}`;
        for (const champ of champs) {
          const messages = verifierChamp(champ, element, finObligatoire(rubrique, index));
          for (const message of messages) {
            erreurs.push({ rubrique, index, champ: champ.cle, lieu, message });
          }
        }
      });
    }
    return erreurs;
  }

  /**
   * Vérifie un champ.
   *
   * @param {Object} champ Description du champ (voir configuration.js).
   * @param {Object} element Élément qui contient le champ.
   * @param {boolean} finObligatoire
   * @returns {string[]} Messages d'erreur.
   */
  function verifierChamp(champ, element, finObligatoire) {
    const valeur = element[champ.cle];

    if (champ.type === 'fin') {
      return verifierFin(valeur, element.debut, finObligatoire);
    }
    if (!valeur) {
      return champ.requis ? [`${champ.nom} : champ obligatoire.`] : [];
    }
    if (champ.type === 'date' && !DATE_VALIDE.test(valeur)) {
      return [`${champ.nom} : l’année doit avoir quatre chiffres.`];
    }
    if (champ.type === 'liens') {
      return valeur.flatMap(verifierLien);
    }
    if (champ.type === 'images') {
      return valeur.flatMap(verifierImage);
    }
    if (champ.format === 'email' && !EMAIL_VALIDE.test(valeur)) {
      return [`${champ.nom} : adresse incorrecte.`];
    }
    if (champ.format === 'url' && !adresseValide(valeur, ['https:', 'http:'])) {
      return [`${champ.nom} : l’adresse doit commencer par https://`];
    }
    return [];
  }

  /** Vérifie la date de fin, y compris par rapport au début. */
  function verifierFin(fin, debut, obligatoire) {
    if (!fin) {
      return obligatoire ? ['Fin : indiquer une date ou cocher « En cours ».'] : [];
    }
    if (!DATE_VALIDE.test(fin)) {
      return ['Fin : l’année doit avoir quatre chiffres.'];
    }
    if (DATE_VALIDE.test(debut)) {
      // « 2026 » et « 2026-05 » se comparent sur leur partie commune, donc l'année.
      const longueur = Math.min(debut.length, fin.length);
      if (fin.slice(0, longueur) < debut.slice(0, longueur)) {
        return ['Fin : la date précède celle du début.'];
      }
    }
    return [];
  }

  /** Vérifie le texte et l'adresse d'un lien. */
  function verifierLien({ texte, url }) {
    const messages = [];
    if (!texte) {
      messages.push(`Liens : texte manquant pour ${url}`);
    }
    if (!adresseValide(url, ['https:', 'http:', 'mailto:'])) {
      messages.push(
        `Liens : l’adresse de « ${texte || 'sans texte'} » doit commencer par https://`,
      );
    }
    return messages;
  }

  /** Vérifie le nom de fichier d'une image. */
  function verifierImage({ fichier }, index) {
    if (typeof fichier === 'string' && NOM_FICHIER_VALIDE.test(fichier)) {
      return [];
    }
    return [
      `Images : le nom de fichier de l’image ${index + 1} est incorrect. La supprimer et l’ajouter de nouveau.`,
    ];
  }

  /** Dit si une adresse est complète et utilise un des protocoles autorisés. */
  function adresseValide(adresse, protocoles) {
    try {
      return protocoles.includes(new URL(adresse).protocol);
    } catch {
      return false;
    }
  }

  Editeur.validation = { verifier };
})((window.Editeur ||= {}));
