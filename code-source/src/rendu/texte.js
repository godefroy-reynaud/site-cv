/**
 * @file Prépare les textes de contenu.json avant de les écrire dans la page.
 *
 * Tout texte passe par echapper() : il s'affiche tel quel et ne peut jamais
 * devenir du code HTML.
 */

const CARACTERES_HTML = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/**
 * Pose les espaces insécables du français, devant « : ; ! ? % » et dans les
 * guillemets, pour qu'un signe ne passe pas seul à la ligne.
 * @param {string} texte
 * @returns {string}
 */
function poserEspacesInsecables(texte) {
  return texte.replace(/ (?=[:;!?%»])/g, '\u00a0').replace(/« /g, '«\u00a0');
}

/**
 * Prépare un texte pour l'affichage.
 * @param {*} texte une valeur absente donne un texte vide
 * @returns {string}
 */
export function echapper(texte) {
  return poserEspacesInsecables(String(texte ?? '')).replace(
    /[&<>"']/g,
    (caractere) => CARACTERES_HTML[caractere],
  );
}

/**
 * Transforme une liste en HTML, élément par élément.
 * @template T
 * @param {T[]} [liste] les éléments vides sont ignorés
 * @param {(element: T, rang: number) => string} versHtml
 * @returns {string}
 */
export function joindre(liste, versHtml) {
  return nettoyer(liste).map(versHtml).join('');
}

/**
 * Retire les éléments vides d'une liste, ou renvoie une liste vide.
 * @template T
 * @param {T[]} [liste]
 * @returns {T[]}
 */
export function nettoyer(liste) {
  return Array.isArray(liste) ? liste.filter(Boolean) : [];
}

/**
 * Découpe un texte en paragraphes, à chaque retour à la ligne.
 * @param {string} texte
 * @returns {string}
 */
export function paragraphes(texte) {
  const lignes = String(texte ?? '').split(/\n+/);
  return joindre(
    lignes.filter((ligne) => ligne.trim()),
    (ligne) => `<p>${echapper(ligne)}</p>`,
  );
}

/**
 * Affiche une liste à puces, ou rien si elle est vide.
 * @param {string[]} [liste]
 * @returns {string}
 */
export function puces(liste) {
  const lignes = joindre(liste, (ligne) => `<li>${echapper(ligne)}</li>`);
  return lignes && `<ul>${lignes}</ul>`;
}
