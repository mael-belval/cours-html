# R1.02 Internet et Web — site de support

Site compagnon du cours R1.02 (BUT1) : rappels de cours, démos interactives, exercices HTML/CSS auto-corrigés dans le navigateur, quiz et checklist du projet.

- Pages générées par **[Astro](https://astro.build)** en mode statique : le résultat (`dist/`) est du HTML/CSS/JS pur, sans runtime, déployé sur Cloudflare Pages.
- Côté navigateur : **vanilla JS / CSS**, aucune dépendance.
- Progression et brouillons enregistrés dans le `localStorage` du navigateur.

Le plan détaillé et l'analyse des supports sont dans [PLAN.md](PLAN.md).

## Lancer en local

```bash
npm install
npm run dev      # http://localhost:4321, rechargement à chaud
npm run build    # génère dist/
npm run preview  # sert dist/
```

## Déploiement (Cloudflare Workers Builds)

Build command : `npm run build`. Deploy command : `npx wrangler deploy` (défaut) ; `wrangler.jsonc` indique que les fichiers à servir sont dans `dist/`. Preview command : `npx wrangler preview` (défaut).

CSS et JS sont traités par Vite (minifiés, noms avec empreinte dans `dist/_astro/`). Chaque composant charge son propre script : une page n'embarque que ce qu'elle utilise (`Playground`, `Exercise`, `Quiz`, `Demo`), `main.js` est présent partout.

## Organisation

| Dossier / fichier | Rôle |
|---|---|
| `src/data/site.ts` | **registre des pages** : menu, cartes de l'accueil, pager précédent/suivant, titres, numéros de module |
| `src/data/modules.ts` | prérequis, objectifs (« Être capable de… »), synthèse et références MDN de chaque module : affichés par `Page.astro` et repris par les fiches de révision ; contient aussi la grille de compétences |
| `src/layouts/Base.astro` | `<head>`, en-tête, navigation, pied de page (un seul endroit pour tout changement de design) |
| `src/layouts/Page.astro` | page de contenu : sommaire, en-tête de module, pager |
| `src/components/` | `Exercise`, `Playground`, `Disclosure`, `Callout`, `CodeBlock`, `Quiz`, `Demo` ; pour l'accueil : `HeroBuild` (page qui se construit à l'ouverture) et `StyleSwitch` |
| `src/pages/index.astro` | accueil |
| `src/pages/pages/*.astro` | contenu de chaque module, du TD, du projet… (URL `/pages/<nom>.html`) |
| `src/styles/style.css` | design system (tokens, thème sombre) et composants, importé par `Base.astro` |
| `src/scripts/` | `main.js` (thème, menu, sommaire, stockage), `playground.js`, `exercises.js` (moteur et **catalogue des critères** `CHECKS`), `demos.js`, `quiz.js`, `hero-build.js` (animation d'accueil, données dans `HeroBuild.astro`) |
| `supports/` | PDF originaux du cours (non versionnés) |

## Ajouter une page

1. Créer `src/pages/pages/<nom>.astro` en s'inspirant d'une page existante (layout `Page`, slots `lead` et `sources`).
2. L'ajouter dans `src/data/site.ts` (titre, en-tête, précédent/suivant, carte d'accueil si besoin) et, si c'est une entrée du menu, dans `nav`.

## Composants

Dans le contenu d'une page, le code s'écrit **brut** (pas besoin d'échapper `<`, `>`, `&` dans les props) ; dans le texte courant, les accolades `{` `}` s'écrivent `&#123;` `&#125;` (syntaxe Astro).

```astro
<Callout variant="tip" title="Astuce"><p>…</p></Callout>
<Disclosure summary="Un indice"><p>…</p></Disclosure>
<CodeBlock code={`<p>Du HTML affiché tel quel</p>`} />
<Demo name="dom-tree" />
<Quiz questions={[{ question: `…`, options: [`A`, `B`], answer: "b", explain: `…` }]} />
```

## Ajouter un exercice

1. Dans une page, ajouter un bloc (la pastille de progression de l'accueil compte les `<Exercise>` toute seule) :

   ```astro
   <Exercise name="module/nom" id="exo-nom" title="Titre">
     <p>Consigne…</p>
     <Playground id="module-nom" html={`…code de départ…`} css={`…`} />
   </Exercise>
   ```

   Deux types d'exercice : `kind="guided"` (défaut : consigne pas à pas, code de départ) et `kind="autonomous"` (énoncé, résultat attendu et critères, sans étapes détaillées ni solution partielle). `hints={[…]}` ajoute des indices progressifs ; la solution se place dans le slot `solution`. Plusieurs solutions doivent passer : les critères portent sur le **résultat observable**, pas sur une écriture particulière.

2. Dans `src/scripts/exercises.js`, ajouter ses critères dans `CHECKS["module/nom"]` : chaque critère a un `label` et une fonction `test(ctx)` qui inspecte l'aperçu (`ctx.$`, `ctx.$$`, `ctx.css(el, prop)`, `ctx.doc`). Ajouter `width: 400` pour tester le rendu à une largeur donnée (media queries).

## Ajouter une démo

Créer `DEMOS["nom"] = (root) => { … }` dans `src/scripts/demos.js`, puis placer `<Demo name="nom" />` dans la page.
