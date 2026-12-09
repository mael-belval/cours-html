# R1.02 Internet et Web — site de support

Site compagnon du cours R1.02 (BUT1) : rappels de cours, démos interactives, exercices HTML/CSS auto-corrigés dans le navigateur, quiz et checklist du projet. Les supports PDF du cours font foi ; le site est un complément.

- Pages générées par **[Astro](https://astro.build)** en mode statique : le résultat (`dist/`) est du HTML/CSS/JS pur, sans serveur, déployé sur Cloudflare.
- Côté navigateur : **vanilla JS / CSS**, aucune bibliothèque.
- Progression et brouillons enregistrés dans le `localStorage` du navigateur de l'étudiant (aucune donnée envoyée).

Documents liés : [PLAN.md](PLAN.md) (plan et analyse des supports), [AUDIT.md](AUDIT.md) (contrôles réalisés et limites), [SUIVI.md](SUIVI.md) (suivi des modifications), [tests/README.md](tests/README.md) (tests automatisés).

## Prérequis

Node.js **22.22 ou plus** (développé avec Node 24 et npm 11) et npm 9.6.5 ou plus. Les tests utilisent Chromium, Firefox et WebKit, installés par Playwright.

## Commandes

```bash
npm install
npm run dev          # http://localhost:4321, rechargement à chaud
npm run build        # génère dist/
npm run preview      # sert dist/

npm run test:install # une fois : télécharge Chromium, Firefox et WebKit pour Playwright
npm test             # build puis tests de bout en bout
npm run test:only    # tests seuls (dist/ déjà construit)
npm run check:links  # liens internes et ancres de dist/
npm run check:html   # validité du HTML de dist/ (html-validate)
npm run check        # tout ce qui précède, dans l'ordre (comme la CI)
```

L'intégration continue ([.github/workflows/ci.yml](.github/workflows/ci.yml)) exécute `npm ci`, le build, les deux contrôles de `dist/` puis les tests, à chaque envoi sur `main` et à chaque pull request.

## Déploiement (Cloudflare Workers Builds)

Build command : `npm run build`. Deploy command : `npx wrangler deploy` (défaut) ; `wrangler.jsonc` indique que les fichiers à servir sont dans `dist/`. Preview command : `npx wrangler preview` (défaut).

Avant un déploiement : `npm run check` doit réussir. CSS et JS sont traités par Vite (minifiés, noms avec empreinte dans `dist/_astro/`). Chaque composant charge son propre script : une page n'embarque que ce qu'elle utilise (`Playground`, `Exercise`, `Quiz`, `Demo`) ; `main.js` est présent partout, et le code d'une démo n'est téléchargé que si la démo est dans la page.

## Organisation

| Dossier / fichier | Rôle |
|---|---|
| `src/data/site.ts` | **registre des pages** : menu, cartes de l'accueil, pager précédent/suivant, titres, numéros de module |
| `src/data/modules.ts` | prérequis, objectifs (« Être capable de… »), synthèse et références MDN de chaque module ; grille de compétences |
| `src/layouts/Base.astro` | `<head>`, en-tête, navigation, pied de page (un seul endroit pour tout changement de design) |
| `src/layouts/Page.astro` | page de contenu : sommaire, en-tête de module, légende des niveaux, pager |
| `src/components/` | `Exercise`, `Playground`, `Disclosure`, `Callout`, `CodeBlock`, `Quiz`, `Demo`, `Level` ; pour l'accueil : `HeroBuild`, `StyleSwitch` |
| `src/pages/index.astro` | accueil |
| `src/pages/pages/*.astro` | contenu de chaque module, du TD, du projet… (URL `/pages/<nom>.html`) |
| `src/styles/` | `style.css` (point d'entrée : ordre des `@import` = ordre de la cascade) et les fichiers `tokens`, `base`, `layout`, `components`, `inspector`, `demos`, `http-flow`, `home`, `pages` |
| `src/scripts/main.js` | thème, menu, sommaire, stockage, progression : expose `window.R102` |
| `src/scripts/playground.js` | éditeurs et aperçus isolés |
| `src/scripts/exercises/` | moteur de correction (`engine.js`), vérifications réutilisables (`validators/`), **critères par module** (`modules/`) |
| `src/scripts/demos/` | démos chargées à la demande : `index.js` (table nom → module), `modules/`, `util.js` |
| `src/scripts/quiz.js`, `hero-build.js` | quiz ; animation d'accueil |
| `scripts/` | outils du dépôt (Node) : `serve-dist.mjs`, `check-links.mjs`, `check-html.mjs`, `css-coverage.mjs`, `measure-load.mjs` |
| `tests/` | tests Playwright (voir [tests/README.md](tests/README.md)) |
| `supports/` | PDF originaux du cours (non versionnés) |

Règle : tout élément répété (en-tête, menu, pager, exercice, quiz…) passe par un layout ou un composant, jamais par du HTML copié-collé. Les pages et leurs liens se déclarent dans `src/data/site.ts`.

## Ajouter une page (un module)

1. Créer `src/pages/pages/<nom>.astro` en s'inspirant d'une page existante (layout `Page`, slots `lead` et `sources`).
2. L'ajouter dans `src/data/site.ts` (titre, en-tête, précédent/suivant, carte d'accueil si besoin) et, si c'est une entrée du menu, dans `nav`.
3. Pour un module : renseigner ses prérequis, objectifs et synthèse dans `src/data/modules.ts`.
4. `npm run check` : le test de navigation parcourt toutes les pages du registre.

## Niveaux de connaissance

Chaque section d'un module porte un niveau, affiché par le composant `Level` à côté du titre : **Fondamental** (à connaître et à savoir appliquer), **Complémentaire** (à comprendre) ou **Approfondissement** (facultatif). La légende est dans `Page.astro`. La classification est une proposition, à valider par l'équipe enseignante.

```astro
<h2 id="balise">Anatomie d'une balise <Level level="core" /></h2>
```

## Composants

Dans le contenu d'une page, le code s'écrit **brut** (pas besoin d'échapper `<`, `>`, `&` dans les props) ; dans le texte courant, les accolades `{` `}` s'écrivent `&#123;` `&#125;` (syntaxe Astro).

```astro
<Callout variant="tip" title="Astuce"><p>…</p></Callout>
<Disclosure summary="Un indice"><p>…</p></Disclosure>
<CodeBlock code={`<p>Du HTML affiché tel quel</p>`} />
<Demo name="dom-tree" />
```

## Ajouter un quiz

```astro
<Quiz questions={[{ question: `…`, options: [`A`, `B`, `C`], answer: "b", explain: `Pourquoi B, et pourquoi pas A ni C.` }]} />
```

`answer` est la lettre de la bonne réponse. L'explication s'affiche après validation. Un quiz réussi du premier coup compte dans la progression (identifiant `page#numéro`) : **ne pas réordonner les quiz d'une page** sans en mesurer l'effet sur la progression des étudiants.

## Ajouter un exercice

1. Dans une page, ajouter un bloc (la pastille de progression de l'accueil compte les `<Exercise>` toute seule) :

   ```astro
   <Exercise name="module/nom" id="exo-nom" title="Titre">
     <p>Consigne : le résultat attendu, pas les balises ni les propriétés à employer.</p>
     <Playground id="module-nom" html={`…code de départ…`} css={`…`} />
   </Exercise>
   ```

   - `kind="guided"` (défaut) : consigne pas à pas, code de départ. `kind="autonomous"` : énoncé, résultat attendu et critères, sans étapes détaillées ni solution partielle.
   - `hints={[…]}` : indices progressifs. La solution se place dans le slot `solution`.
   - `requires="…"` : signale qu'un exercice mobilise une notion hors du périmètre du module (affiché sous le titre).
   - Les exercices laissent l'étudiant chercher : plusieurs solutions doivent passer, les critères portent sur le **résultat observable**, pas sur une écriture particulière.

2. Dans `src/scripts/exercises/modules/<module>.js`, ajouter ses critères sous la clé `"module/nom"`. Un critère = un `label` (lisible par l'étudiant) et une fonction `test(ctx)` :

   ```js
   "seo/page": [
     { label: "Un seul <h1> sur la page", test: ({ $$ }) => $$("h1").length === 1 },
     { label: "Le texte reste lisible à 400 px", width: 400, test: ({ doc, win }) => noOverflow(doc, win) }
   ]
   ```

   Le contexte `ctx` donne `# R1.02 Internet et Web — site de support

Site compagnon du cours R1.02 (BUT1) : rappels de cours, démos interactives, exercices HTML/CSS auto-corrigés dans le navigateur, quiz et checklist du projet. Les supports PDF du cours font foi ; le site est un complément.

- Pages générées par **[Astro](https://astro.build)** en mode statique : le résultat (`dist/`) est du HTML/CSS/JS pur, sans serveur, déployé sur Cloudflare.
- Côté navigateur : **vanilla JS / CSS**, aucune bibliothèque.
- Progression et brouillons enregistrés dans le `localStorage` du navigateur de l'étudiant (aucune donnée envoyée).

Documents liés : [PLAN.md](PLAN.md) (plan et analyse des supports), [AUDIT.md](AUDIT.md) (contrôles réalisés et limites), [SUIVI.md](SUIVI.md) (suivi des modifications), [tests/README.md](tests/README.md) (tests automatisés).

## Prérequis

Node.js **22.22 ou plus** (développé avec Node 24 et npm 11) et npm 9.6.5 ou plus. Les tests utilisent Chromium, Firefox et WebKit, installés par Playwright.

## Commandes

```bash
npm install
npm run dev          # http://localhost:4321, rechargement à chaud
npm run build        # génère dist/
npm run preview      # sert dist/

npm run test:install # une fois : télécharge Chromium, Firefox et WebKit pour Playwright
npm test             # build puis tests de bout en bout
npm run test:only    # tests seuls (dist/ déjà construit)
npm run check:links  # liens internes et ancres de dist/
npm run check:html   # validité du HTML de dist/ (html-validate)
npm run check        # tout ce qui précède, dans l'ordre (comme la CI)
```

L'intégration continue ([.github/workflows/ci.yml](.github/workflows/ci.yml)) exécute `npm ci`, le build, les deux contrôles de `dist/` puis les tests, à chaque envoi sur `main` et à chaque pull request.

## Déploiement (Cloudflare Workers Builds)

Build command : `npm run build`. Deploy command : `npx wrangler deploy` (défaut) ; `wrangler.jsonc` indique que les fichiers à servir sont dans `dist/`. Preview command : `npx wrangler preview` (défaut).

Avant un déploiement : `npm run check` doit réussir. CSS et JS sont traités par Vite (minifiés, noms avec empreinte dans `dist/_astro/`). Chaque composant charge son propre script : une page n'embarque que ce qu'elle utilise (`Playground`, `Exercise`, `Quiz`, `Demo`) ; `main.js` est présent partout, et le code d'une démo n'est téléchargé que si la démo est dans la page.

## Organisation

| Dossier / fichier | Rôle |
|---|---|
| `src/data/site.ts` | **registre des pages** : menu, cartes de l'accueil, pager précédent/suivant, titres, numéros de module |
| `src/data/modules.ts` | prérequis, objectifs (« Être capable de… »), synthèse et références MDN de chaque module ; grille de compétences |
| `src/layouts/Base.astro` | `<head>`, en-tête, navigation, pied de page (un seul endroit pour tout changement de design) |
| `src/layouts/Page.astro` | page de contenu : sommaire, en-tête de module, légende des niveaux, pager |
| `src/components/` | `Exercise`, `Playground`, `Disclosure`, `Callout`, `CodeBlock`, `Quiz`, `Demo`, `Level` ; pour l'accueil : `HeroBuild`, `StyleSwitch` |
| `src/pages/index.astro` | accueil |
| `src/pages/pages/*.astro` | contenu de chaque module, du TD, du projet… (URL `/pages/<nom>.html`) |
| `src/styles/` | `style.css` (point d'entrée : ordre des `@import` = ordre de la cascade) et les fichiers `tokens`, `base`, `layout`, `components`, `inspector`, `demos`, `http-flow`, `home`, `pages` |
| `src/scripts/main.js` | thème, menu, sommaire, stockage, progression : expose `window.R102` |
| `src/scripts/playground.js` | éditeurs et aperçus isolés |
| `src/scripts/exercises/` | moteur de correction (`engine.js`), vérifications réutilisables (`validators/`), **critères par module** (`modules/`) |
| `src/scripts/demos/` | démos chargées à la demande : `index.js` (table nom → module), `modules/`, `util.js` |
| `src/scripts/quiz.js`, `hero-build.js` | quiz ; animation d'accueil |
| `scripts/` | outils du dépôt (Node) : `serve-dist.mjs`, `check-links.mjs`, `check-html.mjs`, `css-coverage.mjs`, `measure-load.mjs` |
| `tests/` | tests Playwright (voir [tests/README.md](tests/README.md)) |
| `supports/` | PDF originaux du cours (non versionnés) |

Règle : tout élément répété (en-tête, menu, pager, exercice, quiz…) passe par un layout ou un composant, jamais par du HTML copié-collé. Les pages et leurs liens se déclarent dans `src/data/site.ts`.

## Ajouter une page (un module)

1. Créer `src/pages/pages/<nom>.astro` en s'inspirant d'une page existante (layout `Page`, slots `lead` et `sources`).
2. L'ajouter dans `src/data/site.ts` (titre, en-tête, précédent/suivant, carte d'accueil si besoin) et, si c'est une entrée du menu, dans `nav`.
3. Pour un module : renseigner ses prérequis, objectifs et synthèse dans `src/data/modules.ts`.
4. `npm run check` : le test de navigation parcourt toutes les pages du registre.

## Niveaux de connaissance

Chaque section d'un module porte un niveau, affiché par le composant `Level` à côté du titre : **Fondamental** (à connaître et à savoir appliquer), **Complémentaire** (à comprendre) ou **Approfondissement** (facultatif). La légende est dans `Page.astro`. La classification est une proposition, à valider par l'équipe enseignante.

```astro
<h2 id="balise">Anatomie d'une balise <Level level="core" /></h2>
```

## Composants

Dans le contenu d'une page, le code s'écrit **brut** (pas besoin d'échapper `<`, `>`, `&` dans les props) ; dans le texte courant, les accolades `{` `}` s'écrivent `&#123;` `&#125;` (syntaxe Astro).

```astro
<Callout variant="tip" title="Astuce"><p>…</p></Callout>
<Disclosure summary="Un indice"><p>…</p></Disclosure>
<CodeBlock code={`<p>Du HTML affiché tel quel</p>`} />
<Demo name="dom-tree" />
```

## Ajouter un quiz

```astro
<Quiz questions={[{ question: `…`, options: [`A`, `B`, `C`], answer: "b", explain: `Pourquoi B, et pourquoi pas A ni C.` }]} />
```

`answer` est la lettre de la bonne réponse. L'explication s'affiche après validation. Un quiz réussi du premier coup compte dans la progression (identifiant `page#numéro`) : **ne pas réordonner les quiz d'une page** sans en mesurer l'effet sur la progression des étudiants.

## Ajouter un exercice

1. Dans une page, ajouter un bloc (la pastille de progression de l'accueil compte les `<Exercise>` toute seule) :

   ```astro
   <Exercise name="module/nom" id="exo-nom" title="Titre">
     <p>Consigne : le résultat attendu, pas les balises ni les propriétés à employer.</p>
     <Playground id="module-nom" html={`…code de départ…`} css={`…`} />
   </Exercise>
   ```

   - `kind="guided"` (défaut) : consigne pas à pas, code de départ. `kind="autonomous"` : énoncé, résultat attendu et critères, sans étapes détaillées ni solution partielle.
   - `hints={[…]}` : indices progressifs. La solution se place dans le slot `solution`.
   - `requires="…"` : signale qu'un exercice mobilise une notion hors du périmètre du module (affiché sous le titre).
   - Les exercices laissent l'étudiant chercher : plusieurs solutions doivent passer, les critères portent sur le **résultat observable**, pas sur une écriture particulière.

2. Dans `src/scripts/exercises/modules/<module>.js`, ajouter ses critères sous la clé `"module/nom"`. Un critère = un `label` (lisible par l'étudiant) et une fonction `test(ctx)` :

   ```js
   "seo/page": [
     { label: "Un seul <h1> sur la page", test: ({ $$ }) => $$("h1").length === 1 },
     { label: "Le texte reste lisible à 400 px", width: 400, test: ({ doc, win }) => noOverflow(doc, win) }
   ]
   ```

   , `$` (recherche dans l'aperçu), `css(el, prop)`, `doc`, `win`, `code` (`{ html, css }` saisis) et `pg` (l'éditeur, dont `pg.initial`). `width` fait rendre l'aperçu à cette largeur (media queries). Les vérifications réutilisables sont dans `validators/` (`dom.js`, `css.js`, `forms.js`, `accessibility.js`) : les préférer à du code copié.

3. Ajouter si besoin un test de non-régression dans `tests/criteria.spec.js` (une solution presque correcte qui doit être rejetée, une solution alternative qui doit être acceptée). `tests/exercises.spec.js` vérifie déjà pour **chaque** exercice : initial en échec, correction officielle validée, réinitialisation, code invalide sans blocage.

Un critère qui plante (exception) n'est jamais compté comme réussi : il s'affiche en échec et l'erreur est écrite dans la console.

## Ajouter une démo

1. Dans `src/scripts/demos/modules/<module>.js`, définir `DEMOS["nom"] = (root) => { … }` (utilitaires dans `../util.js`).
2. Déclarer le fichier dans la table `LOADERS` de `src/scripts/demos/index.js`.
3. Placer `<Demo name="nom" />` dans la page. Le test `tests/demos.spec.js` construit chaque démo et vérifie que la page ne charge que les démos qu'elle contient.

## Progression et stockage local

Tout est dans le `localStorage`, clés préfixées `r102:` (interface `window.R102.store`) :

| Clé | Contenu |
|---|---|
| `r102:done` | identifiants des exercices **réussis une première fois** (`module/nom`) |
| `r102:quiz` | identifiants des quiz réussis (`page#numéro`) |
| `r102:schema` | version du format (2) ; `migrate()` dans `main.js` convertit les anciennes données et écarte les valeurs invalides |
| `r102:theme`, brouillons des éditeurs | préférence de thème ; code saisi dans chaque éditeur |

La première réussite d'un exercice est mémorisée ; le résultat **courant** (les critères d'aujourd'hui) s'affiche séparément sur l'exercice. Si le stockage est indisponible (navigation privée, quota), le site passe en mémoire pour la session. La progression se synchronise entre onglets (événement `storage`). L'accueil propose une réinitialisation (avec confirmation) qui conserve le thème.

## Isolation des aperçus

Le code saisi par l'étudiant ne doit jamais avoir les droits du site :

- **Aperçu intégré** : `iframe` avec `srcdoc`, `sandbox="allow-same-origin"` **sans** `allow-scripts` (le correcteur lit le DOM de l'aperçu, mais aucun script de l'étudiant ne s'exécute) et une balise CSP (`script-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'`).
- **« Ouvrir ↗ »** : document `Blob` ouvert avec `noopener`, qui n'affiche le code que dans un `iframe` sans `allow-same-origin` : le code s'exécute dans une origine opaque, sans accès au `localStorage`, aux cookies ni à la page du site. Les scripts n'y sont autorisés que pour les exercices qui le déclarent (`tabScripts` sur `Playground`). Les URL `blob:` sont libérées (`revokeObjectURL`).
- Les aperçus des exercices sont rendus à l'approche de l'écran (`IntersectionObserver`) pour limiter le coût de chargement.

Tests : `tests/security.spec.js`.

## Interface `window.R102`

Exposée par `main.js`, utile aux tests et au débogage dans la console :

| Membre | Rôle |
|---|---|
| `R102.store` | `get(clé, défaut)`, `set`, `remove`, `clear()`, `persistent` |
| `R102.progress` | `all()`, `isDone(id)`, `markDone(id)`, `quizzes()`, `isQuizDone(id)`, `markQuizDone(id)`, `reset()` ; émet l'événement `r102:progress` sur `document` |
| `R102.color` | analyse de couleurs, luminance, contraste WCAG |
| `R102.exercises` | `names()`, `init()` (moteur de correction) |
| `R102.demos` | `names()` |
| `window.Playground` | accès aux éditeurs : `doc`, `win`, `setCode(lang, valeur)`, `onRender`, `onChange`, `onReset`, `ensureRendered()`… (voir `playground.js`) |

## Ressources distribuées localement

- **Bootstrap 5.3** dans `public/vendor/` (licence MIT, fichier de licence présent) : utilisé seulement dans les aperçus de la page Bootstrap, pas par le site lui-même.
- **Bricolage Grotesque** dans `public/fonts/` (SIL Open Font License, fichier de licence présent).
- Les dépendances npm sont listées dans `package.json` ; `npm audit` ne signale aucune vulnérabilité à la date de [AUDIT.md](AUDIT.md).
