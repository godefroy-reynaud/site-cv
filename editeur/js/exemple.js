/**
 * @file Contenu fictif, chargé par le bouton « Essayer avec un exemple ».
 */
(function (Editeur) {
  'use strict';

  Editeur.EXEMPLE = {
    version: 1,
    profil: {
      nom: 'Prénom Nom',
      titre: 'Élève ingénieur',
      texte: 'Quelques phrases de présentation.',
      email: 'prenom.nom@example.com',
    },
    essentiel: [{ id: 'formation', titre: 'Formation', texte: 'Une école d’ingénieurs.' }],
    experiences: [
      {
        id: 'stage',
        titre: 'Stage de recherche',
        organisation: 'Laboratoire Exemple',
        lieu: 'Lyon',
        categorie: 'technique',
        debut: '2026-06',
        fin: '2026-08',
        resultat: 'Prototype livré',
        resume: 'Un résumé en une phrase.',
        points: ['Un premier résultat', 'Un second résultat'],
        aLaUne: true,
        projet: 'assistant',
        images: [],
      },
      {
        id: 'association',
        titre: 'Membre d’une association',
        organisation: 'Association Exemple',
        debut: '2025',
        fin: '',
        aLaUne: false,
      },
    ],
    projets: [
      {
        id: 'assistant',
        titre: 'Assistant documentaire',
        resume: 'Un projet d’exemple.',
        technologies: ['Python', 'SQL'],
        aLaUne: true,
      },
    ],
    facon: [
      {
        id: 'encadrer',
        titre: 'Encadrer une équipe',
        texte: 'Un exemple de situation.',
        preuves: ['Dix personnes encadrées'],
        grand: true,
      },
    ],
    competences: [{ id: 'langages', titre: 'Langages', elements: ['Python', 'JavaScript'] }],
    engagements: [{ id: 'club', titre: 'Club de sport', date: 'depuis 2023', texte: '' }],
  };
})((window.Editeur ||= {}));
