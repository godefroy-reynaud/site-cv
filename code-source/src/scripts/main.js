/**
 * @file Point d'entrée de la page : lance chaque partie du site.
 */
import { protegerAdresse } from './adresse-email.js';
import { chargerContenu } from './contenu.js';
import { dessinerFond } from './fond-neurones.js';
import { creerLecture } from './lecture.js';
import { creerPagesProjet } from './pages-projet.js';

/** Vrai si le visiteur a demandé moins d'animations dans son système. */
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Commandes de l'animation, une fois la 3D chargée. */
let animation;

const lecture = creerLecture({ calme });
const adresseEmail = protegerAdresse();
const pagesProjet = creerPagesProjet({
  lirePosition: lecture.lirePosition,
  surRetour: () => animation?.reprendre(),
});
dessinerFond({ calme });

document.querySelector('#voir-cv').addEventListener('click', (evenement) => {
  evenement.preventDefault();
  const profil = document.querySelector('#profil');
  profil.scrollIntoView({ behavior: calme ? 'instant' : 'smooth' });
  // le bouton disparaît à l'arrivée : la navigation au clavier reprend dans le CV
  profil.focus({ preventScroll: true });
});

chargerContenu({
  surChangement() {
    animation?.actualiser();
    lecture.actualiser();
    adresseEmail.actualiser();
    pagesProjet.actualiser();
  },
});

// La 3D, de loin la partie la plus lourde, se charge à part : le CV est utilisable avant elle.
import('../scene3d/animation.js')
  .then(({ demarrerAnimation }) => {
    animation = demarrerAnimation({ calme });
  })
  .catch((erreur) => {
    console.warn("L'animation n'a pas pu être chargée, la page s'affiche sans elle.", erreur);
    document.documentElement.classList.add('sans3d');
  });
