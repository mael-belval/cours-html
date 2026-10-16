# Instructions pour Claude

- **Ne jamais ajouter de co-auteur** (`Co-Authored-By`) ni d'autre attribution dans les messages de commit.
- Site statique généré par Astro (HTML / CSS / JS côté navigateur) : voir [README.md](README.md) et [PLAN.md](PLAN.md).
- Tout élément répété (en-tête, menu, pager, exercice, quiz…) passe par un layout ou un composant de `src/`, jamais par du HTML copié-collé. Les pages et leurs liens se déclarent dans `src/data/site.ts`.
- Les nouveaux exercices s'ajoutent comme décrit dans le README (critères dans `src/scripts/exercises.js`).
- Les exercices doivent laisser l'étudiant chercher : la consigne décrit le résultat attendu, pas les balises ni propriétés à employer.
- Les supports de cours PDF font foi ; le site est un complément.
