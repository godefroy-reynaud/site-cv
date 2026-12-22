/**
 * @file Actions sur les éléments d'une rubrique : ajouter, déplacer et supprimer.
 */
(function (Editeur) {
  'use strict';

  const { RUBRIQUES } = Editeur.configuration;
  const { parId, deplacer } = Editeur.outils;
  const { creerElementVide } = Editeur.contenu;
  const { annoncer } = Editeur.messages;
  const etat = Editeur.etat;

  /** Oublie les erreurs affichées : les positions des éléments ont changé. */
  function signalerChangementListe() {
    etat.erreurs = [];
    etat.modifie = true;
    Editeur.affichage.afficher();
  }

  /**
   * Change un élément de place dans la rubrique affichée.
   *
   * @param {number} depuis
   * @param {number} vers
   */
  function bouger(depuis, vers) {
    const elements = etat.contenu[etat.rubrique];
    const choisi = elements[etat.index];
    deplacer(elements, depuis, vers);
    etat.index = elements.indexOf(choisi);
    signalerChangementListe();
  }

  /** Ajoute un élément vide à la rubrique affichée et ouvre sa fiche. */
  function ajouter() {
    const elements = etat.contenu[etat.rubrique];
    const element = creerElementVide(etat.contenu, etat.rubrique);
    etat.elementsNouveaux.add(element);
    etat.finsObligatoires.add(element);

    etat.index = RUBRIQUES[etat.rubrique].ajoutEnTete ? 0 : elements.length;
    elements.splice(etat.index, 0, element);
    signalerChangementListe();
    window.scrollTo(0, 0);
    parId('fiche').querySelector('input').focus();
  }

  /** Supprime l'élément affiché, avec possibilité d'annuler. */
  function supprimer() {
    const { contenu, rubrique, index } = etat;
    const elements = contenu[rubrique];
    const [element] = elements.splice(index, 1);

    // Les expériences liées à un projet supprimé perdent ce lien.
    const liees =
      rubrique === 'projets'
        ? contenu.experiences.filter((experience) => experience.projet === element.id)
        : [];
    liees.forEach((experience) => {
      experience.projet = '';
    });

    etat.index = Math.max(0, Math.min(index, elements.length - 1));
    signalerChangementListe();
    parId('liste').querySelector('[aria-current], .ajouter').focus();

    annoncer(`« ${element.titre || RUBRIQUES[rubrique].sansTitre} » supprimé.`, () => {
      elements.splice(index, 0, element);
      liees.forEach((experience) => {
        experience.projet = element.id;
      });
      etat.rubrique = rubrique;
      etat.index = elements.indexOf(element);
      signalerChangementListe();
    });
  }

  Editeur.actions = { ajouter, bouger, supprimer };
})((window.Editeur ||= {}));
