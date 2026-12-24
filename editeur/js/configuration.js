/**
 * @file Configuration de l'éditeur : réglages et description des formulaires.
 *
 * C'est le seul fichier à modifier pour ajouter, retirer ou renommer un champ.
 * Les autres fichiers lisent cette description et s'y adaptent.
 */
(function (Editeur) {
  'use strict';

  /**
   * Description d'un champ de formulaire.
   *
   * @typedef {Object} Champ
   * @property {string} cle Nom du champ dans contenu.json.
   * @property {string} nom Nom affiché.
   * @property {'texte'|'long'|'case'|'date'|'fin'|'choix'|'projet'|'lignes'|'liens'|'images'} type
   *   Type du champ. Chaque type est dessiné par une fonction de champs.js.
   * @property {boolean} [requis] Vrai si le champ est obligatoire.
   * @property {string} [aide] Texte d'aide affiché sous le nom.
   * @property {'email'|'url'} [format] Format vérifié par validation.js.
   * @property {string} [ajout] Texte du bouton d'ajout (type « lignes »).
   * @property {Object<string, string>} [options] Valeur enregistrée -> nom affiché (type « choix »).
   * @property {boolean} [multiligne] Lignes longues, sur plusieurs lignes d'écran (type « lignes »).
   */

  /**
   * Description d'une rubrique de contenu.json.
   *
   * @typedef {Object} Rubrique
   * @property {string} nom Nom affiché dans le menu.
   * @property {boolean} [unique] Vrai pour une fiche seule, faux pour une liste d'éléments.
   * @property {string} [ajout] Texte du bouton d'ajout.
   * @property {string} [sansTitre] Nom affiché tant que l'élément n'a pas de titre.
   * @property {boolean} [ajoutEnTete] Vrai si un nouvel élément se place en premier.
   * @property {Champ[]} champs Champs du formulaire, dans l'ordre d'affichage.
   */

  /** @type {Object<string, Rubrique>} */
  const RUBRIQUES = {
    profil: {
      nom: 'Profil',
      unique: true,
      champs: [
        { cle: 'nom', nom: 'Nom', type: 'texte', requis: true },
        { cle: 'titre', nom: 'Titre', type: 'texte', aide: 'Ligne affichée sous le nom.' },
        {
          cle: 'accroche',
          nom: 'Accroche',
          type: 'texte',
          aide: 'Ligne courte sous le titre, sur la première page.',
        },
        {
          cle: 'texte',
          nom: 'Présentation',
          type: 'long',
          aide: 'Un retour à la ligne crée un nouveau paragraphe.',
        },
        {
          cle: 'email',
          nom: 'E-mail',
          type: 'texte',
          format: 'email',
          aide: 'Masqué dans le fichier enregistré, pour gêner les robots.',
        },
        { cle: 'linkedin', nom: 'Adresse LinkedIn', type: 'texte', format: 'url' },
        { cle: 'github', nom: 'Adresse GitHub', type: 'texte', format: 'url' },
        {
          cle: 'cvPdf',
          nom: 'Fichier PDF du CV',
          type: 'texte',
          aide: 'Nom du fichier PDF, placé en ligne à côté de contenu.json.',
        },
      ],
    },

    essentiel: {
      nom: 'L’essentiel',
      ajout: 'Ajouter un fait',
      sansTitre: 'Nouveau fait',
      champs: [
        {
          cle: 'titre',
          nom: 'Intitulé',
          type: 'texte',
          requis: true,
          aide: 'Un ou deux mots, par exemple « Formation ».',
        },
        {
          cle: 'texte',
          nom: 'Texte',
          type: 'long',
          aide: 'Une phrase courte, lisible en quelques secondes.',
        },
      ],
    },

    experiences: {
      nom: 'Expériences',
      ajout: 'Ajouter une expérience',
      sansTitre: 'Nouvelle expérience',
      ajoutEnTete: true,
      champs: [
        { cle: 'titre', nom: 'Titre', type: 'texte', requis: true },
        { cle: 'organisation', nom: 'Entreprise ou organisme', type: 'texte' },
        { cle: 'lieu', nom: 'Lieu', type: 'texte' },
        {
          cle: 'categorie',
          nom: 'Catégorie',
          type: 'choix',
          options: {
            technique: 'Expérience technique',
            equipe: 'Responsabilité d’équipe',
            formation: 'Formation',
          },
          aide: 'Groupe dans lequel l’expérience est affichée.',
        },
        { cle: 'debut', nom: 'Début', type: 'date', requis: true },
        { cle: 'fin', nom: 'Fin', type: 'fin' },
        {
          cle: 'aLaUne',
          nom: 'À la une',
          type: 'case',
          aide: 'Affichée dans la traînée de l’avion, qui en montre quatre au maximum.',
        },
        {
          cle: 'resultat',
          nom: 'Fait marquant',
          type: 'texte',
          aide: 'Deux à cinq mots affichés dans la frise, par exemple « 10 équipiers encadrés ».',
        },
        {
          cle: 'resume',
          nom: 'Résumé',
          type: 'long',
          aide: 'Une phrase courte, utilisée aussi dans la traînée de l’avion.',
        },
        {
          cle: 'points',
          nom: 'Points clés',
          type: 'lignes',
          ajout: 'Ajouter un point',
          multiligne: true,
        },
        { cle: 'projet', nom: 'Projet lié', type: 'projet' },
        { cle: 'images', nom: 'Images', type: 'images' },
      ],
    },

    projets: {
      nom: 'Projets',
      ajout: 'Ajouter un projet',
      sansTitre: 'Nouveau projet',
      champs: [
        { cle: 'titre', nom: 'Titre', type: 'texte', requis: true },
        { cle: 'aLaUne', nom: 'À la une', type: 'case', aide: 'Mis en avant sur le site.' },
        { cle: 'resume', nom: 'Résumé', type: 'long', aide: 'Une ou deux phrases.' },
        { cle: 'probleme', nom: 'Problème', type: 'long' },
        { cle: 'role', nom: 'Rôle', type: 'long' },
        { cle: 'solution', nom: 'Solution', type: 'long' },
        { cle: 'appris', nom: 'Enseignements', type: 'long' },
        {
          cle: 'technologies',
          nom: 'Technologies',
          type: 'lignes',
          ajout: 'Ajouter une technologie',
        },
        { cle: 'liens', nom: 'Liens', type: 'liens', ajout: 'Ajouter un lien' },
        { cle: 'images', nom: 'Images', type: 'images' },
      ],
    },

    facon: {
      nom: 'Façon de travailler',
      ajout: 'Ajouter une qualité',
      sansTitre: 'Nouvelle qualité',
      champs: [
        { cle: 'titre', nom: 'Titre', type: 'texte', requis: true },
        {
          cle: 'grand',
          nom: 'Grand bloc',
          type: 'case',
          aide: 'Occupe plus de place que les autres.',
        },
        { cle: 'texte', nom: 'Texte', type: 'long' },
        {
          cle: 'preuves',
          nom: 'Preuves',
          type: 'lignes',
          ajout: 'Ajouter une preuve',
          multiligne: true,
          aide: 'Faits concrets et chiffres.',
        },
        { cle: 'images', nom: 'Images', type: 'images' },
      ],
    },

    competences: {
      nom: 'Compétences',
      ajout: 'Ajouter un groupe',
      sansTitre: 'Nouveau groupe',
      champs: [
        { cle: 'titre', nom: 'Titre du groupe', type: 'texte', requis: true },
        { cle: 'elements', nom: 'Compétences', type: 'lignes', ajout: 'Ajouter une compétence' },
      ],
    },

    engagements: {
      nom: 'Engagements et aviation',
      ajout: 'Ajouter un engagement',
      sansTitre: 'Nouvel engagement',
      champs: [
        { cle: 'titre', nom: 'Titre', type: 'texte', requis: true },
        {
          cle: 'date',
          nom: 'Date',
          type: 'texte',
          aide: 'Texte libre, par exemple « depuis 2023 ».',
        },
        { cle: 'texte', nom: 'Texte', type: 'long' },
        { cle: 'images', nom: 'Images', type: 'images' },
      ],
    },
  };

  Editeur.configuration = {
    RUBRIQUES,

    /** Rubrique affichée à l'ouverture d'un fichier. */
    RUBRIQUE_INITIALE: 'experiences',

    /** Version du format de contenu.json comprise par cet éditeur. */
    VERSION_FORMAT: 1,

    /** Nombre d'expériences affichées dans la traînée de l'avion. */
    MAX_A_LA_UNE: 4,

    /** Plus grand côté d'une image après réduction, en pixels. */
    COTE_MAX_IMAGE: 1920,

    /** Qualité de l'encodage WebP, de 0 à 1. */
    QUALITE_IMAGE: 0.86,

    /** Durée d'affichage d'une annonce, en millisecondes. */
    DUREE_ANNONCE: 12000,

    MOIS: [
      'janvier',
      'février',
      'mars',
      'avril',
      'mai',
      'juin',
      'juillet',
      'août',
      'septembre',
      'octobre',
      'novembre',
      'décembre',
    ],
  };
})((window.Editeur ||= {}));
