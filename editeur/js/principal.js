/**
 * @file Point d'entrée : ouverture du fichier et branchement des boutons de la page.
 */
(function (Editeur) {
  'use strict';

  const { parId } = Editeur.outils;
  const etat = Editeur.etat;
  const affichage = Editeur.affichage;

  /**
   * Ouvre un fichier contenu.json choisi ou glissé dans la page.
   *
   * @param {File} [fichier]
   */
  async function ouvrirFichier(fichier) {
    if (!fichier) {
      return;
    }
    const zoneErreur = parId('erreur-ouverture');
    zoneErreur.hidden = true;
    try {
      const contenu = Editeur.contenu.lire(await fichier.text());
      demarrer(contenu, fichier.name);
    } catch (erreur) {
      zoneErreur.textContent = erreur.message;
      zoneErreur.hidden = false;
    }
  }

  /** Ouvre le contenu d'exemple, sur une copie pour garder l'original intact. */
  function ouvrirExemple() {
    demarrer(Editeur.contenu.lire(JSON.stringify(Editeur.EXEMPLE)), 'Exemple', true);
  }

  /** Passe de l'écran d'ouverture à l'atelier. */
  function demarrer(contenu, nom, estExemple = false) {
    etat.ouvrir(contenu, nom, estExemple);
    parId('ouverture').hidden = true;
    parId('atelier').hidden = false;
    parId('enregistrer').hidden = estExemple;
    affichage.afficher();
  }

  /** Relie les boutons de la page à leurs actions. */
  function brancherBoutons() {
    const selecteur = parId('fichier-contenu');
    parId('onglet-contenu').addEventListener('click', () => affichage.afficherOnglet('contenu'));
    parId('onglet-tutoriel').addEventListener('click', () => affichage.afficherOnglet('tutoriel'));
    parId('ouvrir').addEventListener('click', () => selecteur.click());
    parId('ouvrir-exemple').addEventListener('click', ouvrirExemple);
    parId('enregistrer').addEventListener('click', Editeur.enregistrement.enregistrer);
    selecteur.addEventListener('change', async () => {
      await ouvrirFichier(selecteur.files[0]);
      selecteur.value = ''; // permet de choisir de nouveau le même fichier
    });
  }

  /** Gère le clavier, la fermeture de la page et les fichiers glissés. */
  function brancherPage() {
    // Ctrl + S enregistre le contenu au lieu de la page web.
    document.addEventListener('keydown', (evenement) => {
      if ((evenement.ctrlKey || evenement.metaKey) && evenement.key.toLowerCase() === 's') {
        evenement.preventDefault();
        Editeur.enregistrement.enregistrer();
      }
    });

    // Le navigateur demande confirmation avant de perdre des modifications.
    window.addEventListener('beforeunload', (evenement) => {
      if (etat.modifie && !etat.estExemple) {
        evenement.preventDefault();
      }
    });

    // Un fichier lâché hors d'une zone prévue ne doit pas remplacer la page.
    const contientFichiers = (evenement) => evenement.dataTransfer.types.includes('Files');
    document.addEventListener('dragover', (evenement) => {
      if (contientFichiers(evenement)) {
        evenement.preventDefault();
      }
    });
    document.addEventListener('drop', (evenement) => {
      if (contientFichiers(evenement)) {
        evenement.preventDefault();
        if (!etat.contenu) {
          ouvrirFichier(evenement.dataTransfer.files[0]);
        }
      }
    });
  }

  brancherBoutons();
  brancherPage();
})((window.Editeur ||= {}));
