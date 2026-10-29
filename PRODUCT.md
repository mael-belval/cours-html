# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Étudiants de BUT1 suivant le cours R1.02 « Internet et Web », qui l'utilisent en autonomie (révisions, TD à la maison, préparation du projet) et en séance. L'enseignant est une seconde audience : il s'en sert en séance, notamment pour montrer des démos et des exercices.

## Product Purpose

Site compagnon du cours R1.02 : rappels de cours, démos interactives, exercices HTML/CSS auto-corrigés dans le navigateur, quiz et checklist de rendu du projet. Il réussit quand l'étudiant comprend les notions des supports, progresse en autonomie et rend un projet correct.

## Positioning

- Aligné sur les supports du cours (Amphis 1 à 4, TD1 à 3, projet), pas sur un programme générique.
- Exercices corrigés dans le navigateur, sans compte ni serveur ; la progression reste dans le `localStorage`.
- Il apprend à chercher par soi-même : les consignes décrivent le résultat attendu, pas les balises ni les propriétés à employer, avec des encarts « À chercher » et sans verrou sur les solutions.
- Le site montre l'exemple : HTML sémantique, valide W3C, accessible, responsive, thème clair/sombre.

## Operating Context

- Les PDF du cours (dossier `supports/`, non versionné) font foi ; le site les complète sans les copier.
- Les exercices s'ajoutent dans les pages avec leurs critères dans `src/scripts/exercises.js`, selon le README.
- Le rendu du projet se fait en ZIP sur MesCoursJV (ENT).

## Capabilities and Constraints

- Site statique généré par Astro (`npm run build` produit `dist/`) : le résultat est du HTML / CSS / JS pur côté navigateur, sans runtime. Astro est la seule dépendance de build ; Bootstrap 5.3.3 est servi par le site (`public/vendor/`) pour les aperçus d'exercices. Voir README.md et PLAN.md.
- Modules : Internet & Web, HTML & DOM, CSS, mise en page, Bootstrap, responsive, accessibilité, SEO ; plus TD, bonnes pratiques, projet, ressources et exercices bonus facultatifs.
- Contenu et interface 100 % en français.

## Brand Commitments

Aucune identité de marque propre établie. Le design system est dans `src/styles/style.css` et documenté dans DESIGN.md.

## Evidence on Hand

- Contenu pédagogique réel dans `src/pages/` ; moteur d'exercices et critères dans `src/scripts/exercises.js`.
- À ne jamais inventer : témoignages, chiffres d'usage, statistiques de réussite ; ni reproduire les PDF à l'identique.

## Product Principles

1. Les supports du cours font foi ; le site les complète sans les remplacer.
2. L'étudiant cherche : décrire le résultat, pas la solution.
3. Le site pratique ce qu'il enseigne (sémantique, accessibilité, responsive).
4. Rien à installer, aucun compte : ouvrir et travailler.
5. Aucun contenu inventé.

## Accessibility & Inclusion

Niveau WCAG AA exigé : contrastes, navigation au clavier, lien d'évitement, respect de `prefers-reduced-motion`.
