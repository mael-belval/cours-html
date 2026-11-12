---
version: 1
slug: "src-layouts-page-astro"
primary_target: "src/layouts/Page.astro"
related_targets: ["src/pages/index.astro","src/layouts/Base.astro","src/styles/style.css"]
---

# Surface brief — pages de cours et accueil

Mode : Read. Lecteurs : étudiants de BUT1 qui révisent ou font un TD, en salle sur PC ou le soir sur portable (thèmes clair et sombre). Question du lecteur : « qu'est-ce que je dois retenir, et où est l'exercice ? ». Build code-led.

À ne pas toucher : contenus, moteur d'exercices, démos, clés de stockage, ancres.

## Direction contract

THESIS: Le site est son propre spécimen : chaque page montre de quoi elle est faite. Il refuse le gabarit « site de documentation » (grille de cartes, pastilles, encarts à filet gauche, surtitres).

OWN-WORLD: Papier froid et encre bleu-noir. Quatre couleurs du box model, chacune avec un travail : orange de marge pour les notes en marge, jaune de bordure pour les mises en garde et bonus, vert de padding pour les exercices et le validé, bleu de contenu pour l'action. Titres en Bricolage Grotesque auto-hébergée, texte en pile système, mono réservé au code et aux noms de balises. Filets fins, coins de 4px, aucune ombre hors menu.

STORY: Le lecteur lit une colonne calme, repère d'un coup d'œil les zones d'atelier plus larges, et peut à tout moment inspecter la page réelle pour voir balises et boîtes.

FIRST VIEWPORT: Page de module : en-tête fin avec le bouton Inspecter ; rail gauche avec progression et sommaire ; grand numéro de module à côté du h1 ; chapô ; colonne de 44rem ; notes dans la marge droite. Accueil : titre, chapô et bouton à gauche au-dessus de la page qui se construit, puis le sommaire numéroté du parcours avec la progression sur chaque ligne.

FORM: Planche annotée. Aucun tirage : la direction a été fixée par l'utilisateur, qui a choisi « Nouvelle identité », « Oui, auto-hébergée » pour la police et « Global, dans l'en-tête » pour l'inspecteur. Interaction signature : le mode Inspecter, qui dessine marge, bordure, padding et contenu de l'élément survolé ou focalisé, avec son nom de balise et ses dimensions. seed: none (unavailable)

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
