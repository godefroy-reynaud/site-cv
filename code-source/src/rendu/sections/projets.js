/**
 * @file Section « Projets » et page détaillée de chaque projet.
 */
import { afficherImage, afficherLienExterne } from '../elements.js';
import { echapper, joindre, nettoyer, paragraphes } from '../texte.js';

/**
 * @param {object} projet
 * @returns {string}
 */
function afficherCarte({ id, titre, resume, images }) {
  const [image] = nettoyer(images);
  return `
    <a class="projet" href="#projet-${echapper(id)}">
      ${image ? afficherImage(image) : '<figure></figure>'}
      <div>
        <h3>${echapper(titre)}</h3>
        <p>${echapper(resume)}</p>
      </div>
    </a>`;
}

/**
 * Affiche tous les projets, ceux « à la une » en premier.
 * @param {object} contenu
 * @returns {string}
 */
export function afficherProjets({ projets }) {
  const tous = nettoyer(projets);
  const ordonnes = [
    ...tous.filter((projet) => projet.aLaUne),
    ...tous.filter((projet) => !projet.aLaUne),
  ];
  return `
    <section id="projets">
      <h2>Projets</h2>
      <div class="mur">${joindre(ordonnes, afficherCarte)}</div>
    </section>`;
}

/**
 * Une partie de la page projet, ou rien si le texte est vide.
 * @param {string} titre
 * @param {string} contenuHtml
 * @returns {string}
 */
function afficherPartie(titre, contenuHtml) {
  return contenuHtml && `<section><h2>${titre}</h2><div>${contenuHtml}</div></section>`;
}

/**
 * Page détaillée d'un projet, à l'adresse #projet-identifiant.
 * @param {object} contenu
 * @param {string} id
 * @returns {string | null} null si le projet n'existe pas
 */
export function afficherPageProjet({ projets }, id) {
  const tous = nettoyer(projets);
  const rang = tous.findIndex((projet) => projet.id === id);
  if (rang === -1) return null;

  const projet = tous[rang];
  const suivant = tous.length > 1 ? tous[(rang + 1) % tous.length] : null;
  const images = nettoyer(projet.images);
  const outils = joindre(projet.technologies, (outil) => `<span>${echapper(outil)}</span>`);
  const liens = joindre(projet.liens, ({ url, texte }) =>
    afficherLienExterne(url, texte || url, 'bouton'),
  );
  return `
    <article class="fiche">
      <a class="lien retour" href="#projets">Tous les projets</a>
      <h1 tabindex="-1">${echapper(projet.titre)}</h1>
      <p class="chapeau">${echapper(projet.resume)}</p>
      <div class="galerie ${images.length > 1 ? 'plusieurs' : ''}">
        ${joindre(images, (image) => afficherImage(image, { avecLegende: true }))}
      </div>
      ${afficherPartie('Le problème', paragraphes(projet.probleme))}
      ${afficherPartie('Mon rôle', paragraphes(projet.role))}
      ${afficherPartie('La solution', paragraphes(projet.solution))}
      ${afficherPartie('Ce que j’ai appris', paragraphes(projet.appris))}
      ${afficherPartie('Outils et méthodes', outils && `<p class="etiquettes">${outils}</p>`)}
      ${liens && `<p class="actions">${liens}</p>`}
      ${suivant ? `<a class="suivant" href="#projet-${echapper(suivant.id)}"><span>Projet suivant</span>${echapper(suivant.titre)}</a>` : ''}
    </article>`;
}
