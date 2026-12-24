/**
 * @file Réglages de la construction du site.
 *
 * Les adresses des fichiers sont relatives : le dossier obtenu fonctionne quel que
 * soit son nom et son emplacement sur l'hébergement (/cv, /CV...).
 * Seule ADRESSE_DU_SITE est à changer si le site déménage.
 */
import fs from 'node:fs/promises';
import { defineConfig } from 'astro/config';

/**
 * Range les fichiers produits par Astro.
 * - Polices : Astro écrit leur adresse par rapport à la page, alors que le
 *   navigateur la lit par rapport au fichier CSS, déjà dans assets/.
 * - Fichiers chargés à la demande : même décalage d'adresse, dans les scripts.
 * - Script d'entrée : son nom automatique est illisible, il devient « page ».
 * @returns {import('astro').AstroIntegration}
 */
function rangerFichiers() {
  return {
    name: 'ranger-fichiers',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const assets = new URL('assets/', dir);
        const remplacer = async (fichier, avant, apres) => {
          const texte = await fs.readFile(fichier, 'utf8');
          await fs.writeFile(fichier, texte.replaceAll(avant, apres));
        };
        for (const nom of await fs.readdir(assets)) {
          if (nom.endsWith('.css')) {
            await remplacer(new URL(nom, assets), 'url(./assets/', 'url(./');
          }
          if (nom.endsWith('.js')) {
            await remplacer(new URL(nom, assets), '"./assets/', '"./');
          }
          if (nom.startsWith('Page.astro')) {
            const nouveauNom = `page.${nom.split('.').at(-2)}.js`;
            await fs.rename(new URL(nom, assets), new URL(nouveauNom, assets));
            await remplacer(new URL('index.html', dir), nom, nouveauNom);
          }
        }
      },
    },
  };
}

/** Adresse publique, lue par les moteurs de recherche et les aperçus de liens (LinkedIn...). */
const ADRESSE_DU_SITE = 'https://godefroyinformatique.fr/cv/';

export default defineConfig({
  site: ADRESSE_DU_SITE,
  integrations: [rangerFichiers()],
  build: {
    assets: 'assets',
    assetsPrefix: '.',
    inlineStylesheets: 'never',
  },
  vite: {
    build: {
      assetsInlineLimit: 0, // chaque police et chaque image reste un fichier
      chunkSizeWarningLimit: 800, // Three.js pèse à lui seul environ 600 Ko
      rolldownOptions: {
        output: {
          // Les bibliothèques ont leur propre fichier : le navigateur les garde
          // en mémoire quand seul le code du site change.
          codeSplitting: {
            groups: [
              { name: 'three', test: /node_modules[\\/]three/ },
              { name: 'gsap', test: /node_modules[\\/]gsap/ },
              { name: 'animation', test: /src[\\/]scene3d/ },
              { name: 'site', test: /src[\\/](scripts|rendu)/ },
            ],
          },
        },
      },
    },
  },
});
