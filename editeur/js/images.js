/**
 * @file Préparation des images ajoutées : réduction, conversion et nom de fichier.
 */
(function (Editeur) {
  'use strict';

  const { COTE_MAX_IMAGE, QUALITE_IMAGE } = Editeur.configuration;
  const { creerElement } = Editeur.outils;
  const etat = Editeur.etat;

  const TYPE_SVG = 'image/svg+xml';
  const EXTENSIONS = { 'image/webp': 'webp', 'image/png': 'png', [TYPE_SVG]: 'svg' };

  /**
   * Réduit une image et la convertit en WebP.
   * La conversion retire aussi les métadonnées, comme le lieu de prise de vue.
   *
   * @param {File} fichier
   * @returns {Promise<Blob>} Un SVG est rendu tel quel, car il n'a pas de taille en pixels.
   * @throws {Error} Si le navigateur ne sait pas lire l'image.
   */
  async function preparer(fichier) {
    if (fichier.type === TYPE_SVG) {
      return fichier;
    }

    const image = await createImageBitmap(fichier);
    const echelle = Math.min(1, COTE_MAX_IMAGE / Math.max(image.width, image.height));
    const toile = creerElement('canvas', {
      width: Math.max(1, Math.round(image.width * echelle)),
      height: Math.max(1, Math.round(image.height * echelle)),
    });
    const pinceau = toile.getContext('2d');
    pinceau.imageSmoothingQuality = 'high';
    pinceau.drawImage(image, 0, 0, toile.width, toile.height);
    image.close();

    // Un navigateur qui ne sait pas écrire le WebP rend un PNG à la place.
    const resultat = await new Promise((terminer) => {
      toile.toBlob(terminer, 'image/webp', QUALITE_IMAGE);
    });
    if (!resultat) {
      throw new Error('Conversion impossible');
    }
    return resultat;
  }

  /**
   * Choisit le nom de fichier d'une nouvelle image, par exemple « onera-20261222-184512.webp ».
   *
   * La date et l'heure évitent de reprendre le nom d'une image déjà en ligne :
   * l'éditeur n'ouvre que contenu.json et ne voit donc pas le dossier images.
   *
   * @param {string} base Début du nom, en général l'identifiant de l'élément.
   * @param {Blob} image
   * @returns {string}
   */
  function choisirNom(base, image) {
    const d = new Date();
    const deuxChiffres = (nombre) => String(nombre).padStart(2, '0');
    const jour = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(deuxChiffres).join('');
    const heure = [d.getHours(), d.getMinutes(), d.getSeconds()].map(deuxChiffres).join('');
    const extension = EXTENSIONS[image.type] || 'png';

    let nom = `${base}-${jour}-${heure}.${extension}`;
    for (let numero = 2; etat.imagesAjoutees.has(nom) || etat.imagesConnues.has(nom); numero++) {
      nom = `${base}-${jour}-${heure}-${numero}.${extension}`;
    }
    return nom;
  }

  /**
   * Prépare des photos et les ajoute à un élément du contenu.
   *
   * @param {Object} element Élément qui reçoit les images.
   * @param {File[]} fichiers
   * @returns {Promise<string[]>} Noms des fichiers refusés.
   */
  async function ajouter(element, fichiers) {
    const contenuDeDepart = etat.contenu;
    const refuses = [];

    for (const fichier of fichiers) {
      try {
        const image = await preparer(fichier);
        if (etat.contenu !== contenuDeDepart) {
          return []; // un autre contenu.json a été ouvert entre-temps
        }
        const nom = choisirNom(element.id, image);
        etat.imagesAjoutees.set(nom, image);
        element.images ??= [];
        element.images.push({ fichier: nom, alt: '', legende: '' });
      } catch {
        refuses.push(fichier.name);
      }
    }
    return refuses;
  }

  Editeur.images = { ajouter };
})((window.Editeur ||= {}));
