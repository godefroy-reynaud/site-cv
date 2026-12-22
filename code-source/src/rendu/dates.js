/**
 * @file Écrit les dates en toutes lettres : « 2026-06 » devient « juin 2026 ».
 */

const MOIS = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
];

/**
 * @param {string} texte
 * @returns {string}
 */
function mettreMajuscule(texte) {
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}

/**
 * @param {string} [date] « AAAA » ou « AAAA-MM »
 * @returns {string}
 */
function ecrireDate(date) {
  const [annee, mois] = String(date ?? '').split('-');
  const nomDuMois = MOIS[Number(mois) - 1];
  return nomDuMois ? `${nomDuMois} ${annee}` : annee;
}

/**
 * Écrit une période : « Depuis 2024 », « Juin à août 2026 »...
 * @param {{debut?: string, fin?: string}} dates sans fin, l'expérience est en cours
 * @returns {string}
 */
export function ecrirePeriode({ debut, fin }) {
  if (!debut) return mettreMajuscule(ecrireDate(fin));
  if (!fin) return `Depuis ${ecrireDate(debut)}`;
  if (fin === debut) return mettreMajuscule(ecrireDate(debut));

  const memeAnnee = debut.slice(0, 4) === fin.slice(0, 4);
  const depart = ecrireDate(debut);
  // inutile de répéter l'année : « juin à août 2026 »
  const departCourt = memeAnnee && debut.includes('-') ? depart.split(' ')[0] : depart;
  return mettreMajuscule(`${departCourt} à ${ecrireDate(fin)}`);
}
