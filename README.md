# R1.02 Internet et Web — site de support

Site compagnon du cours R1.02 (BUT1) : rappels de cours, démos interactives, exercices HTML/CSS auto-corrigés dans le navigateur, quiz et checklist du projet.

- **Vanilla HTML / CSS / JS**, aucune dépendance, aucun build.
- Fonctionne en ouvrant `index.html` directement, ou sur n'importe quel hébergement statique (GitHub Pages, serveur de l'IUT…).
- Progression et brouillons enregistrés dans le `localStorage` du navigateur.

Le plan détaillé et l'analyse des supports sont dans [PLAN.md](PLAN.md).

## Lancer en local

```bash
python -m http.server 8000
```

puis ouvrir http://localhost:8000.

## Organisation

| Dossier / fichier | Rôle |
|---|---|
| `index.html` | accueil et liste des modules |
| `pages/` | un fichier par module, plus TD, bonnes pratiques, projet, ressources et `exos-bonus.html` (exercices d'entraînement facultatifs) |
| `css/style.css` | design system (tokens, thème sombre) et composants |
| `js/main.js` | thème, menu mobile, sommaire, stockage, utilitaires couleur |
| `js/playground.js` | éditeur HTML/CSS avec aperçu live |
| `js/exercises.js` | moteur d'exercices et **catalogue des critères** (`CHECKS`) |
| `js/demos.js` | démos interactives (`data-demo="…"`) |
| `js/quiz.js` | quiz |
| `supports/` | PDF originaux du cours (non versionnés) |

## Ajouter un exercice

1. Dans une page, ajouter un bloc :

   ```html
   <article class="exercise" data-exercise="module/nom" id="exo-nom">
     <header><h3>Titre</h3><span class="badge-done">✓ Réussi</span></header>
     <p>Consigne…</p>
     <div class="playground" data-playground data-id="module-nom">
       <script type="text/plain" data-lang="html">…code de départ…</script>
       <script type="text/plain" data-lang="css">…</script>
     </div>
   </article>
   ```

2. Dans `js/exercises.js`, ajouter ses critères dans `CHECKS["module/nom"]` : chaque critère a un `label` et une fonction `test(ctx)` qui inspecte l'aperçu (`ctx.$`, `ctx.$$`, `ctx.css(el, prop)`, `ctx.doc`). Ajouter `width: 400` pour tester le rendu à une largeur donnée (media queries).
3. Mettre à jour `data-total` de la carte du module dans `index.html`.

## Ajouter une démo

Créer `DEMOS["nom"] = (root) => { … }` dans `js/demos.js`, puis placer `<div class="demo" data-demo="nom"></div>` dans la page.
