/**
 * @file Lecture et écriture de contenu.json, sans aucun affichage.
 *
 * Le format est décrit dans FORMAT-CONTENU.md. Un champ inconnu est conservé
 * tel quel, pour ne rien perdre si le site évolue avant l'éditeur.
 */
(function (Editeur) {
  'use strict';

  const { RUBRIQUES, VERSION_FORMAT, MOIS } = Editeur.configuration;
  const { creerIdentifiant } = Editeur.outils;
  const { masquer, demasquer } = Editeur.adresseEmail;

  const TYPES_LISTE = ['lignes', 'liens', 'images'];
  const IDENTIFIANT_VALIDE = /^[a-z0-9-]+$/;

  /** Vrai pour un objet JSON { … }, faux pour une liste, un texte ou null. */
  function estObjet(valeur) {
    return valeur !== null && typeof valeur === 'object' && !Array.isArray(valeur);
  }

  /**
   * Donne les éléments d'une rubrique sous forme de liste, même pour une fiche unique.
   *
   * @param {Object} contenu
   * @param {string} rubrique
   * @returns {Object[]}
   */
  function elementsDe(contenu, rubrique) {
    return RUBRIQUES[rubrique].unique ? [contenu[rubrique]] : contenu[rubrique];
  }

  /**
   * Lit le texte de contenu.json et vérifie sa forme.
   *
   * @param {string} texte
   * @returns {Object} Contenu prêt à être modifié, avec toutes ses rubriques.
   * @throws {Error} Avec un message à afficher, si le fichier est inutilisable.
   */
  function lire(texte) {
    const contenu = decoderJson(texte);
    verifierEntete(contenu);

    contenu.version = VERSION_FORMAT;
    for (const [rubrique, { unique }] of Object.entries(RUBRIQUES)) {
      contenu[rubrique] ??= unique ? {} : [];
      normaliserRubrique(contenu, rubrique);
    }
    afficherEmail(contenu.profil);
    return contenu;
  }

  /** Remplace l'adresse masquée du fichier par l'adresse en clair, à modifier. */
  function afficherEmail(profil) {
    if (typeof profil.emailMasque === 'string') {
      profil.email = demasquer(profil.emailMasque);
    }
    delete profil.emailMasque;
  }

  /**
   * Prépare le contenu nettoyé pour l'écriture : l'adresse e-mail y est masquée.
   *
   * @param {Object} contenu
   * @returns {string} Texte de contenu.json.
   */
  function ecrire(contenu) {
    const { email, ...profil } = contenu.profil;
    if (email) {
      profil.emailMasque = masquer(email);
    }
    return `${JSON.stringify({ ...contenu, profil }, null, 2)}\n`;
  }

  /** Décode le JSON et explique l'erreur s'il est endommagé. */
  function decoderJson(texte) {
    try {
      // Certains éditeurs de texte ajoutent une marque invisible (BOM) au début du fichier.
      return JSON.parse(texte.replace(/^\uFEFF/, ''));
    } catch (erreur) {
      throw new Error(
        `Ce fichier est endommagé et ne peut pas être lu. Utiliser une version précédente.\nDétail : ${erreur.message}`,
      );
    }
  }

  /** Refuse un fichier d'une autre nature ou d'une version inconnue. */
  function verifierEntete(contenu) {
    const connu =
      estObjet(contenu) && Object.keys(RUBRIQUES).some((rubrique) => rubrique in contenu);
    if (!connu) {
      throw new Error(
        'Ce fichier n’est pas un contenu de CV : aucune des rubriques attendues n’a été trouvée.',
      );
    }
    if (contenu.version !== undefined && contenu.version !== VERSION_FORMAT) {
      throw new Error(
        `Ce fichier utilise la version ${contenu.version} du format, que cet éditeur ne connaît pas.`,
      );
    }
  }

  /** Vérifie la forme d'une rubrique et de tous ses éléments. */
  function normaliserRubrique(contenu, rubrique) {
    const { nom, unique, champs } = RUBRIQUES[rubrique];
    const formeCorrecte = unique ? estObjet(contenu[rubrique]) : Array.isArray(contenu[rubrique]);
    if (!formeCorrecte || !elementsDe(contenu, rubrique).every(estObjet)) {
      throw erreurDeForme(nom);
    }

    const identifiants = new Set();
    for (const element of elementsDe(contenu, rubrique)) {
      for (const champ of champs) {
        normaliserChamp(element, champ, nom);
      }
      if (!unique) {
        assurerIdentifiant(element, identifiants);
      }
    }
  }

  /** Vérifie la forme d'un champ et convertit les valeurs simples dans le bon type. */
  function normaliserChamp(element, { cle, type }, nomRubrique) {
    const valeur = element[cle];
    if (valeur === undefined) {
      return;
    }
    if (valeur === null) {
      delete element[cle];
      return;
    }

    const attenduListe = TYPES_LISTE.includes(type);
    if (attenduListe !== Array.isArray(valeur)) {
      throw erreurDeForme(nomRubrique);
    }

    if (type === 'lignes') {
      if (valeur.some((ligne) => typeof ligne === 'object')) {
        throw erreurDeForme(nomRubrique);
      }
      element[cle] = valeur.map(String);
    } else if (attenduListe) {
      if (!valeur.every(estObjet)) {
        throw erreurDeForme(nomRubrique);
      }
    } else if (type === 'case') {
      element[cle] = valeur === true;
    } else if (typeof valeur === 'object') {
      throw erreurDeForme(nomRubrique);
    } else {
      element[cle] = String(valeur);
    }
  }

  /** Prépare l'erreur affichée quand une rubrique est mal formée. */
  function erreurDeForme(nomRubrique) {
    return new Error(`La rubrique « ${nomRubrique} » de ce fichier n’a pas la forme attendue.`);
  }

  /** Garantit un identifiant valide et unique, sans changer ceux qui le sont déjà. */
  function assurerIdentifiant(element, dejaPris) {
    const valide = typeof element.id === 'string' && IDENTIFIANT_VALIDE.test(element.id);
    if (!valide || dejaPris.has(element.id)) {
      element.id = creerIdentifiant(element.titre, dejaPris);
    }
    dejaPris.add(element.id);
  }

  /**
   * Prépare une copie propre à enregistrer : espaces superflus et lignes vides
   * retirés, liens vers un projet supprimé effacés. L'original n'est pas modifié.
   *
   * @param {Object} contenu
   * @returns {Object}
   */
  function nettoyer(contenu) {
    const copie = structuredClone(contenu);
    const projets = new Set(copie.projets.map((projet) => projet.id));

    for (const [rubrique, { champs }] of Object.entries(RUBRIQUES)) {
      for (const element of elementsDe(copie, rubrique)) {
        for (const { cle, type } of champs) {
          if (element[cle] !== undefined) {
            element[cle] = nettoyerValeur(element[cle], type);
          }
          if (type === 'projet' && element[cle] && !projets.has(element[cle])) {
            element[cle] = '';
          }
        }
      }
    }
    return copie;
  }

  /** Nettoie une valeur selon le type de son champ. */
  function nettoyerValeur(valeur, type) {
    const net = (texte) => String(texte ?? '').trim();

    switch (type) {
      case 'case':
        return valeur;
      case 'lignes':
        return valeur.map(net).filter(Boolean);
      case 'liens':
        return valeur
          .map((lien) => ({ ...lien, texte: net(lien.texte), url: net(lien.url) }))
          .filter((lien) => lien.texte || lien.url);
      case 'images':
        return valeur.map((image) => ({
          ...image,
          alt: net(image.alt),
          legende: net(image.legende),
        }));
      default:
        return net(valeur);
    }
  }

  /**
   * Crée un élément vide pour une rubrique.
   *
   * @param {Object} contenu
   * @param {string} rubrique
   * @returns {Object}
   */
  function creerElementVide(contenu, rubrique) {
    const { champs, sansTitre } = RUBRIQUES[rubrique];
    const identifiants = new Set(contenu[rubrique].map((element) => element.id));
    const element = { id: creerIdentifiant(sansTitre, identifiants) };

    for (const { cle, type } of champs) {
      if (TYPES_LISTE.includes(type)) {
        element[cle] = [];
      } else {
        element[cle] = type === 'case' ? false : '';
      }
    }
    return element;
  }

  /**
   * Liste les noms de fichier de toutes les images utilisées dans le contenu.
   *
   * @param {Object} contenu
   * @returns {Set<string>}
   */
  function imagesUtilisees(contenu) {
    const noms = new Set();
    for (const rubrique of Object.keys(RUBRIQUES)) {
      for (const element of elementsDe(contenu, rubrique)) {
        for (const image of element.images || []) {
          noms.add(image.fichier);
        }
      }
    }
    return noms;
  }

  /**
   * Écrit la période d'une expérience en toutes lettres.
   *
   * @example
   * ecrirePeriode({ debut: '2026-06', fin: '' }) // 'depuis juin 2026'
   *
   * @param {{debut?: string, fin?: string}} experience
   * @returns {string}
   */
  function ecrirePeriode({ debut, fin }) {
    const ecrireDate = (date) => {
      const [annee, mois] = date.split('-');
      return [MOIS[mois - 1], annee].filter(Boolean).join(' ');
    };
    if (!debut) {
      return '';
    }
    return fin ? `${ecrireDate(debut)} à ${ecrireDate(fin)}` : `depuis ${ecrireDate(debut)}`;
  }

  Editeur.contenu = {
    lire,
    ecrire,
    nettoyer,
    elementsDe,
    creerElementVide,
    imagesUtilisees,
    ecrirePeriode,
  };
})((window.Editeur ||= {}));
