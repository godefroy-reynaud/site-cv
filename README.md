# Site CV

Site d'une page qui présente le CV de Godefroy Reynaud, avec une animation 3D liée au défilement.

| Dossier        | Contenu                                                                 |
| -------------- | ----------------------------------------------------------------------- |
| `code-source/` | Le code du site, construit avec Astro, Three.js et GSAP                 |
| `editeur/`     | L'outil qui modifie les textes : ouvrir `editeur.html` d'un double-clic |

Chaque dossier a son propre `README.md`.

## Principe 

```text
code-source/  ─→  npm run build  ─→  code-source/dist/  ─→  hébergement
 (dans Git)                           (généré, hors Git)
```

Ce dépôt contient seulement les sources. Le dossier `dist/` se recrée à tout moment, il n'est donc pas enregistré dans Git.

`code-source/public/contenu.json` est la version de référence des textes. Un fichier modifié directement sur l'hébergement serait écrasé à la mise en ligne suivante.

## Modifier les textes ou les images

1. Ouvrir `editeur/editeur.html`, puis sélectionner `code-source/public/contenu.json`.
2. Enregistrer, puis remplacer `code-source/public/contenu.json` par le fichier téléchargé. Placer les nouvelles images dans `code-source/public/images/`.
3. Enregistrer la modification dans Git :

   ```sh
   git add code-source/public
   git commit -m "content: mettre à jour les expériences"
   git push
   ```

4. Générer le site et le mettre en ligne.

## Mettre en ligne

1. Dans `code-source/`, lancer `npm install` la première fois, puis `npm run build`.
2. Avec FileZilla, ouvrir le dossier du site (souvent `www`) et y créer un dossier `cv`.
3. Envoyer dedans tout le **contenu** de `code-source/dist/`.
4. Ouvrir l'adresse du site suivie de `/cv/`.

Le nom du dossier devient l'adresse, majuscules comprises : `cv` et `CV` sont deux adresses différentes.

Pour remplacer une version précédente, supprimer d'abord l'ancien dossier `assets/` en ligne, puis envoyer les nouveaux fichiers.

## À côté de WordPress

WordPress ne traite que les adresses qui ne correspondent à aucun fichier ni dossier réel. Le dossier `cv` est donc servi directement, sans toucher à WordPress. Il ne faut modifier ni le fichier `.htaccess`, ni les dossiers `wp-admin`, `wp-content` et `wp-includes`. Seule précaution : aucune page WordPress ne doit déjà utiliser l'adresse `/cv`.

## Commits

Les messages suivent les [Conventional Commits](https://www.conventionalcommits.org/fr/v1.0.0/) : `type(partie): description`.

| Type      | Usage                                         |
| --------- | --------------------------------------------- |
| `feat`    | Nouvelle fonctionnalité                       |
| `fix`     | Correction d'un défaut                        |
| `content` | Textes, images ou PDF du CV                   |
| `style`   | Mise en forme du code, sans effet sur le site |
| `docs`    | Documentation                                 |
| `build`   | Dépendances et réglages de construction       |
| `ci`      | Automatismes GitHub Actions                   |
| `chore`   | Entretien du dépôt                            |
