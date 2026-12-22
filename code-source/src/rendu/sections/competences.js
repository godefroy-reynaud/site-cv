/**
 * @file Section « Compétences », classées par domaine.
 */
import { echapper, joindre } from '../texte.js';

/**
 * @param {object} contenu
 * @returns {string}
 */
export function afficherCompetences({ competences }) {
  const domaines = joindre(
    competences,
    ({ titre, elements }) => `
      <div>
        <dt>${echapper(titre)}</dt>
        <dd>${joindre(elements, (element) => `<span>${echapper(element)}</span>`)}</dd>
      </div>`,
  );
  return `
    <section id="competences">
      <h2>Compétences</h2>
      <dl>${domaines}</dl>
    </section>`;
}
