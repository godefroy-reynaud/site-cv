/**
 * @file Messages à l'écran : annonce courte en bas de page et fenêtre au centre.
 */
(function (Editeur) {
  'use strict';

  const { DUREE_ANNONCE } = Editeur.configuration;
  const { parId, creerElement } = Editeur.outils;

  let minuterie;

  /**
   * Affiche un message court, qui disparaît seul.
   *
   * @param {string} texte
   * @param {function(): void} [annuler] Si présent, ajoute un bouton « Annuler ».
   */
  function annoncer(texte, annuler) {
    clearTimeout(minuterie);
    const boutonAnnuler =
      annuler &&
      creerElement(
        'button',
        {
          onclick: () => {
            masquerAnnonce();
            annuler();
          },
        },
        'Annuler',
      );

    parId('annonce').replaceChildren(
      creerElement('span', {}, texte),
      ...(boutonAnnuler ? [boutonAnnuler] : []),
    );
    parId('annonce').hidden = false;
    minuterie = setTimeout(masquerAnnonce, DUREE_ANNONCE);
  }

  /** Masque l'annonce en cours. */
  function masquerAnnonce() {
    clearTimeout(minuterie);
    parId('annonce').hidden = true;
  }

  /**
   * Ouvre une fenêtre au-dessus de la page.
   *
   * @param {string} titre
   * @param {Array<Node|null|false>} contenu
   * @param {Node} [action] Lien ou bouton placé à gauche du bouton « Fermer ».
   */
  function ouvrirFenetre(titre, contenu, action) {
    masquerAnnonce();
    const fenetre = parId('fenetre');
    fenetre.replaceChildren(
      creerElement('h2', { id: 'fenetre-titre' }, titre),
      ...contenu.flat().filter(Boolean),
      creerElement(
        'div',
        { class: 'actions' },
        action,
        creerElement('button', { class: 'principal', onclick: fermerFenetre }, 'Fermer'),
      ),
    );
    fenetre.showModal();
  }

  /** Ferme la fenêtre. */
  function fermerFenetre() {
    parId('fenetre').close();
  }

  Editeur.messages = { annoncer, masquerAnnonce, ouvrirFenetre, fermerFenetre };
})((window.Editeur ||= {}));
