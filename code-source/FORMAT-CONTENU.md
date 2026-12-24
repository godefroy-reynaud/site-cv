# Format de contenu.json

Le site lit ce fichier, l'éditeur le modifie. En ligne, il se trouve à côté de `index.html` et du dossier `images/`. Encodage UTF-8.
Un champ facultatif peut manquer. Le site et l'éditeur ignorent un champ inconnu, et l'éditeur le conserve à l'enregistrement.
L'ordre d'affichage est l'ordre des listes.

```json
{
  "version": 1,
  "profil": {
    "nom": "",
    "titre": "",
    "accroche": "",
    "texte": "",
    "emailMasque": "",
    "linkedin": "",
    "github": "",
    "cvPdf": ""
  },
  "essentiel": [{ "id": "formation", "titre": "", "texte": "" }],
  "experiences": [
    {
      "id": "onera",
      "titre": "",
      "organisation": "",
      "lieu": "",
      "categorie": "technique",
      "debut": "2026-06",
      "fin": "2026-08",
      "resume": "",
      "points": [""],
      "aLaUne": true,
      "projet": "rag-onera",
      "images": []
    }
  ],
  "projets": [
    {
      "id": "rag-onera",
      "titre": "",
      "resume": "",
      "probleme": "",
      "role": "",
      "solution": "",
      "appris": "",
      "technologies": [""],
      "liens": [{ "texte": "", "url": "" }],
      "images": []
    }
  ],
  "facon": [
    { "id": "chef-scout", "titre": "", "texte": "", "preuves": [""], "grand": true, "images": [] }
  ],
  "competences": [{ "id": "ia", "titre": "", "elements": [""] }],
  "engagements": [{ "id": "ulm", "titre": "", "date": "", "texte": "", "images": [] }]
}
```

- Image : `{ "fichier": "onera-1.webp", "alt": "", "legende": "" }`. `fichier` est un nom seul, dans `images/`. La première image est la principale.
- `id` : unique dans sa liste, minuscules sans accent, chiffres et tirets.
- Dates d'expérience : `AAAA-MM` ou `AAAA`. `fin` vide veut dire « en cours ».
- Textes : texte brut, sans HTML. Le site les affiche sans les interpréter.
- `emailMasque` : adresse e-mail encodée en base64 puis écrite à l'envers, pour gêner les robots. L'éditeur l'affiche en clair et la masque à l'enregistrement. Ne pas ajouter de champ `email` en clair : le fichier est public.
- `essentiel` : les faits à lire en premier, affichés à côté de la présentation. Cinq ou six au maximum.
- `categorie` d'une expérience : `technique`, `equipe` ou `formation`. Elle décide du groupe où l'expérience s'affiche. Sans catégorie : « Autres expériences », en dernier.
- `projet` : id d'un projet, ou vide. La page d'un projet s'ouvre depuis l'expérience qui lui est liée : un projet lié à aucune expérience n'est pas accessible depuis le CV.
- `aLaUne` sur une expérience : elle apparaît dans la traînée de l'avion.

- `profil.accroche` : ligne courte sous le titre, sur la première page.
- `resume` d'une expérience : une phrase courte, reprise sur la traînée de l'avion. Quatre expériences « à la une » au maximum.
- Un retour à la ligne dans un texte long crée un nouveau paragraphe.
- `images/` accepte aussi le SVG. `cvPdf` : nom du PDF, à côté de `contenu.json`.
