/**
 * @file Enregistrement : vérification, téléchargement et bilan des fichiers à envoyer.
 */
(function (Editeur) {
  'use strict';

  const { RUBRIQUES } = Editeur.configuration;
  const { parId, creerElement, telecharger } = Editeur.outils;
  const { nettoyer, ecrire, elementsDe, imagesUtilisees } = Editeur.contenu;
  const { verifier } = Editeur.validation;
  const { ouvrirFenetre, fermerFenetre } = Editeur.messages;
  const { afficherEtat, afficherOnglet } = Editeur.affichage;
  const { afficherFiche, allerALErreur } = Editeur.fiche;
  const etat = Editeur.etat;

  const NOM_CONTENU = 'contenu.json';
  const NOM_ARCHIVE = 'contenu-et-images.zip';

  /**
   * Vérifie le contenu, puis le fait télécharger.
   * Affiche les points à corriger s'il y en a, sinon le bilan.
   */
  async function enregistrer() {
    if (!etat.contenu || etat.estExemple || parId('fenetre').open) {
      return;
    }

    const contenu = nettoyer(etat.contenu);
    etat.erreurs = verifier(contenu, finObligatoire);
    afficherFiche();
    if (etat.erreurs.length) {
      afficherErreurs();
      return;
    }

    const utilisees = imagesUtilisees(contenu);
    const nouvelles = [...etat.imagesAjoutees].filter(([nom]) => utilisees.has(nom));
    const inutilisees = [...etat.imagesConnues].filter((nom) => !utilisees.has(nom));

    await telechargerContenu(contenu, nouvelles);

    nouvelles.forEach(([nom]) => etat.imagesConnues.add(nom));
    etat.elementsNouveaux = new WeakSet();
    etat.modifie = false;
    afficherEtat();
    afficherBilan(
      contenu,
      nouvelles.map(([nom]) => nom),
      inutilisees,
    );
  }

  /** Dit si une expérience doit avoir une date de fin (« En cours » décoché). */
  function finObligatoire(rubrique, index) {
    return etat.finsObligatoires.has(elementsDe(etat.contenu, rubrique)[index]);
  }

  /**
   * Télécharge contenu.json seul, ou une archive s'il y a de nouvelles images.
   * L'archive évite plusieurs téléchargements et garde le bon nom de chaque fichier.
   *
   * @param {Object} contenu
   * @param {Array<[string, Blob]>} images Paires [nom, image].
   */
  async function telechargerContenu(contenu, images) {
    const json = new Blob([ecrire(contenu)], { type: 'application/json' });

    if (!images.length) {
      telecharger(NOM_CONTENU, json);
      return;
    }
    const archive = await Editeur.zip.creer([
      { nom: NOM_CONTENU, contenu: json },
      ...images.map(([nom, image]) => ({ nom: `images/${nom}`, contenu: image })),
    ]);
    telecharger(NOM_ARCHIVE, archive);
  }

  /** Affiche les points à corriger, chacun avec un lien vers son champ. */
  function afficherErreurs() {
    const nombre = etat.erreurs.length;
    const lignes = etat.erreurs.map((erreur) =>
      creerElement(
        'li',
        {},
        creerElement(
          'button',
          {
            class: 'lien',
            onclick: () => {
              fermerFenetre();
              allerALErreur(erreur);
            },
          },
          `${erreur.lieu}. ${erreur.message}`,
        ),
      ),
    );

    ouvrirFenetre(nombre === 1 ? '1 point à corriger' : `${nombre} points à corriger`, [
      creerElement(
        'p',
        {},
        'Le fichier n’a pas été téléchargé. Cliquer sur une ligne pour afficher le champ concerné.',
      ),
      creerElement('ul', {}, lignes),
    ]);
  }

  /**
   * Affiche les fichiers à placer dans le dépôt Git et ceux à y supprimer.
   *
   * @param {Object} contenu
   * @param {string[]} nouvelles Images à ajouter.
   * @param {string[]} inutilisees Images du site qui ne servent plus.
   */
  function afficherBilan(contenu, nouvelles, inutilisees) {
    const creerListe = (noms) =>
      creerElement(
        'ul',
        {},
        noms.map((nom) => creerElement('li', {}, creerElement('code', {}, nom))),
      );
    const dansImages = (nom) => `images/${nom}`;
    const sansDescription = titresSansDescription(contenu);

    ouvrirFenetre(
      'Fichier téléchargé',
      [
        creerElement(
          'p',
          {},
          nouvelles.length
            ? `L’archive ${NOM_ARCHIVE} contient le nouveau contenu et les images ajoutées. L’extraire avant de continuer.`
            : `Le nouveau ${NOM_CONTENU} est dans le dossier des téléchargements.`,
        ),
        creerElement('h3', {}, 'À placer dans code-source/public'),
        creerListe([...nouvelles.map(dansImages), NOM_CONTENU]),
        inutilisees.length > 0 && [
          creerElement('h3', {}, 'Images devenues inutiles, à supprimer de code-source/public'),
          creerListe(inutilisees.map(dansImages)),
        ],
        sansDescription.length > 0 &&
          creerElement(
            'p',
            { class: 'note' },
            `Description d’image manquante : ${sansDescription.join(', ')}.`,
          ),
      ],
      creerElement(
        'button',
        {
          class: 'lien',
          onclick: () => {
            fermerFenetre();
            afficherOnglet('tutoriel');
          },
        },
        'Consulter le tutoriel',
      ),
    );
  }

  /** Titres des éléments dont au moins une image n'a pas de description. */
  function titresSansDescription(contenu) {
    return Object.keys(RUBRIQUES)
      .flatMap((rubrique) => elementsDe(contenu, rubrique))
      .filter((element) => (element.images || []).some((image) => !image.alt))
      .map((element) => element.titre);
  }

  Editeur.enregistrement = { enregistrer };
})((window.Editeur ||= {}));
