/**
 * @file Section « Expériences » : la frise, pour tout voir d'un coup d'œil, puis
 * le détail, groupé par catégorie.
 */
import { ecrirePeriode } from '../dates.js';
import { afficherImage } from '../elements.js';
import { echapper, joindre, nettoyer, puces } from '../texte.js';
import { afficherFrise } from './frise.js';

/** Les groupes, dans l'ordre d'affichage. La clé est le champ « categorie ». */
const CATEGORIES = {
  technique: 'Expériences techniques',
  equipe: 'Responsabilités d’équipe',
  formation: 'Formation',
};
const SANS_CATEGORIE = 'Autres expériences';

/**
 * Range les expériences par catégorie, sans changer leur ordre dans chaque groupe.
 * @param {object[]} experiences
 * @returns {{titre: string, experiences: object[]}[]} les groupes non vides
 */
function grouper(experiences) {
  const estConnue = ({ categorie }) => Object.hasOwn(CATEGORIES, categorie ?? '');
  const groupes = Object.entries(CATEGORIES).map(([cle, titre]) => ({
    titre,
    experiences: experiences.filter(({ categorie }) => categorie === cle),
  }));
  groupes.push({
    titre: SANS_CATEGORIE,
    experiences: experiences.filter((experience) => !estConnue(experience)),
  });
  return groupes.filter((groupe) => groupe.experiences.length);
}

/**
 * @param {object} experience
 * @param {Map<string, object>} projets projets qui existent, par identifiant
 * @returns {string}
 */
function afficherExperience(experience, projets) {
  const { id, titre, organisation, lieu, resume, points, images } = experience;
  const projet = projets.get(experience.projet);
  const outils = joindre(projet?.technologies, (outil) => `<li>${echapper(outil)}</li>`);
  const vignettes = joindre(images, (image) => afficherImage(image, { avecLegende: true }));
  return `
    <article class="experience" id="exp-${echapper(id)}">
      <p class="quand">${echapper(ecrirePeriode(experience))}${lieu ? `<span>${echapper(lieu)}</span>` : ''}</p>
      <h4>${echapper(organisation || titre)}</h4>
      ${organisation ? `<p class="poste">${echapper(titre)}</p>` : ''}
      <p>${echapper(resume)}</p>
      ${puces(points)}
      ${outils && `<ul class="outils" aria-label="Outils et méthodes">${outils}</ul>`}
      ${projet ? `<a class="lien" href="#projet-${echapper(projet.id)}" aria-label="Voir le projet : ${echapper(projet.titre)}">Voir le projet</a>` : ''}
      ${vignettes && `<div class="vignettes">${vignettes}</div>`}
    </article>`;
}

/**
 * @param {object} contenu
 * @returns {string} rien s'il n'y a aucune expérience
 */
export function afficherExperiences({ experiences, projets }) {
  const groupes = grouper(nettoyer(experiences));
  if (!groupes.length) return '';
  const projetsParId = new Map(nettoyer(projets).map((projet) => [projet.id, projet]));
  const details = joindre(
    groupes,
    (groupe) => `
      <div class="groupe">
        <h3>${echapper(groupe.titre)}</h3>
        <div>${joindre(groupe.experiences, (experience) => afficherExperience(experience, projetsParId))}</div>
      </div>`,
  );
  return `
    <section id="experiences">
      <h2>Expériences et formation</h2>
      ${afficherFrise(groupes.flatMap((groupe) => groupe.experiences))}
      ${details}
    </section>`;
}
