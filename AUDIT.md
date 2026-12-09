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
