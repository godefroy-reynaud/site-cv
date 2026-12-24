# Éditeur de contenu du CV

Page locale qui modifie `contenu.json`, le fichier de textes du site CV, au moyen d'un formulaire.
Elle fonctionne sans connexion, sans installation et sans bibliothèque externe.

## Utilisation

1. Ouvrir `editeur.html` par un double-clic. Les dossiers `css` et `js` doivent rester à côté.
2. Sélectionner `code-source/public/contenu.json`, modifier, puis enregistrer.
3. Remplacer ce fichier par celui qui a été téléchargé, puis créer un commit.

L'onglet « Tutoriel » de la page détaille chaque étape, jusqu'à la mise en ligne avec FileZilla.
Ce dossier reste sur l'ordinateur : il n'est pas nécessaire au site en ligne.

| Entrée         | Sortie                                                                    |
| -------------- | ------------------------------------------------------------------------- |
| `contenu.json` | `contenu.json`, ou `contenu-et-images.zip` si des images ont été ajoutées |

## Organisation

```text
editeur/
├── .prettierrc.json        Réglages de mise en forme
├── editeur.html            Structure de la page et texte du tutoriel
├── css/
│   ├── variables.css       Couleurs et dimensions
│   ├── base.css            Typographie et boutons
│   ├── disposition.css     Barre du haut, écran d'ouverture, colonnes
│   ├── formulaire.css      Champs et images
│   ├── messages.css        Erreurs, fenêtre, annonces
│   └── tutoriel.css        Onglet « Tutoriel »
└── js/                     Dans l'ordre de chargement
    ├── configuration.js    Réglages et description des formulaires
    ├── exemple.js          Contenu fictif
    ├── outils.js           Fonctions générales
    ├── adresse-email.js    Masquage de l'adresse e-mail
    ├── contenu.js          Lecture et nettoyage de contenu.json
    ├── validation.js       Contrôles avant l'enregistrement
    ├── etat.js             Données en cours de modification
    ├── images.js           Réduction et conversion des images
    ├── zip.js              Création de l'archive
    ├── messages.js         Annonces et fenêtre
    ├── champs-communs.js   Étiquette, aide et erreurs d'un champ
    ├── champs-simples.js   Textes, cases et listes déroulantes
    ├── champs-dates.js     Dates
    ├── champs-listes.js    Listes de lignes et de liens
    ├── champs-images.js    Images d'une fiche
    ├── champs.js           Choix du bon champ selon son type
    ├── actions.js          Ajouter, déplacer, supprimer un élément
    ├── fiche.js            Formulaire de l'élément choisi
    ├── liste.js            Liste des éléments
    ├── affichage.js        Onglets et menu des rubriques
    ├── enregistrement.js   Téléchargement et bilan
    └── principal.js        Point d'entrée
```

## Fonctionnement

```text
contenu.json → contenu.js (lire) → etat.js ⇄ liste.js et fiche.js
                                      ↓
       téléchargement ← enregistrement.js ← validation.js
```

Une saisie modifie l'état, puis l'affichage est reconstruit à partir de l'état.
`contenu.js`, `validation.js` et `zip.js` ne touchent jamais à la page, ce qui permet de les relire ou de les réutiliser séparément.

## Où modifier quoi

| Besoin                                     | Fichier                                                               |
| ------------------------------------------ | --------------------------------------------------------------------- |
| Ajouter, retirer ou renommer un champ      | `js/configuration.js`                                                 |
| Créer un nouveau type de champ             | Un fichier `js/champs-….js`, puis `CONSTRUCTEURS` dans `js/champs.js` |
| Ajouter un contrôle                        | `js/validation.js`                                                    |
| Changer la taille ou la qualité des images | `js/configuration.js`                                                 |
| Changer les couleurs                       | `css/variables.css`                                                   |
| Corriger le tutoriel                       | `editeur.html`                                                        |

Un nouveau champ doit aussi être affiché par le site, sinon il reste sans effet.

## Choix techniques

- **Pas de framework.** Quelques formulaires ne justifient pas une étape de compilation. Le code lu est celui qui s'exécute.
- **Scripts classiques plutôt que modules ES.** Les navigateurs bloquent `import` quand une page est ouverte par double-clic (`file://`). Chaque fichier isole donc ses variables dans une fonction et ne publie que l'utile dans l'objet commun `Editeur`. L'ordre des balises `<script>` compte.
- **Images nommées avec la date et l'heure.** L'éditeur ne voit pas le dossier `images` : ce nom évite d'écraser une image existante.
- **Textes jamais interprétés comme du HTML.** `creerElement` insère du texte brut.
- **Adresse e-mail masquée.** Elle s'affiche en clair dans le formulaire, mais `contenu.json` n'en contient qu'une forme encodée, car ce fichier est public.
- **Champs inconnus conservés.** Une donnée que l'éditeur ne connaît pas est réécrite telle quelle.

## Conventions

- Structure, style et comportement dans des fichiers séparés, comme le recommande le [guide HTML/CSS de Google](https://google.github.io/styleguide/htmlcssguide.html).
- Un fichier par responsabilité, avec un en-tête `@file`.
- Documentation au format [JSDoc](https://jsdoc.app/) sur chaque fonction nommée.
- Noms en français, fichiers en minuscules avec des tirets, constantes de configuration en majuscules, indentation de deux espaces.
- Mise en forme par [Prettier](https://prettier.io/), réglée dans `.prettierrc.json`.

## Limites

- Les images déjà présentes sur le site s'affichent par leur nom, sans aperçu.
- Les photos `.heic` ne sont en général pas lues par les navigateurs.
- Navigateurs visés : versions récentes de Chrome, Edge et Firefox.
