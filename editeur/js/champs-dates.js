/**
 * @file Champs de date : date simple et date de fin avec la case « En cours ».
 */
(function (Editeur) {
  'use strict';

  const { creerElement } = Editeur.outils;
  const { MOIS } = Editeur.configuration;
  const { classeSaisie, creerCadreGroupe } = Editeur.champsCommuns;
  const etat = Editeur.etat;

  /** Date enregistrée sous la forme AAAA-MM, ou AAAA sans mois. */
  function creerDate(contexte) {
    return creerCadreGroupe(
      contexte,
      creerElement('div', { class: 'dates' }, creerSaisiesDate(contexte, false)),
    );
  }

  /** Date de fin : une date vide veut dire « en cours ». */
  function creerDateFin(contexte) {
    const { element, champ, signaler, redessiner } = contexte;
    const enCours = !element[champ.cle] && !etat.finsObligatoires.has(element);

    const caseEnCours = creerElement('input', {
      type: 'checkbox',
      checked: enCours,
      onchange: (evenement) => {
        if (evenement.target.checked) {
          etat.finsObligatoires.delete(element);
        } else {
          etat.finsObligatoires.add(element);
        }
        element[champ.cle] = '';
        signaler();
        redessiner().querySelector('[type=checkbox]').focus();
      },
    });

    return creerCadreGroupe(
      contexte,
      creerElement(
        'div',
        { class: 'dates' },
        creerSaisiesDate(contexte, enCours),
        creerElement('label', { class: 'case' }, caseEnCours, 'En cours'),
      ),
    );
  }

  /** Choix du mois et saisie de l'année, communs aux deux types de date. */
  function creerSaisiesDate({ element, champ, erreurs, signaler }, desactive) {
    const [annee = '', mois = ''] = (element[champ.cle] || '').split('-');

    const options = MOIS.map((nom, index) => {
      const valeur = String(index + 1).padStart(2, '0');
      return creerElement('option', { value: valeur, selected: valeur === mois }, nom);
    });
    const choixMois = creerElement(
      'select',
      {
        class: classeSaisie(erreurs),
        disabled: desactive,
        'aria-label': `${champ.nom}, mois`,
        onchange: enregistrerDate,
      },
      creerElement('option', { value: '' }, 'Mois (facultatif)'),
      options,
    );

    const saisieAnnee = creerElement('input', {
      class: classeSaisie(erreurs),
      value: annee,
      disabled: desactive,
      inputMode: 'numeric',
      maxLength: 4,
      placeholder: 'Année',
      'aria-label': `${champ.nom}, année`,
      oninput: enregistrerDate,
    });

    /** Assemble le mois et l'année dans le contenu. */
    function enregistrerDate() {
      if (champ.type === 'fin') {
        etat.finsObligatoires.add(element);
      }
      element[champ.cle] = [saisieAnnee.value.trim(), choixMois.value].join('-').replace(/-$/, '');
      signaler();
    }

    return [choixMois, saisieAnnee];
  }

  Editeur.champsDates = { creerDate, creerDateFin };
})((window.Editeur ||= {}));
