/**
 * @file La frise des expériences : tout le parcours sur un seul écran. Chaque
 * ligne donne le poste, la période sur une échelle commune et le fait marquant.
 * L'avion la parcourt pendant le défilement (voir scripts/lecture.js).
 */
import { ecrirePeriode } from '../dates.js';
import { echapper, joindre } from '../texte.js';

/** Silhouette du Rafale vu de dessus, nez vers la droite. */
const AVION = `
  <svg class="avion" viewBox="-34 -20 68 40" aria-hidden="true">
    <g transform="rotate(-90)">
      <path class="feu" d="M-4-24L-2.6-34L-1.2-24ZM4-24L2.6-34L1.2-24Z"/>
      <path d="M0 34L2.6 20L3.2 12L9 7.5V5L3.6 5.5L4.2 2L18-14V-18L5-18L4.6-24H-4.6L-5-18L-18-18V-14L-4.2 2L-3.6 5.5L-9 5V7.5L-3.2 12L-2.6 20Z"/>
    </g>
  </svg>`;

/**
 * Convertit une date en nombre d'années : « 2026-07 » donne 2026,5.
 * @param {string} date « AAAA » ou « AAAA-MM »
 * @param {{finDePeriode?: boolean}} [options] vrai pour compter le mois ou l'année en entier
 * @returns {number}
 */
function versAnnees(date, { finDePeriode = false } = {}) {
  const [annee, mois] = date.split('-').map(Number);
  if (!mois) return annee + (finDePeriode ? 1 : 0);
  return annee + (mois - (finDePeriode ? 0 : 1)) / 12;
}

/**
 * Prépare l'échelle commune à toutes les lignes, de la première année à aujourd'hui.
 * @param {object[]} experiences
 * @param {Date} aujourdhui
 * @returns {{annees: number[], placer: (annees: number) => number, maintenant: number}}
 *   placer donne une position en pourcentage
 */
function creerEchelle(experiences, aujourdhui) {
  const maintenant = aujourdhui.getFullYear() + (aujourdhui.getMonth() + 1) / 12;
  const debuts = experiences.map(({ debut }) => Math.floor(versAnnees(debut)));
  const premiere = Math.min(...debuts, aujourdhui.getFullYear());
  const annees = Array.from({ length: Math.ceil(maintenant) - premiere }, (_, i) => premiere + i);
  const placer = (date) =>
    Math.min(100, Math.max(0, ((date - premiere) / (maintenant - premiere)) * 100));
  return { annees, placer, maintenant };
}

/**
 * @param {object} experience
 * @param {ReturnType<typeof creerEchelle>} echelle
 * @returns {string}
 */
function afficherLigne(experience, { placer, maintenant }) {
  const { id, titre, organisation, categorie, debut, fin, resultat } = experience;
  const depart = placer(versAnnees(debut));
  const arrivee = placer(fin ? versAnnees(fin, { finDePeriode: true }) : maintenant);
  // une date sans mois n'est pas précise : le début de la barre est estompé
  const classes = [echapper(categorie), !fin && 'en-cours', !debut.includes('-') && 'approche'];
  const position = `left:${depart.toFixed(2)}%;width:${(arrivee - depart).toFixed(2)}%`;
  return `
    <li>
      <a href="#exp-${echapper(id)}">
        <span class="qui"><strong>${echapper(organisation || titre)}</strong>${organisation ? ` <span>${echapper(titre)}</span>` : ''}</span>
        <span class="piste" aria-hidden="true"><i class="${classes.filter(Boolean).join(' ')}" style="${position}"></i></span>
        <span class="fait">${resultat ? `<strong>${echapper(resultat)}</strong> ` : ''}<span>${echapper(ecrirePeriode(experience))}</span></span>
      </a>
    </li>`;
}

/**
 * @param {object[]} experiences dans l'ordre d'affichage
 * @param {Date} [aujourdhui]
 * @returns {string} rien si aucune expérience n'a de date de début
 */
export function afficherFrise(experiences, aujourdhui = new Date()) {
  const datees = experiences.filter(({ debut }) => /^\d{4}(-\d{2})?$/.test(debut ?? ''));
  if (!datees.length) return '';
  const echelle = creerEchelle(datees, aujourdhui);
  const reperes = joindre(
    echelle.annees,
    (annee) => `<span style="left:${echelle.placer(annee).toFixed(2)}%">${annee}</span>`,
  );
  return `
    <div class="frise">
      <div class="echelle" aria-hidden="true"><div>${reperes}</div></div>
      <ol>${joindre(datees, (experience) => afficherLigne(experience, echelle))}</ol>
      <div class="curseur" aria-hidden="true"><div><i></i>${AVION}</div></div>
    </div>`;
}
