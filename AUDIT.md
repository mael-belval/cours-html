# Audit d'auto-conformité du site

Audit réalisé le 8 décembre 2026 sur le site généré (`dist/`, 21 pages). Outils : Nu HTML Checker (`vnu.jar`), Lighthouse (Edge headless, 4 catégories), scripts de mesure dans le navigateur intégré, vérification des liens internes.

## Résultats

| Contrôle | Résultat |
|---|---|
| HTML valide (Nu Checker, 21 pages) | Aucune erreur, aucune alerte |
| Défilement horizontal à 320, 375, 768, 1 024, 1 440 px (21 pages) | Aucun, après correction (voir anomalies) |
| Titres : un `h1`, pas de saut de niveau ; langue ; `alt` ; libellé de chaque champ ; nom de chaque lien et bouton ; `id` uniques | Conforme sur les 21 pages (accueil : 2e `h1` dans l'aperçu animé masqué par `aria-hidden`) |
| Contraste AA du texte, thèmes clair et sombre | Conforme, sauf démos volontairement non conformes du module Accessibilité |
| Lighthouse accessibilité | 100 sur 19 pages ; 97 sur Accessibilité (démos de mauvais contraste voulues) et Internet & Web (corrigé ensuite) |
| Lighthouse bonnes pratiques | 100 sur 17 pages ; 96 sur 3 pages (voir console) |
| Lighthouse SEO | 100 sur 21 pages |
| Lighthouse performance | 81 à 100 (plus bas : pages à nombreux éditeurs et démos) |
| Liens internes et ancres | Aucun lien cassé dans le contenu (les « liens » détectés dans le code d'exemple sont des extraits à afficher) |
| URL externes (90) | 9 adresses MDN obsolètes corrigées ; 403/406 = sites qui refusent les requêtes automatiques |
| Navigation au clavier : aucun `tabindex` positif ; `:focus-visible` global (contour 3 px) ; seule exception, le titre du sommaire, couverte par `:focus-within` sur la ligne | Conforme (lecture du CSS et du DOM des 20 pages) |
| Éditeurs de code : pas de piège clavier | Échap puis Tab, ou Maj + Tab, quitte l'éditeur ; aide affichée sous chaque éditeur |
| Résultat des exercices sans la couleur seule | Texte masqué « Validé : » / « Non validé : » + icône + message d'état |
| Quiz | Marqueurs textuels « Bonne réponse » / « Réponse incorrecte » |

## Anomalies trouvées et corrections

| Anomalie | Correction |
|---|---|
| En-tête qui déborde à 320 px (pages entières) | Espacements réduits et sous-titre masqué sous 24 rem (`style.css`) |
| Quiz : le bloc `fieldset` s'élargissait à cause du code des réponses (débordement à 375 px) | `min-width: 0` sur `.quiz fieldset` |
| URL longue qui dépasse à 320 px (Internet & Web) | `overflow-wrap: anywhere` sur les liens du contenu |
| Contraste insuffisant : éléments de la grille (mode sombre), attributs de l'arbre DOM, lignes en attente de la démo de chargement | Couleurs et opacité ajustées |
| `<main>` dans l'aperçu animé de l'accueil (erreur de validation) | Remplacé par un `div` |
| `</script>` dans le code d'un éditeur fermait la balise de l'éditeur | Échappement à l'écriture, restitution à la lecture (`Playground.astro`, `playground.js`) |
| Script de la grille d'auto-évaluation écrit après `</html>` | Déplacé dans le contenu de la page |
| Pas d'aide au clavier pour sortir des éditeurs | Aide visible, liée aux champs par `aria-describedby` |
| Résultat des critères indiqué par la couleur et une icône | Texte masqué ajouté |
| Requête `/favicon.ico` en 404 | `favicon.svg` ajouté |
| Ancre inexistante `formulaires.html#get-post` | Pointe vers `#envoi` |

## Constats non corrigés (volontaires)

- **Module Accessibilité** : les démos de mauvais contraste (texte gris sur blanc, rouge sur fond sombre…) sont l'objet de la démonstration.
- **Console** : les exercices de débogage et bonus utilisent des images dont le chemin est volontairement faux (erreurs 404 attendues) et un `<script>` bloqué par l'aperçu sans scripts. Un message de proxy apparaît sur la page CSS quand le réseau de test bloque une ressource externe.
- **Performance** : pages avec plusieurs éditeurs ; non traité.
- Validité du code des exemples : les solutions des exercices sont vérifiées par leurs critères ; les extraits de cours n'ont pas été validés un à un par un outil.

---

# Fiabilisation technique et pédagogique (passe du 9 décembre 2026)

Cette seconde passe ajoute des contrôles **automatisés et rejouables**. Elle complète l'audit ci-dessus sans le remplacer : les mesures Lighthouse et Nu Checker de la première passe n'ont **pas** été refaites (voir « Non réalisé »).

## Conditions

| Élément | Valeur |
|---|---|
| Environnement | Windows 11, Node 24.12.0, npm 11.12.1 |
| Navigateur des tests | Chromium 159.0.8154.6 (headless, via Playwright 1.65.2) |
| Site testé | `dist/` généré par `npm run build` (Astro 7.4.14), servi par `scripts/serve-dist.mjs` |
| Réseau | Extérieur coupé pendant les tests (images distantes remplacées par un pixel) |

## Résultats

| Contrôle | Commande | Résultat |
|---|---|---|
| Tests de bout en bout | `npm run test:only` | **356 tests réussis**, 0 échec (8 fichiers dans `tests/`) |
| Isolation des aperçus | `tests/security.spec.js` | Aucun script de l'étudiant dans l'aperçu intégré ; onglet « Ouvrir » en origine opaque (`SecurityError` sur `localStorage` et `window.parent`) ; `noopener` ; URL `blob:` libérées |
| Critères des exercices | `tests/exercises.spec.js`, `tests/criteria.spec.js` | Pour chaque exercice : initial en échec, solution officielle validée, réinitialisation, code invalide sans blocage. Six faux positifs corrigés et verrouillés par des tests de non-régression |
| Progression | `tests/progress.spec.js` | Première réussite mémorisée, deux onglets synchronisés, stockage indisponible ou corrompu toléré, migration du format, réinitialisation |
| Accessibilité automatisée | `tests/accessibility.spec.js` | axe-core WCAG 2.2 AA sans violation, thèmes clair et sombre ; pas de défilement horizontal à 320 px ; zoom 200 % ; mouvement réduit |
| HTML généré | `npm run check:html` | 21 pages, 0 erreur (html-validate, règles de validité ; les règles de style d'écriture sont désactivées) |
| Liens internes et ancres | `npm run check:links` | 21 pages, 655 liens vérifiés, 0 erreur (exemples de code affichés exclus ; maquette décorative de l'accueil exclue) |
| Dépendances | `npm audit` | 0 vulnérabilité (Astro 7.4.0 → 7.4.14 corrige les avis signalés) |
| CSS | `node scripts/css-coverage.mjs` | 56 499 caractères générés, 71 % utilisés sur au moins une page à l'ouverture |
| Coût de chargement | `node scripts/measure-load.mjs` | Aperçus d'éditeurs rendus à l'approche de l'écran : 0 sur 6 à 12 rendus à l'ouverture ; temps de blocage entre 40 et 78 ms sur les pages à nombreux éditeurs |
| Découpage | — | Sortie CSS **identique octet pour octet** avant et après découpage de `style.css` ; démos chargées à la demande |

## Anomalies trouvées pendant cette passe

| Anomalie | Correction |
|---|---|
| Critères trop permissifs ou trop stricts (six cas : faux positifs et solutions valides refusées) | Critères réécrits sur le résultat observable ; tests de non-régression |
| Un critère qui lève une exception pouvait être pris pour une réussite | Compté en échec, erreur journalisée |
| Réussite mémorisée puis exercice modifié : l'affichage mélangeait première réussite et résultat courant | Deux états distincts (`is-done` et `is-passing`) |
| Quiz absents de la progression | Identifiants `page#numéro`, mémorisés sur un score parfait |
| Données de stockage invalides ou anciennes | `migrate()` et filtrage des identifiants |
| Brouillon non enregistré par `setCode` | `setCode` déclenche les écouteurs de changement |

## Reproduire

```bash
npm ci
npm run test:install
npm run check        # build + liens + HTML + tests, comme la CI
node scripts/css-coverage.mjs
node scripts/measure-load.mjs
npm audit
```

## Non réalisé ou partiel

- **Lighthouse** et **Nu Checker** non relancés : les chiffres de la première passe datent d'avant ces modifications.
- **Lecteur d'écran** (NVDA, VoiceOver) : aucun test manuel. axe-core ne détecte qu'une partie des problèmes d'accessibilité.
- **Zoom à 200 % et réduction de la fenêtre** : simulés par Playwright, pas essayés à la main sur un vrai poste.
- **Navigateurs** : Chromium et WebKit exécutés en local ; Firefox ne se lance pas sur le poste de développement, il dépend de la CI.
- **Sécurité des aperçus** : `allow-popups-to-escape-sandbox` supprimé ; les ressources distantes des aperçus (Bootstrap via jsDelivr, Google Fonts, picsum.photos) restent permises (CSP : `connect-src` et `frame-src` fermés) car l'exercice les exige ; risque limité à la divulgation de l'adresse IP à ces hébergeurs.
- **Contrôles du 9 décembre** : liens internes 655 vérifiés, 0 erreur ; HTML 21 pages valides ; focus visible vérifié sur tous les éléments focalisables des 21 pages, deux thèmes.
- **Styles** : `style.css` est découpé en fichiers thématiques, mais les styles ne sont pas déplacés dans les composants Astro et aucune règle inutilisée ou dupliquée n'a été supprimée (risque de régression visuelle sans test visuel).
- **Classification des niveaux** (Fondamental / Complémentaire / Approfondissement) : proposition, à valider par l'équipe enseignante.
- **Console** : le message « Blocked script execution » de l'exercice « source ou DOM » est attendu (aperçu sans scripts).
