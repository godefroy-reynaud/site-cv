# Site CV : code source

Site d'une page qui présente un CV. Une animation 3D suit le défilement : un réseau de neurones devient un Rafale, qui décolle et dessine le parcours. Viennent ensuite le profil, les expériences, les projets, les compétences et le contact.

## Démarrer

Il faut [Node.js](https://nodejs.org/) 22.23 ou plus récent. Dans un terminal ouvert dans ce dossier :

```sh
npm install       # une seule fois : télécharge les bibliothèques
npm run dev       # aperçu sur http://localhost:4321, mis à jour à chaque modification
npm run build     # crée le dossier dist/, à mettre en ligne
npm run preview   # affiche le contenu de dist/ comme en ligne
npm run format    # remet le code en forme
```

Pour changer un texte ou une image : modifier `public/contenu.json` avec l'éditeur, enregistrer la modification dans Git, puis générer le site. La marche à suivre complète est dans le `README.md` à la racine du dépôt.

## Organisation

```text
code-source/
├── astro.config.mjs         Réglages de la construction
├── FORMAT-CONTENU.md        Description de contenu.json
├── public/                  Fichiers copiés tels quels
│   ├── contenu.json         Tous les textes du CV
│   ├── images/
│   └── cv-godefroy-reynaud.pdf
└── src/
    ├── pages/index.astro    La page
    ├── layouts/Page.astro   Balises <head>, styles et script
    ├── components/          En-tête et zone d'animation
    ├── rendu/               Transforme contenu.json en HTML
    │   ├── index.js         Ordre des sections
    │   ├── texte.js, dates.js, elements.js
    │   └── sections/        Un fichier par section, et la frise des expériences
    ├── scripts/             Comportement de la page
    │   ├── main.js          Point d'entrée
    │   ├── adresse-email.js Affiche l'adresse e-mail aux visiteurs seulement
    │   ├── contenu.js       Charge contenu.json
    │   ├── pages-projet.js  Ouvre et ferme les pages projet
    │   ├── lecture.js       Avion sur la frise des expériences, menu
    │   └── fond-neurones.js Fond discret derrière les textes
    ├── scene3d/             L'animation
    │   ├── animation.js     Relie le défilement à la scène
    │   ├── scenario.js      Rythme, trajet et caméra
    │   ├── scene.js         Assemble les objets et calcule chaque image
    │   ├── uniformes.js     Réglages communs envoyés à la carte graphique
    │   ├── textes.js        Textes posés sur l'animation
    │   ├── aimant.js        Neurones attirés ou attrapés par la souris
    │   ├── post-traitement.js  Halo lumineux et couleurs finales
    │   ├── avion/           Cotes et modélisation du Rafale
    │   ├── objets/          Réseau, cadenas, bouclier, piste, ciel, traînée...
    │   ├── matieres/        Couleurs, coque holographique, lignes lumineuses
    │   ├── outils/          Fonctions mathématiques
    │   └── shaders/         Programmes de la carte graphique (GLSL)
    └── styles/              Un fichier CSS par partie de la page
```

## Fonctionnement

```text
Construction   contenu.json ─→ rendu/ ─→ index.html (textes déjà présents)

Navigateur     contenu.json ─→ scripts/contenu.js ─→ rendu/ ─→ page à jour, s'il a changé
               défilement   ─→ animation.js ─→ t (0 à 10) ─→ scene.js + textes.js
```

`contenu.json` est la seule source des textes. La page construite les contient déjà, y compris les pages projet, pour s'afficher tout de suite et être lue par les moteurs de recherche. Le navigateur relit ensuite le fichier et met la page à jour s'il a changé.

Toute l'animation dépend d'un seul nombre, `t`, que le défilement fait passer de 0 à 10. Chaque image se calcule à partir de `t` : on peut donc défiler dans les deux sens. Le calcul se fait sur l'ordinateur du visiteur, jamais sur le serveur.

Seule exception : sur la première page, les neurones réagissent à la souris. `aimant.js` relie chacun à sa place par un ressort, avec une vitesse et une portée qui lui sont propres. La souris attire ceux qui sont assez proches, et un clic maintenu permet d'en déplacer un. `shaders/deplacement.glsl` fait suivre les connexions. Au doigt, cet effet est désactivé pour laisser la page défiler.

## Où modifier quoi

| Besoin                                                         | Fichier                             |
| -------------------------------------------------------------- | ----------------------------------- |
| Un texte, une date, une image du CV                            | `contenu.json`, avec l'éditeur      |
| L'ordre des sections                                           | `src/rendu/index.js`                |
| Le contenu d'une section                                       | `src/rendu/sections/`               |
| Les groupes d'expériences et leur ordre                        | `src/rendu/sections/experiences.js` |
| L'échelle de temps de la frise                                 | `src/rendu/sections/frise.js`       |
| L'adresse publique du site                                     | `astro.config.mjs`                  |
| L'image de l'aperçu LinkedIn                                   | `public/images/partage.jpg`         |
| Le menu                                                        | `src/components/EnTete.astro`       |
| Les phrases affichées pendant l'animation                      | `src/components/Animation.astro`    |
| Les couleurs de la page                                        | `src/styles/variables.css`          |
| Les couleurs de la scène 3D                                    | `src/scene3d/matieres/couleurs.js`  |
| Le rythme, la caméra ou le trajet                              | `src/scene3d/scenario.js`           |
| La forme de l'avion                                            | `src/scene3d/avion/cotes.js`        |
| La force, la portée ou la vitesse de l'attraction des neurones | `src/scene3d/aimant.js`             |

`public/contenu.json` et `public/images/` sont les versions de référence : ne pas les modifier directement sur l'hébergement, la mise en ligne suivante écraserait ces changements.

Pour examiner un moment précis de l'animation : ajouter `#essai` à l'adresse, puis taper `essai(4.7, 0)` dans la console du navigateur. Le premier nombre est `t`, le second le temps en secondes.

## Choix techniques

- **Site statique, sans serveur d'application ni base de données.** Un CV change rarement et n'a rien à enregistrer. Des fichiers suffisent : c'est rapide, compatible avec tout hébergement, et sans page d'administration à protéger.
- **Astro.** Il assemble des composants en une page HTML ordinaire et n'ajoute aucun code inutile au navigateur.
- **Three.js et GSAP.** Three.js donne accès à la carte graphique. GSAP lie l'animation au défilement avec un mouvement souple.
- **Avion modélisé par le code.** Aucun modèle téléchargé, donc aucune licence, et une forme légère à charger.
- **Frise des expériences.** Une échelle de temps commune montre d'un coup d'œil ce qui est en cours et ce qui a été mené en parallèle. Elle est faite en HTML et en CSS, sans bibliothèque.
- **3D chargée après le CV.** Le menu, la frise et les pages projet fonctionnent avant l'arrivée de Three.js. Si un script manque, les textes s'affichent sans la 3D.
- **Adresses relatives.** Le site fonctionne dans un dossier de n'importe quel nom.
- **Fichiers réduits en ligne.** `npm run build` retire les commentaires et les espaces des scripts et des styles pour accélérer le chargement. Le code à lire est ici, dans `src/`. La suite de lettres dans un nom comme `site.B4dTt6TT.js` change avec le contenu : un visiteur ne garde jamais une ancienne version.
- **Adresse e-mail masquée.** La page et `contenu.json` n'en contiennent qu'une forme encodée, affichée en clair après un geste du visiteur. Dans le PDF, elle est dessinée au lieu d'être écrite. Cela arrête les robots simples, pas un programme conçu pour ce site.
- **Accessibilité.** Navigation au clavier, animations réduites si le visiteur l'a demandé, et textes lisibles sans la 3D.

## Conventions

- Un fichier par rôle, avec un en-tête `@file` qui le décrit.
- Une description [JSDoc](https://jsdoc.app/) sur chaque fonction nommée.
- Noms et commentaires en français, fichiers en minuscules avec des tirets (composants Astro : majuscule initiale), constantes en majuscules.
- Dans les shaders : `a…` pour les données de chaque point, `u…` pour les réglages communs, `v…` pour les valeurs transmises au calcul des pixels.
- Dossiers selon la [structure recommandée par Astro](https://docs.astro.build/fr/basics/project-structure/), règles inspirées du [guide JavaScript de Google](https://google.github.io/styleguide/jsguide.html), mise en forme par [Prettier](https://prettier.io/).
