/**
 * @file Champs à saisie unique : texte, texte long, case à cocher et listes déroulantes.
 *
 * Le type Contexte, reçu par chaque fonction, est décrit dans champs-communs.js.
 */
(function (Editeur) {
  'use strict';

  const { creerElement } = Editeur.outils;
  const { idSaisie, classeSaisie, creerAide, creerCadreSimple } = Editeur.champsCommuns;
  const etat = Editeur.etat;

  /** Texte sur une ligne. */
  function creerTexte(contexte) {
    return creerSaisieTexte(contexte, 'input');
  }

  /** Texte sur plusieurs lignes. */
  function creerTexteLong(contexte) {
    return creerSaisieTexte(contexte, 'textarea');
  }

  /** Partie commune aux deux types de texte ; la balise est « input » ou « textarea ». */
  function creerSaisieTexte(contexte, balise) {
    const { element, champ, erreurs, signaler } = contexte;
    return creerCadreSimple(
      contexte,
      creerElement(balise, {
        id: idSaisie(champ),
        class: classeSaisie(erreurs),
        value: element[champ.cle] ?? '',
        autocomplete: 'off',
        'aria-describedby': champ.aide ? `${idSaisie(champ)}-aide` : undefined,
        oninput: (evenement) => {
          element[champ.cle] = evenement.target.value;
          signaler();
        },
      }),
    );
  }

  /** Case à cocher. */
  function creerCase({ element, champ, signaler }) {
    const saisie = creerElement('input', {
      type: 'checkbox',
      checked: Boolean(element[champ.cle]),
      onchange: (evenement) => {
        element[champ.cle] = evenement.target.checked;
        signaler();
      },
    });
    return creerElement(
      'div',
      { class: 'champ', 'data-champ': champ.cle },
      creerElement(
        'label',
        { class: 'case' },
        saisie,
        creerElement('span', {}, creerElement('strong', {}, champ.nom), creerAide(champ)),
      ),
    );
  }

  /** Liste déroulante dont les choix sont décrits dans configuration.js. */
  function creerChoix(contexte) {
    return creerListeDeroulante(contexte, Object.entries(contexte.champ.options));
  }

  /** Liste déroulante des projets existants. */
  function creerChoixProjet(contexte) {
    const projets = etat.contenu.projets.map(({ id, titre }) => [id, titre || 'Projet sans titre']);
    return creerListeDeroulante(contexte, projets);
  }

  /**
   * Partie commune aux deux listes déroulantes.
   *
   * @param {Contexte} contexte
   * @param {Array<[string, string]>} choix Paires [valeur enregistrée, nom affiché].
   * @returns {HTMLElement}
   */
  function creerListeDeroulante(contexte, choix) {
    const { element, champ, signaler } = contexte;
    return creerCadreSimple(
      contexte,
      creerElement(
        'select',
        {
          id: idSaisie(champ),
          onchange: (evenement) => {
            element[champ.cle] = evenement.target.value;
            signaler();
          },
        },
        creerElement('option', { value: '' }, champ.type === 'projet' ? 'Aucun' : 'Aucune'),
        choix.map(([valeur, nom]) =>
          creerElement('option', { value: valeur, selected: valeur === element[champ.cle] }, nom),
        ),
      ),
    );
  }

  Editeur.champsSimples = { creerTexte, creerTexteLong, creerCase, creerChoix, creerChoixProjet };
})((window.Editeur ||= {}));
