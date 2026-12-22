/**
 * @file Section « Expériences » : le fil vertical que descend l'avion.
 */
import { ecrirePeriode } from '../dates.js';
import { afficherImage } from '../elements.js';
import { echapper, joindre, nettoyer, puces } from '../texte.js';

/** Silhouette du Rafale vu de dessus, nez vers le bas. */
const AVION = `
  <svg class="avion" viewBox="-20 -34 40 68" aria-hidden="true">
    <path class="feu" d="M-4-24L-2.6-34L-1.2-24ZM4-24L2.6-34L1.2-24Z"/>
    <path d="M0 34L2.6 20L3.2 12L9 7.5V5L3.6 5.5L4.2 2L18-14V-18L5-18L4.6-24H-4.6L-5-18L-18-18V-14L-4.2 2L-3.6 5.5L-9 5V7.5L-3.2 12L-2.6 20Z"/>
  </svg>`;

/**
 * @param {object} experience
 * @param {Set<string>} projets identifiants des projets qui existent
 * @returns {string}
 */
function afficherExperience(experience, projets) {
  const { id, titre, organisation, lieu, resume, points, projet, images } = experience;
  const vignettes = joindre(images, (image) => afficherImage(image, { avecLegende: true }));
  return `
    <article class="jalon" id="exp-${echapper(id)}">
      <p class="quand">${echapper(ecrirePeriode(experience))}${lieu ? `<span>${echapper(lieu)}</span>` : ''}</p>
      <div class="quoi">
        <h3>${echapper(organisation || titre)}</h3>
        ${organisation ? `<p class="poste">${echapper(titre)}</p>` : ''}
        <p>${echapper(resume)}</p>
        ${puces(points)}
        ${projets.has(projet) ? `<a class="lien" href="#projet-${echapper(projet)}">Voir le projet</a>` : ''}
        ${vignettes && `<div class="vignettes">${vignettes}</div>`}
      </div>
    </article>`;
}

/**
 * @param {object} contenu
 * @returns {string}
 */
export function afficherExperiences({ experiences, projets }) {
  const idsProjets = new Set(nettoyer(projets).map((projet) => projet.id));
  return `
    <section id="experiences">
      <h2>Expériences</h2>
      <div class="fil">
        <i class="trace"></i>
        ${AVION}
        ${joindre(experiences, (experience) => afficherExperience(experience, idsProjets))}
      </div>
    </section>`;
}
