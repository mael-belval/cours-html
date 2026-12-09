# Tests automatisés

Tests de bout en bout avec [Playwright](https://playwright.dev) (Chromium, Firefox, WebKit) sur le site **généré** (`dist/`), servi en local par `scripts/serve-dist.mjs` (port 4399, démarré par `playwright.config.js`). Le réseau extérieur est coupé pendant les tests (`offline()` dans `support/site.js`) : aucun test ne dépend d'Internet.

## Lancer

```bash
npm run test:install   # une fois : installe Chromium, Firefox et WebKit
npm test               # build + tous les tests
npm run test:only      # sans reconstruire dist/
npx playwright test tests/criteria.spec.js            # un seul fichier
npx playwright test -g "formulaires"                  # par titre
npx playwright test --ui                              # mode interactif
```

`dist/` doit refléter les sources : après une modification, `npm run build` avant `test:only`. En CI, un échec conserve le rapport HTML et les traces (`playwright-report/`, `test-results/`).

## Ce que couvre chaque fichier

| Fichier | Contrôle |
|---|---|
| `security.spec.js` | **P0, isolation des aperçus** : l'aperçu intégré n'exécute aucun script et n'a pas d'accès à `window.parent` ni au stockage ; l'onglet « Ouvrir » tourne en origine opaque ; `noopener` ; libération des URL `blob:` ; CSP |
| `exercises.spec.js` | cycle de vie de **chaque exercice** (lu dans les sources `.astro`) : état initial en échec, correction officielle validée, résultats actualisés après modification, réinitialisation, code invalide sans blocage |
| `criteria.spec.js` | non-régression des critères : solutions presque correctes **rejetées** (faux positifs corrigés), solutions alternatives valides **acceptées** |
| `progress.spec.js` | première réussite mémorisée, persistance, deux onglets, stockage indisponible ou corrompu, migration, réinitialisation, thème, grille d'auto-évaluation |
| `quiz.spec.js` | sélection, validation, score, explications, recommencer, progression, clavier |
| `navigation.spec.js` | toutes les pages du registre, menu, précédent/suivant, aucune erreur JavaScript inattendue |
| `demos.spec.js` | chaque démo se construit sans erreur ; seules les démos présentes sont chargées ; indépendance entre démos |
| `accessibility.spec.js` | axe-core (WCAG 2.2 AA) dans les thèmes clair et sombre, clavier, focus visible, noms accessibles, 320 px, zoom 200 %, mouvement réduit |

## Écrire un test

- Ouvrir une page avec `open(page, "formulaires")` : le réseau extérieur est coupé et les éditeurs sont montés.
- `readExercise(page, "module/nom")` lit code de départ et solution ; `runWith(page, nom, code)` applique un code et renvoie les verdicts critère par critère ; `verify`, `results`, `failing(r)` (libellés des critères en échec) et `criterion(r, début)` (un critère par le début de son libellé) exploitent ces verdicts.
- Pour un faux positif corrigé : partir de la correction officielle, la dégrader d'**un** détail, vérifier que **le** critère concerné échoue (et pas les autres).
- Les identifiants d'exercices, de pages et de démos sont lus dans les sources : un nouvel exercice ou une nouvelle page est testé sans rien déclarer ici.

## Limites connues

- Firefox n'a pas pu être lancé sur le poste de développement (Windows : `spawn UNKNOWN`) : il n'est validé que par la CI (Ubuntu). WebKit tourne en local ; sous charge, quelques tests d'exercices y sont instables (ils passent isolés ; la CI relance une fois).
- Les iframes `loading=lazy` hors écran ne se chargent pas sous WebKit : les tests font défiler l'aperçu (`scrollIntoViewIfNeeded`) ou utilisent `fillPreview()` ; le site force `loading=eager` au rendu.
- axe-core ne remplace ni un test au lecteur d'écran, ni un contrôle humain du zoom et de l'ordre de lecture.
- Le message console « Blocked script execution » de l'exercice « source ou DOM » est attendu : c'est l'aperçu sans scripts qui le produit.
- Pas de test visuel (comparaison de captures) : le rendu est vérifié par ses propriétés calculées, pas pixel par pixel.
