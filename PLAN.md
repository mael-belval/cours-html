# Plan du site de support — R1.02 « Internet et Web » (BUT1)

## 1. Analyse des supports

| Support | Contenu principal | Ce qui gagnerait à être interactif |
|---|---|---|
| **Amphi 1** | Histoire d'Internet et du Web (ARPANET → WWW → réseaux sociaux), navigateurs & moteurs de rendu, W3C, Internet ≠ Web (protocoles), HTTP client/serveur, front/back/fullstack, composants du web (HTML/CSS/JS/PHP/SQL), balises HTML, `<head>`/`<body>`, DOM | Frise chronologique, simulateur requête/réponse HTTP, visualiseur d'arbre DOM |
| **Amphi 2** | CSS : séparation structure/apparence, historique, 3 façons d'intégrer le CSS, syntaxe, propriétés génériques vs déclinaisons, sélecteurs (balise, classe, id, descendants, enfants, adjacents, attributs, pseudo-classes), couleurs RVB/hexa, texte, fond, box, ombres | Testeur de sélecteurs, convertisseur de couleurs, générateur d'ombres |
| **Amphi 3** | Box model, flux block/inline, `position` (relative/absolute/fixed), `float`, Flexbox (direction, justify, align, flex-grow), Grid, Bootstrap (breakpoints, containers, grille 12 col., navbar, formulaires, composants) | Box model à curseurs, démo position, **playgrounds Flexbox & Grid**, grille Bootstrap |
| **Amphi 4** | Responsive (mobile-first, breakpoints, media queries, unités px/em/rem/%/vw/vh, viewport), frameworks, accessibilité (loi, RGAA, WCAG, règles, ARIA), SEO (sémantique, sitemap, robots.txt, PageSpeed) | Simulateur de largeur d'écran, calculateur d'unités, simulateur de daltonisme, vérificateur de contraste, aperçu Google, générateurs robots/sitemap |
| **TD1** | Observation de sites, éléments d'un site, maquettage, choix du sujet projet | Grille d'observation, checklist maquette |
| **TD2** | IDE, architecture, bonnes pratiques HTML, squelette, Emmet, exercices 1→4 (navbar, articles, footer, tableau) | **Exercices HTML auto-corrigés** dans un éditeur en ligne, mémo Emmet |
| **TD3** | Où écrire le CSS, sélecteurs, pseudo-classes, exercices 1→5 (header, menu, bouton, articles, flexbox) | **Exercices CSS auto-corrigés** |
| **Projet** | 5 pages min., Bootstrap, responsive, CTA, validation W3C, code propre, rendu ZIP sur MesCoursJV (ENT) | Checklist de rendu persistante (localStorage) |

## 2. Principes

- **Vanilla JS + vanilla CSS** côté navigateur ; les pages sont générées par **Astro** (génération statique, aucun JavaScript Astro envoyé au client). Le résultat est un dossier `dist/` de fichiers statiques, servi par Cloudflare Pages ou tout hébergement statique.
- Le site **montre l'exemple** : HTML sémantique, valide W3C, accessible (lien d'évitement, navigation clavier, contrastes AA, `prefers-reduced-motion`), responsive mobile-first, thème clair/sombre.
- Chaque module suit la même structure :
  1. **L'essentiel** — rappel concis du cours (pas une copie des slides)
  2. **Démo** — composant interactif pour « voir » la notion
  3. **Exercice** — exercices dans un éditeur live avec vérification automatique
  4. **Pour aller plus loin** — approfondissements hors programme (spécificité, `box-sizing`, `sticky`, `clamp()`, ARIA…)
  5. **Quiz** — auto-évaluation rapide
- Progression (exercices réussis, checklist projet) stockée en `localStorage`, sans compte.

## 3. Arborescence du site

```
src/
  data/site.ts             Registre des pages : menu, cartes d'accueil, pagers, en-têtes
  layouts/Base.astro       <head>, en-tête/navigation, pied de page
  layouts/Page.astro       Page de contenu : sommaire, en-tête de module, pager
  components/              Exercise, Playground, Disclosure, Callout, CodeBlock, Quiz, Demo
  pages/index.astro        Accueil : parcours, modules, progression
  pages/pages/             Contenu des pages (URL /pages/<nom>.html)
    internet-web.astro     Module 1 — Internet & Web (Amphi 1)
    html.astro             Module 2 — HTML & DOM (Amphi 1 + TD2)
    formulaires.astro      Module 3 — Formulaires (GET/POST, validation native)
    css-bases.astro        Module 4 — CSS : sélecteurs, cascade, apparence (Amphi 2 + TD3)
    mise-en-page.astro     Module 5 — Box model, position, Flexbox, Grid (Amphi 3 + TD3)
    responsive.astro       Module 6 — Responsive (Amphi 4)
    bootstrap.astro        Module 7 — Bootstrap 5.3 (Amphi 3)
    accessibilite.astro    Module 8 — Accessibilité (Amphi 4)
    seo.astro              Module 9 — SEO (Amphi 4)
    debogage.astro         Complément : source/DOM, DevTools, validateurs, 3 exercices de diagnostic
    conception.astro       Complément : besoin, persona, parcours, wireframe/maquette/prototype, test utilisateur
    atelier-local.astro    Complément : exercice transversal dans l'éditeur local, sans correction automatique
    exos-bonus.astro       Exercices bonus
    bonnes-pratiques.astro Fiche de bonnes pratiques
    td.astro               Les TD pas à pas (TD1, TD2, TD3) + liens vers les exos
    projet.astro           Consignes, exigences obligatoires/facultatives, livrables, critères, checklist
    fiches.astro           Une fiche de révision imprimable par module
    glossaire.astro        Termes et sigles, avec le module qui les enseigne
    competences.astro      Grille d'auto-évaluation (compétences ↔ modules et exercices)
    ressources.astro       Outils, documentation de référence, standards, mémo Emmet
  data/modules.ts          Prérequis, objectifs, synthèse et références de chaque module (modules et fiches)
  styles/style.css         Design system (tokens, thème sombre), mise en page, composants
  scripts/main.js          Thème, menu mobile, sommaire, progression
  scripts/playground.js    Éditeur HTML/CSS live (iframe srcdoc)
  scripts/exercises.js     Moteur d'exercices auto-corrigés + catalogue des vérifications
  scripts/quiz.js          Quiz
  scripts/demos.js         Démos interactives (une fonction par démo, init via data-demo)
supports/                  PDFs originaux (non versionnés)
```

## 4. Composants transverses

- **Playground** `<div class="playground">` + `<template data-lang="html|css">` : onglets, édition, aperçu live, réinitialiser, ouvrir en plein écran.
- **Exercice** `data-exercise="id"` (guidé ou autonome, indices progressifs facultatifs) : un playground + une liste de critères vérifiés sur le DOM de l'aperçu (`querySelector`, `getComputedStyle`). Bouton « Vérifier », solution dépliable.
- **Quiz** `data-quiz` : questions en JSON inline, feedback immédiat et explication.
- **Démo** `data-demo="nom"` : initialisée par `demos.js`.

## 5. Lots de développement

1. **Socle** : design system, layout, navigation, accueil, playground, moteur d'exercices, quiz. ✅
2. **Modules M1 → M4** (cœur du semestre, TD2/TD3 auto-corrigés). ✅
3. **Modules M5 → M8** + page projet + ressources. ✅
4. **Exercices bonus** : page `exos-bonus.html` (formulaire, chemins relatifs, DevTools, validateur W3C, centrer, Grid, position, navbar Bootstrap, grille maison, mobile-first, synthèse). ✅
5. Pistes ensuite : mode « enseignant » (afficher toutes les solutions), export de progression, plus d'exos par notion, intégration JS (DOM, événements) si le cours s'étend, traduction des démos en fiches imprimables.

## 6. Améliorations pédagogiques planifiées (non réalisées)

Principe directeur : les supports PDF font foi, le site est un complément. Le projet exige volontairement des notions non couvertes : l'étudiant doit apprendre à **chercher par lui-même**. Copier une solution est son choix et son risque : pas de verrou sur les solutions.

### A. Mettre la recherche autonome en avant
- Encart récurrent **« À chercher »** (déjà utilisé dans les exos bonus) : mot-clés à taper, lien vers la bonne page MDN, pas la réponse.
- Section **« Savoir chercher »** sur la page Ressources : lire MDN, formuler une recherche, lire un message d'erreur du validateur, repérer une réponse fiable (MDN, caniuse, documentation officielle), se méfier des copier-coller.
- Page d'accueil : expliquer la démarche (reformuler, chercher, essayer, ajuster).
- Pour les exercices existants : retirer les noms de propriétés des consignes quand ils ne servent pas la compréhension (ex. TD3 exo 2), et les remplacer par un résultat visuel.
- Indices **gradués** plutôt qu'une solution unique : indice 1 = mot-clé de recherche, indice 2 = lien MDN, indice 3 = solution.

### B. Qualité du feedback
- Champ `hint` par critère de `CHECKS`, affiché si le critère échoue après « Vérifier » (formulé comme une question, jamais comme la réponse).
- Message d'aide quand 0 critère n'est validé (« Ouvre l'aperçu dans un onglet et inspecte-le »).

### C. Structure des modules
- En tête de module : objectifs (« À la fin tu sauras… »), durée estimée, prérequis.
- Encarts « Erreurs fréquentes » : id vs classe, margin vs padding, `justify-content` vs `align-items`, `target="_blank"` sans `rel`.
- Promouvoir spécificité/héritage, DevTools et anatomie d'une URL de « Bonus » vers le corps du cours (ou au moins les pointer depuis l'essentiel).
- Exercices « prédire avant de voir » dans chaque module CSS.

### D. Évaluation
- Quiz de 6 à 8 questions, distracteurs ciblant de vraies idées fausses, questions « que voit-on ? » et à réponses multiples.
- Quiz final transversal (mélange des modules).
- Auto-explication après réussite : une question « pourquoi ça marche ? ».

### E. Lien avec le projet
- Jalons intermédiaires suggérés (TD2 : 5 pages en HTML ; TD3 : charte appliquée ; avant rendu : audit).
- Section « Erreurs fréquentes dans les rendus » et barème indicatif.
- Corriger la date de rendu (15/01/2026 est dépassée).

### F. Suivi enseignant
- Export de la progression (JSON ou code) à déposer sur MesCoursJV (ENT).
- Mode « enseignant » affichant toutes les solutions.
