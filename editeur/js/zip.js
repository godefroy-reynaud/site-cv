/**
 * @file Création d'une archive .zip sans compression.
 *
 * Écrite ici pour ne dépendre d'aucune bibliothèque. Les images étant déjà
 * compressées, les compresser de nouveau n'apporterait rien.
 *
 * Structure d'une archive : un en-tête et un contenu par fichier, puis un
 * annuaire qui répète les en-têtes avec leur position, puis un bloc de fin.
 * Référence : https://pkware.cachefly.net/webdocs/casestudies/APPNOTE.TXT
 */
(function (Editeur) {
  'use strict';

  const SIGNATURE_FICHIER = 0x04034b50;
  const SIGNATURE_ANNUAIRE = 0x02014b50;
  const SIGNATURE_FIN = 0x06054b50;
  const VERSION_ZIP = 20;
  const NOMS_EN_UTF8 = 0x0800;

  /** Table de calcul de la somme de contrôle CRC-32. */
  const TABLE_CRC = Uint32Array.from({ length: 256 }, (_, valeur) => {
    for (let bit = 0; bit < 8; bit++) {
      valeur = valeur & 1 ? 0xedb88320 ^ (valeur >>> 1) : valeur >>> 1;
    }
    return valeur;
  });

  /**
   * Calcule la somme de contrôle CRC-32 exigée par le format.
   *
   * @param {Uint8Array} octets
   * @returns {number}
   */
  function calculerCrc(octets) {
    let crc = 0xffffffff;
    for (const octet of octets) {
      crc = TABLE_CRC[(crc ^ octet) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  /**
   * Écrit une suite de nombres, octet de poids faible en premier.
   *
   * @param {Array<[number, 2|4]>} nombres Paires [valeur, taille en octets].
   * @returns {Uint8Array}
   */
  function ecrireNombres(nombres) {
    const taille = nombres.reduce((total, [, octets]) => total + octets, 0);
    const vue = new DataView(new ArrayBuffer(taille));
    let position = 0;
    for (const [valeur, octets] of nombres) {
      if (octets === 2) {
        vue.setUint16(position, valeur, true);
      } else {
        vue.setUint32(position, valeur, true);
      }
      position += octets;
    }
    return new Uint8Array(vue.buffer);
  }

  /** Date et heure au format MS-DOS utilisé par les archives .zip. */
  function dateMsDos(date) {
    return {
      heure: (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1),
      jour: ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate(),
    };
  }

  /**
   * Crée une archive .zip.
   *
   * @param {Array<{nom: string, contenu: Blob}>} fichiers Le nom peut contenir un
   *   dossier, par exemple « images/photo.webp ».
   * @returns {Promise<Blob>}
   */
  async function creer(fichiers) {
    const { heure, jour } = dateMsDos(new Date());
    const donnees = [];
    const annuaire = [];
    let position = 0;

    for (const { nom, contenu } of fichiers) {
      const octetsNom = new TextEncoder().encode(nom);
      const octets = new Uint8Array(await contenu.arrayBuffer());

      // Partie identique dans l'en-tête du fichier et dans l'annuaire.
      const description = [
        [VERSION_ZIP, 2],
        [NOMS_EN_UTF8, 2],
        [0, 2], // méthode : aucune compression
        [heure, 2],
        [jour, 2],
        [calculerCrc(octets), 4],
        [octets.length, 4], // taille compressée
        [octets.length, 4], // taille réelle
        [octetsNom.length, 2],
        [0, 2], // champ supplémentaire
      ];

      const enTete = ecrireNombres([[SIGNATURE_FICHIER, 4], ...description]);
      donnees.push(enTete, octetsNom, octets);

      annuaire.push(
        ecrireNombres([
          [SIGNATURE_ANNUAIRE, 4],
          [VERSION_ZIP, 2],
          ...description,
          [0, 2], // commentaire
          [0, 2], // numéro de disque
          [0, 2], // attributs internes
          [0, 4], // attributs externes
          [position, 4],
        ]),
        octetsNom,
      );
      position += enTete.length + octetsNom.length + octets.length;
    }

    const tailleAnnuaire = annuaire.reduce((total, morceau) => total + morceau.length, 0);
    const fin = ecrireNombres([
      [SIGNATURE_FIN, 4],
      [0, 2], // numéro de ce disque
      [0, 2], // disque de l'annuaire
      [fichiers.length, 2],
      [fichiers.length, 2],
      [tailleAnnuaire, 4],
      [position, 4],
      [0, 2], // commentaire
    ]);
    return new Blob([...donnees, ...annuaire, fin], { type: 'application/zip' });
  }

  Editeur.zip = { creer };
})((window.Editeur ||= {}));
