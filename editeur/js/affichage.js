/**
 * @file Affichage général : onglets, barre du haut et menu des rubriques.
 *
 * La liste des éléments est dans liste.js et la fiche dans fiche.js. Chaque
 * fonction « afficher… » reconstruit sa zone à partir de l'état (etat.js).
 */
(function (Editeur) {
  'use strict';

  const { RUBRIQUES } = Editeur.configuration;
  const { parId, creerElement } = Editeur.outils;
  const etat = Editeur.etat;

  /** Reconstruit les trois zones de l'atelier. */
  function afficher() {
    afficherRubriques();
    Editeur.liste.afficherListe();
    Editeur.fiche.afficherFiche();
    afficherEtat();
  }

  /**
   * Affiche un des deux onglets.
   *
   * @param {'contenu'|'tutoriel'} nom
   */
  function afficherOnglet(nom) {
    for (const onglet of ['contenu', 'tutoriel']) {
      parId(onglet).hidden = onglet !== nom;
      parId(`onglet-${onglet}`).setAttribute('aria-selected', String(onglet === nom));
    }
    window.scrollTo(0, 0);
  }

  /** Affiche dans la barre du haut s'il reste des modifications à enregistrer. */
  function afficherEtat() {
    const zone = parId('etat');
    zone.classList.toggle('modifie', etat.modifie && !etat.estExemple);
    if (etat.estExemple) {
      zone.textContent = 'Exemple, sans enregistrement';
    } else {
      zone.textContent = etat.modifie ? 'Modifications non enregistrées' : etat.nomFichier;
    }
  }

  /** Affiche le menu des rubriques, avec le nombre d'éléments de chacune. */
  function afficherRubriques() {
    const boutons = Object.entries(RUBRIQUES).map(([rubrique, { nom, unique }]) =>
      creerElement(
        'button',
        {
          'aria-current': rubrique === etat.rubrique ? 'true' : undefined,
          onclick: () => {
            choisir(rubrique, 0);
            parId('rubriques').querySelector('[aria-current]').focus();
          },
        },
        nom,
        !unique && creerElement('span', {}, String(etat.contenu[rubrique].length)),
      ),
    );

    parId('rubriques').replaceChildren(...boutons);
  }

  /**
   * Affiche un élément du contenu.
   *
   * @param {string} rubrique
   * @param {number} index
   */
  function choisir(rubrique, index) {
    etat.rubrique = rubrique;
    etat.index = index;
    afficher();
    window.scrollTo(0, 0);
  }

  Editeur.affichage = { afficher, afficherEtat, afficherOnglet, choisir };
})((window.Editeur ||= {}));
