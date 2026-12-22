/**
 * @file Champ « Images » : vignettes, ordre, suppression et zone de dépôt.
 */
(function (Editeur) {
  'use strict';

  const { creerElement, deplacer } = Editeur.outils;
  const { annoncer, masquerAnnonce } = Editeur.messages;
  const { creerCadreGroupe } = Editeur.champsCommuns;
  const etat = Editeur.etat;

  /**
   * Champ « Images » complet.
   *
   * @param {Object} contexte Voir le type Contexte dans champs-communs.js.
   * @returns {HTMLElement}
   */
  function creerImages(contexte) {
    const images = contexte.element.images || [];
    return creerCadreGroupe(
      contexte,
      images.length > 0 &&
        creerElement(
          'div',
          { class: 'images' },
          images.map((image, index) => creerCarte(contexte, images, image, index)),
        ),
      creerZoneDepot(contexte),
    );
  }

  /** Carte d'une image : vignette, description, légende et boutons. */
  function creerCarte({ signaler, redessiner }, images, image, index) {
    const creerSaisie = (nom, cle, indication) =>
      creerElement(
        'label',
        {},
        nom,
        creerElement('input', {
          value: image[cle] ?? '',
          placeholder: indication,
          oninput: (evenement) => {
            image[cle] = evenement.target.value;
            signaler();
          },
        }),
      );

    /** Change l'image de place. */
    function bouger(vers) {
      deplacer(images, index, vers);
      signaler();
      redessiner().querySelectorAll('figure')[vers].querySelector('button:not(:disabled)').focus();
    }

    /** Retire l'image, avec possibilité d'annuler. */
    function supprimer() {
      images.splice(index, 1);
      signaler();
      redessiner().querySelector('.depot button').focus();
      annoncer('Image supprimée.', () => {
        images.splice(index, 0, image);
        signaler();
        Editeur.affichage.afficher();
      });
    }

    const creerBouton = (texte, nom, action, desactive) =>
      creerElement(
        'button',
        {
          class: texte.length === 1 ? 'icone' : undefined,
          title: nom,
          'aria-label': `${nom} l’image ${index + 1}`,
          disabled: desactive,
          onclick: action,
        },
        texte,
      );

    return creerElement(
      'figure',
      {},
      creerVignette(image),
      creerSaisie('Description', 'alt', 'Ce que montre l’image'),
      creerSaisie('Légende (facultatif)', 'legende', ''),
      creerElement(
        'div',
        { class: 'outils-image' },
        creerElement('span', {}, index === 0 && 'Image principale'),
        creerBouton('←', 'Avancer', () => bouger(index - 1), index === 0),
        creerBouton('→', 'Reculer', () => bouger(index + 1), index === images.length - 1),
        creerBouton('Supprimer', 'Supprimer', supprimer),
      ),
    );
  }

  /** Aperçu d'une image ajoutée, ou nom du fichier si elle est déjà en ligne. */
  function creerVignette({ fichier, alt }) {
    const ajoutee = etat.imagesAjoutees.get(fichier);
    if (!ajoutee) {
      return creerElement('div', { class: 'vignette' }, creerElement('code', {}, String(fichier)));
    }
    const adresse = URL.createObjectURL(ajoutee);
    const liberer = () => URL.revokeObjectURL(adresse);
    return creerElement('img', {
      class: 'vignette',
      src: adresse,
      alt: alt || fichier,
      draggable: false,
      onload: liberer,
      onerror: liberer,
    });
  }

  /** Zone où glisser des photos, avec un bouton pour les choisir. */
  function creerZoneDepot({ element, signaler }) {
    /** Ajoute les photos reçues et signale celles qui sont refusées. */
    async function recevoir(fichiers) {
      if (!fichiers.length) {
        return;
      }
      annoncer('Préparation des images…');
      const refuses = await Editeur.images.ajouter(element, fichiers);
      signaler();
      if (etat.elementChoisi() === element) {
        Editeur.fiche.afficherFiche();
      }
      if (refuses.length) {
        annoncer(
          `Format non pris en charge : ${refuses.join(', ')}. Formats acceptés : .jpg, .png, .webp et .svg.`,
        );
      } else {
        masquerAnnonce();
      }
    }

    const selecteur = creerElement('input', {
      type: 'file',
      accept: 'image/*',
      multiple: true,
      hidden: true,
      onchange: (evenement) => recevoir([...evenement.target.files]),
    });

    return creerElement(
      'div',
      {
        class: 'depot',
        ondragover: (evenement) => {
          evenement.preventDefault();
          evenement.currentTarget.classList.add('survol');
        },
        ondragleave: (evenement) => evenement.currentTarget.classList.remove('survol'),
        ondrop: (evenement) => {
          evenement.preventDefault();
          evenement.currentTarget.classList.remove('survol');
          recevoir([...evenement.dataTransfer.files]);
        },
      },
      creerElement('button', { onclick: () => selecteur.click() }, 'Ajouter des images'),
      selecteur,
      creerElement('p', {}, 'Ou glisser les photos ici. Elles sont réduites automatiquement.'),
    );
  }

  Editeur.champsImages = { creerImages };
})((window.Editeur ||= {}));
