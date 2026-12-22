/**
 * @file Fiche : le formulaire de l'élément choisi.
 */
(function (Editeur) {
  'use strict';

  const { RUBRIQUES } = Editeur.configuration;
  const { parId, creerElement, creerIdentifiant } = Editeur.outils;
  const etat = Editeur.etat;

  /** Affiche le formulaire de l'élément choisi. */
  function afficherFiche() {
    const { nom, unique, sansTitre, champs } = RUBRIQUES[etat.rubrique];
    const element = etat.elementChoisi();
    const zone = parId('fiche');

    if (!element) {
      zone.replaceChildren();
      return;
    }
    zone.replaceChildren(
      creerElement(
        'header',
        {},
        creerElement('h2', {}, unique ? nom : element.titre || sansTitre),
        !unique && creerElement('button', { onclick: Editeur.actions.supprimer }, 'Supprimer'),
      ),
      ...champs.map((champ) => construireChamp(element, champ)),
    );
  }

  /** Construit un champ et lui donne de quoi signaler ses changements. */
  function construireChamp(element, champ) {
    const { unique } = RUBRIQUES[etat.rubrique];
    const erreurs = etat.erreurs.filter(
      (erreur) =>
        erreur.rubrique === etat.rubrique &&
        (unique || erreur.index === etat.index) &&
        erreur.champ === champ.cle,
    );

    return Editeur.champs.construire({
      element,
      champ,
      erreurs: erreurs.map((erreur) => erreur.message),
      signaler: () => {
        if (champ.cle === 'titre' && !unique) {
          suivreTitre(element);
        }
        signalerModification();
      },
      redessiner: () => {
        const ancien = parId('fiche').querySelector(`[data-champ="${champ.cle}"]`);
        const nouveau = construireChamp(element, champ);
        ancien.replaceWith(nouveau);
        return nouveau;
      },
    });
  }

  /** Reporte le titre saisi en haut de la fiche et, pour un nouvel élément, dans son identifiant. */
  function suivreTitre(element) {
    const { sansTitre } = RUBRIQUES[etat.rubrique];
    const titre = element.titre || sansTitre;
    parId('fiche').querySelector('h2').textContent = titre;

    if (!etat.elementsNouveaux.has(element)) {
      return;
    }
    const autres = etat.contenu[etat.rubrique].filter((autre) => autre !== element);
    const ancienId = element.id;
    element.id = creerIdentifiant(titre, new Set(autres.map((autre) => autre.id)));

    if (etat.rubrique === 'projets') {
      for (const experience of etat.contenu.experiences) {
        if (experience.projet === ancienId) {
          experience.projet = element.id;
        }
      }
    }
  }

  /**
   * Affiche l'endroit d'une erreur et y place le curseur.
   *
   * @param {Object} erreur Voir le type Erreur dans validation.js.
   */
  function allerALErreur(erreur) {
    Editeur.affichage.afficherOnglet('contenu');
    Editeur.affichage.choisir(erreur.rubrique, erreur.index);
    const champ = parId('fiche').querySelector(`[data-champ="${erreur.champ}"]`);
    champ.scrollIntoView({ block: 'center' });
    (
      champ.querySelector('input.invalide') ||
      champ.querySelector('input:not([hidden]), textarea, button')
    ).focus();
  }

  /** Note une modification et met à jour les zones qui en dépendent. */
  function signalerModification() {
    etat.modifie = true;
    Editeur.affichage.afficherEtat();
    Editeur.liste.afficherListe();
  }

  Editeur.fiche = { afficherFiche, allerALErreur };
})((window.Editeur ||= {}));
