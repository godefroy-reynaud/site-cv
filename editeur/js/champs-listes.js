/**
 * @file Champs en liste : lignes de texte et liens.
 */
(function (Editeur) {
  'use strict';

  const { creerElement, deplacer } = Editeur.outils;
  const { classeSaisie, creerCadreGroupe } = Editeur.champsCommuns;
  const { annoncer } = Editeur.messages;

  /** Liste de textes courts. La touche Entrée ajoute une ligne. */
  function creerLignes(contexte) {
    const { element, champ, signaler } = contexte;

    return creerListe(contexte, {
      ligneVide: () => '',
      estVide: (ligne) => !ligne.trim(),
      creerSaisies: (ligne, index, inserer) => [
        creerElement(champ.multiligne ? 'textarea' : 'input', {
          rows: champ.multiligne ? 1 : undefined,
          value: ligne,
          'aria-label': `${champ.nom}, ligne ${index + 1}`,
          oninput: (evenement) => {
            element[champ.cle][index] = evenement.target.value;
            signaler();
          },
          onkeydown: (evenement) => {
            if (evenement.key === 'Enter' && !evenement.shiftKey && !evenement.isComposing) {
              evenement.preventDefault();
              inserer(index + 1);
            }
          },
        }),
      ],
    });
  }

  /** Liste de liens, chacun avec un texte et une adresse. */
  function creerLiens(contexte) {
    const { erreurs, signaler } = contexte;

    const creerSaisie = (lien, cle, indication, index) =>
      creerElement('input', {
        class: classeSaisie(erreurs),
        value: lien[cle] ?? '',
        placeholder: indication,
        'aria-label': `${indication}, lien ${index + 1}`,
        oninput: (evenement) => {
          lien[cle] = evenement.target.value;
          signaler();
        },
      });

    return creerListe(contexte, {
      ligneVide: () => ({ texte: '', url: '' }),
      estVide: (lien) => !lien.texte && !lien.url,
      creerSaisies: (lien, index) => [
        creerSaisie(lien, 'texte', 'Texte du lien', index),
        creerSaisie(lien, 'url', 'https://…', index),
      ],
    });
  }

  /**
   * Liste dont les lignes s'ajoutent, se déplacent et se suppriment.
   *
   * @param {Contexte} contexte
   * @param {Object} modele
   * @param {function(): *} modele.ligneVide Valeur d'une nouvelle ligne.
   * @param {function(*): boolean} modele.estVide
   * @param {function(*, number, function(number): void): HTMLElement[]} modele.creerSaisies
   *   Construit les saisies d'une ligne.
   * @returns {HTMLElement}
   */
  function creerListe(contexte, { ligneVide, estVide, creerSaisies }) {
    const { element, champ, signaler, redessiner } = contexte;
    const lignes = element[champ.cle] || [];

    /** Redessine la liste et place le curseur sur une ligne. */
    function actualiser(indexActif) {
      signaler();
      const cadre = redessiner();
      const ligne = cadre.querySelectorAll('.ligne')[indexActif];
      (ligne?.querySelector('input, textarea') || cadre.querySelector('.ajouter')).focus();
    }

    /** Ajoute une ligne vide. */
    function inserer(index) {
      lignes.splice(index, 0, ligneVide());
      element[champ.cle] = lignes;
      actualiser(index);
    }

    /** Change une ligne de place. */
    function bouger(depuis, vers) {
      deplacer(lignes, depuis, vers);
      actualiser(vers);
    }

    /** Retire une ligne, avec possibilité d'annuler si elle n'était pas vide. */
    function supprimer(index) {
      const [retiree] = lignes.splice(index, 1);
      actualiser(Math.min(index, lignes.length - 1));
      if (!estVide(retiree)) {
        annoncer('Ligne supprimée.', () => {
          lignes.splice(index, 0, retiree);
          signaler();
          Editeur.affichage.afficher();
        });
      }
    }

    const creerBouton = (symbole, nom, index, action, desactive) =>
      creerElement(
        'button',
        {
          class: 'icone',
          title: nom,
          'aria-label': `${nom} la ligne ${index + 1}`,
          disabled: desactive,
          onclick: action,
        },
        symbole,
      );

    return creerCadreGroupe(
      contexte,
      lignes.map((ligne, index) =>
        creerElement(
          'div',
          { class: 'ligne' },
          creerSaisies(ligne, index, inserer),
          creerBouton('↑', 'Monter', index, () => bouger(index, index - 1), index === 0),
          creerBouton(
            '↓',
            'Descendre',
            index,
            () => bouger(index, index + 1),
            index === lignes.length - 1,
          ),
          creerBouton('✕', 'Supprimer', index, () => supprimer(index)),
        ),
      ),
      creerElement(
        'button',
        { class: 'ajouter', onclick: () => inserer(lignes.length) },
        champ.ajout,
      ),
    );
  }

  Editeur.champsListes = { creerLignes, creerLiens };
})((window.Editeur ||= {}));
