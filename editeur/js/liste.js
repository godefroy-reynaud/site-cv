/**
 * @file Liste des éléments d'une rubrique : sélection, flèches et glisser-déposer.
 */
(function (Editeur) {
  'use strict';

  const { RUBRIQUES, MAX_A_LA_UNE } = Editeur.configuration;
  const { parId, creerElement } = Editeur.outils;
  const { ecrirePeriode } = Editeur.contenu;
  const actions = Editeur.actions;
  const etat = Editeur.etat;

  /** Position de l'élément en train d'être glissé, ou null. */
  let indexGlisse = null;

  /** Affiche la liste de la rubrique choisie, sauf pour une fiche unique. */
  function afficherListe() {
    const { unique, ajout } = RUBRIQUES[etat.rubrique];
    const zone = parId('liste');
    zone.hidden = Boolean(unique);
    parId('atelier').classList.toggle('sans-liste', Boolean(unique));
    if (unique) {
      return;
    }

    const elements = etat.contenu[etat.rubrique];
    const defilement = zone.scrollTop;
    zone.replaceChildren(
      elements.length
        ? creerElement('ol', {}, elements.map(creerLigneListe))
        : creerElement('p', {}, 'Rubrique vide.'),
      ...creerAlerteALaUne(elements),
      creerElement('button', { class: 'ajouter', onclick: actions.ajouter }, ajout),
    );
    zone.scrollTop = defilement;
  }

  /** Ligne de la liste : titre, détail et flèches. */
  function creerLigneListe(element, index, elements) {
    const nom = element.titre || RUBRIQUES[etat.rubrique].sansTitre;
    const detail = resumer(element);
    const choisi = index === etat.index;

    const boutonTitre = creerElement(
      'button',
      {
        class: 'titre',
        'aria-current': choisi ? 'true' : undefined,
        onclick: () => {
          Editeur.affichage.choisir(etat.rubrique, index);
          parId('liste').querySelector('[aria-current]').focus();
        },
      },
      nom,
      detail && creerElement('small', {}, detail),
      element.aLaUne && creerElement('small', { class: 'a-la-une' }, 'À la une'),
    );

    const creerFleche = (symbole, sens, vers) =>
      creerElement(
        'button',
        {
          class: 'icone',
          title: sens,
          'aria-label': `${sens} ${nom}`,
          disabled: vers < 0 || vers >= elements.length,
          onclick: () => {
            actions.bouger(index, vers);
            const ligne = parId('liste').querySelectorAll('li')[vers];
            (
              ligne.querySelector(`[title=${sens}]:not(:disabled)`) || ligne.querySelector('.titre')
            ).focus();
          },
        },
        symbole,
      );

    return creerElement(
      'li',
      {
        class: choisi ? 'choisi' : undefined,
        draggable: true,
        ...creerGlisserDeposer(index, nom),
      },
      boutonTitre,
      creerFleche('↑', 'Monter', index - 1),
      creerFleche('↓', 'Descendre', index + 1),
    );
  }

  /** Évènements qui permettent de réordonner la liste à la souris. */
  function creerGlisserDeposer(index, nom) {
    return {
      ondragstart: (evenement) => {
        indexGlisse = index;
        evenement.dataTransfer.effectAllowed = 'move';
        evenement.dataTransfer.setData('text/plain', nom);
      },
      ondragover: (evenement) => {
        if (indexGlisse !== null) {
          evenement.preventDefault();
          evenement.currentTarget.classList.add('cible');
        }
      },
      ondragleave: (evenement) => evenement.currentTarget.classList.remove('cible'),
      ondrop: (evenement) => {
        if (indexGlisse !== null) {
          evenement.preventDefault();
          const depuis = indexGlisse;
          indexGlisse = null;
          actions.bouger(depuis, index);
        }
      },
      ondragend: () => {
        indexGlisse = null;
      },
    };
  }

  /** Détail affiché sous le titre d'un élément, selon ce qu'il contient. */
  function resumer(element) {
    if (etat.rubrique === 'experiences') {
      return [element.organisation, ecrirePeriode(element)].filter(Boolean).join(', ');
    }
    if (element.grand) {
      return 'Grand bloc';
    }
    return element.date || (element.technologies || element.elements || []).slice(0, 3).join(', ');
  }

  /** Alerte affichée s'il y a trop d'expériences à la une. */
  function creerAlerteALaUne(elements) {
    const nombre = elements.filter((element) => element.aLaUne).length;
    if (etat.rubrique !== 'experiences' || nombre <= MAX_A_LA_UNE) {
      return [];
    }
    return [
      creerElement(
        'p',
        { class: 'alerte' },
        `${nombre} expériences sont à la une. Le site en affiche ${MAX_A_LA_UNE} au maximum.`,
      ),
    ];
  }

  Editeur.liste = { afficherListe };
})((window.Editeur ||= {}));
