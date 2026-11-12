---
name: R1.02 Internet et Web
description: Site compagnon de cours BUT1 qui se montre lui-même, façon planche annotée.
colors:
  bg: "#f3f5f7"
  surface: "#ffffff"
  surface-2: "#e8ecf0"
  text: "#14202b"
  text-muted: "#4d5c6a"
  border: "#cfd7de"
  code-bg: "#e9edf1"
  bx-margin: "#f9cc9d"
  bx-border: "#fddd9b"
  bx-padding: "#c3d08b"
  bx-content: "#8cb6c0"
  accent: "#0b6278"
  accent-soft: "#d9e9ee"
  accent-text: "#ffffff"
  ok: "#4a6410"
  ok-soft: "#e7edd0"
  warn: "#775600"
  warn-soft: "#fcefc6"
  note: "#96470a"
  note-soft: "#fbe6cf"
  ko: "#b3261e"
  ko-soft: "#fbe5e3"
  m1: "#077291"
  m2: "#a94e00"
  m3: "#ab3d8d"
  m4: "#7e4fbf"
  m5: "#816501"
  m6: "#077567"
  m7: "#bd3743"
  m8: "#4b7403"
  bg-dark: "#10171d"
  surface-dark: "#17212a"
  surface-2-dark: "#1f2c37"
  text-dark: "#e6ecf1"
  text-muted-dark: "#a3b3c1"
  border-dark: "#2e3d4a"
  code-bg-dark: "#1a2630"
  accent-dark: "#84cbdb"
  accent-soft-dark: "#16323b"
  accent-text-dark: "#06202a"
  ok-dark: "#b9cf70"
  ok-soft-dark: "#263214"
  warn-dark: "#f0cf72"
  warn-soft-dark: "#3a3010"
  note-dark: "#f2b27a"
  note-soft-dark: "#3a2613"
  ko-dark: "#f2b8b5"
  ko-soft-dark: "#3a1c1b"
typography:
  display:
    fontFamily: "'Bricolage Grotesque', 'Segoe UI Variable Display', 'Segoe UI', system-ui, sans-serif"
    fontSize: "clamp(2.2rem, 4.5vw + 1rem, 3.6rem)"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "'Bricolage Grotesque', 'Segoe UI Variable Display', 'Segoe UI', system-ui, sans-serif"
    fontSize: "1.8rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title-display:
    fontFamily: "'Bricolage Grotesque', 'Segoe UI Variable Display', 'Segoe UI', system-ui, sans-serif"
    fontSize: "1.35rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  title:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "1.15rem"
    fontWeight: 700
    lineHeight: 1.2
  lead:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "0.8rem"
    fontWeight: 700
    letterSpacing: "0em"
  code:
    fontFamily: "ui-monospace, 'Cascadia Code', 'SF Mono', Consolas, 'Liberation Mono', monospace"
    fontSize: "0.9em"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: "3px"
  md: "4px"
spacing:
  xs: "0.25rem"
  sm: "0.5rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "2.5rem"
  section: "3rem"
components:
  button:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: "0.45rem 1rem"
    height: "2.5rem"
  button-hover:
    backgroundColor: "{colors.surface-2}"
  button-primary:
    backgroundColor: "{colors.text}"
    textColor: "{colors.bg}"
    rounded: "{rounded.md}"
    padding: "0.45rem 1rem"
    height: "2.5rem"
  button-primary-hover:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-text}"
  inspect-toggle:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: "0 0.65rem"
    height: "2.5rem"
  inspect-toggle-pressed:
    backgroundColor: "{colors.text}"
    textColor: "{colors.bg}"
  callout:
    textColor: "{colors.text}"
    padding: "0.7rem 0 0"
  exercise:
    textColor: "{colors.text}"
    padding: "1.25rem 0 0"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: "1.1rem 1.25rem"
  playground:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
  menu-modules:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: "0.35rem"
  sommaire-row:
    textColor: "{colors.text}"
    padding: "1rem 0"
  pager:
    textColor: "{colors.text}"
    typography: "{typography.title-display}"
    padding: "1rem 0 0"
  inspect-panel:
    backgroundColor: "{colors.text}"
    textColor: "{colors.text-dark}"
    padding: "0.6rem 1rem"
---

# Design System: R1.02 Internet et Web

## Overview

**Creative North Star: "La Planche annotée"**

Le site est son propre spécimen : chaque page montre de quoi elle est faite. Un bouton « Inspecter », présent dans l'en-tête de toutes les pages, dessine la marge, la bordure, le padding et le contenu de l'élément survolé ou focalisé, avec son nom de balise et ses dimensions, comme le fait l'inspecteur du navigateur. Les couleurs de l'interface sont celles de ce schéma : le cours sur le box model se lit dans la page qui l'enseigne.

Le reste se tait pour laisser lire : papier froid, encre bleu-noir, filets fins, coins de 4px, aucune ombre hors du menu déroulant. Deux rythmes cohabitent : une colonne de lecture étroite et calme, et des zones d'atelier (exercice, éditeur, démo) plus larges, repérables d'un coup d'œil. Les notes sortent dans la marge droite quand l'écran le permet.

Le système refuse le gabarit « site de documentation » : pas de grille de cartes en accueil, pas de pastilles, pas d'encarts à filet gauche coloré, pas de surtitre au-dessus des titres. Le thème sombre est une déclinaison complète des mêmes rôles, pas une inversion.

**Key Characteristics:**
- Mode Inspecter sur chaque page : la signature du site.
- Quatre couleurs du box model, chacune avec un seul travail ; rouge pour l'erreur seulement.
- Titres et chiffres en Bricolage Grotesque auto-hébergée, texte en pile système, monospace pour le code et les balises.
- Colonne de 44rem, rail gauche de 13rem, marge droite de 15rem à partir de 84rem.
- Filets fins au lieu de boîtes ; une seule ombre, sur le menu Modules.
- Thèmes clair et sombre complets, contrastes de texte au niveau AA, focus visible, `prefers-reduced-motion` respecté.

## Colors

Papier froid et encre bleu-noir, plus les quatre teintes que l'inspecteur du navigateur donne au box model, chacune déclinée en une encre lisible qui porte un rôle.

### Primary
- **Bleu de contenu** (`accent`, clair / `accent-dark`, sombre) : l'action. Liens, focus, survol du bouton principal et des liens du pager, numéros des étapes, étiquette « Démo », curseur et contrôles de formulaire. Teinte de zone : `bx-content`, aussi utilisée pour la sélection de texte.

### Secondary
- **Vert de padding** (`ok`, zone `bx-padding`) : l'exercice et le validé. Filet d'ouverture des exercices (`bx-padding`, qui passe à `ok` une fois l'exercice réussi), critères réussis, jauges, progression entamée, étiquette « Exercice ».
- **Jaune de bordure** (`warn`, zone `bx-border`) : mises en garde et bonus. Notes « attention » et « pour aller plus loin », étiquette « Bonus », bandeau sans JavaScript.
- **Orange de marge** (`note`, zone `bx-margin`) : ce qui s'écrit en marge. Notes « astuce », annotations de balises et contour de focus en mode Inspecter.

### Tertiary
- **Rouge d'erreur** (`ko`, fond `ko-soft`) : critères échoués et réponses fausses, rien d'autre.

### Neutral
- **Papier froid** (`bg`) : fond de page, de l'en-tête et du menu mobile.
- **Blanc de feuille** (`surface`) : boutons, encadrés, éditeurs, démos, menu Modules.
- **Gris d'ardoise clair** (`surface-2`) : survols, barre d'onglets, piste des jauges.
- **Encre bleu-noir** (`text`) : texte, bouton principal, filets forts de 2px, état courant de la navigation.
- **Encre atténuée** (`text-muted`) : métadonnées, numéros, sommaire inactif.
- **Filet** (`border`) : tous les filets de 1px.
- **Fond de code** (`code-bg`) : code en ligne, blocs, zone de saisie des éditeurs.

### Teintes de série
Huit teintes `m1` à `m8` (Internet, HTML, CSS, Mise en page, Bootstrap, Responsive, Accessibilité, SEO), avec leurs variantes claires en thème sombre. Elles colorent l'intérieur des démos (boîtes, barres, colonnes, frise) et rien d'autre.

### Thème sombre
Mêmes rôles, valeurs propres (clés `-dark`) : fond `bg-dark`, surfaces `surface-dark` et `surface-2-dark`, texte `text-dark` et `text-muted-dark`, filets `border-dark`. Les quatre encres de rôle et le rouge s'éclaircissent, le texte posé sur l'accent devient sombre (`accent-text-dark`), l'interlignage passe de 1.65 à 1.72. Les teintes de zone `bx-*` ne changent pas. Contrastes de texte calculés sur les valeurs du code : 5,4:1 au minimum en clair, 6,6:1 au minimum en sombre.

### Named Rules
**The One Job Rule.** Chaque couleur du box model a un seul travail : bleu de contenu pour l'action, vert de padding pour l'exercice et le validé, jaune de bordure pour la mise en garde et le bonus, orange de marge pour ce qui s'écrit en marge. Le rouge ne sert qu'à l'erreur.

**The Series Only Rule.** Les huit teintes `m1` à `m8` sont des couleurs de série pour l'intérieur des démos. Elles n'identifient plus un module et n'apparaissent jamais dans l'interface.

**The Paired Soft Rule.** Un fond teinté de rôle porte le texte courant ou l'encre du même rôle : `ok-soft` et `ko-soft` pour les critères et les réponses de quiz, `warn-soft` pour le bandeau sans JavaScript. Jamais une encre de rôle sur le fond doux d'un autre rôle.

## Typography

**Display Font:** Bricolage Grotesque variable (graisses 200 à 800), servie par le site depuis `public/fonts/` sous licence SIL OFL, préchargée, `font-display: swap` ; repli Segoe UI Variable Display, Segoe UI, system-ui.
**Body Font:** pile système (system-ui, Segoe UI, Roboto, Helvetica Neue, Arial).
**Label/Mono Font:** ui-monospace (Cascadia Code, SF Mono, Consolas, Liberation Mono).

**Character:** une grotesque à caractère, serrée et grasse, pour tout ce qui titre ou numérote ; une pile système neutre pour tout ce qui se lit. Une seule police chargée, par le site lui-même.

### Hierarchy
- **Display** (Bricolage 700, clamp(2.2rem, 4.5vw + 1rem, 3.6rem), 1.05, -0.03em) : h1 de page. Le numéro de module le précède à la même taille, en 800 et en encre atténuée, suivi d'un point. Sur l'accueil : clamp(2.6rem, 6vw + 1rem, 5rem), 14ch au plus.
- **Headline** (Bricolage 700, 1.8rem, 1.2, -0.02em) : h2 de section.
- **Title-display** (Bricolage 700, 1.35rem, 1.2, -0.015em) : titres d'exercice et liens du pager. Les lignes du sommaire d'accueil montent à 1.6rem (numéro en 800).
- **Title** (système 700, 1.15rem, 1.2) : h3 courants.
- **Lead** (système 400, 1.25rem, 1.5) : chapô sous le h1.
- **Body** (système 400, 1.0625rem, 1.65 en clair et 1.72 en sombre) : texte courant dans la colonne de 44rem, coupures `pretty`, titres `balance`.
- **Label** (système 700, 0.8rem, sans capitales ni interlettrage) : nature d'une section, posée après le titre et précédée d'un point médian.
- **Code** (monospace 400, 0.9em, 1.5) : code en ligne, blocs, éditeurs, onglets d'éditeur.
- **Interface** (0.95rem, 0.9rem, 0.85rem) : navigation et boutons, rail et pied de page, métadonnées. Notes en marge : 0.875rem, 1.5.

### Named Rules
**The One Hosted Font Rule.** Une seule police est chargée, et c'est le site qui la sert : aucune requête externe. Bricolage Grotesque titre et numérote (h1, h2, numéros, sommaire d'accueil, pager, titres d'exercice, marque) ; elle ne compose jamais de texte courant.

**The Honest Mono Rule.** Le monospace désigne le code et les noms de balises : blocs, éditeurs, onglets de fichier, étiquettes de l'inspecteur, logo `</>`. Jamais une étiquette d'interface.

**The Tabular Figures Rule.** Les nombres qui changent ou s'alignent (compteurs, progression, numéros de module et de sommaire) sont en chiffres tabulaires.

## Layout

Conteneur de 80rem, marges latérales de 1rem. Sous 62rem, tout tient en une colonne : le sommaire de page devient un bloc dépliable entre deux filets, et la navigation un menu ouvert par un bouton « Menu » (cibles de 2.75rem). À partir de 62rem, les pages de cours prennent un rail gauche de 13rem (progression du module puis sommaire, collant à 5rem du haut) séparé de 3rem d'une colonne de lecture de 44rem.

À partir de 84rem, une marge droite de 15rem s'ouvre à 2.5rem de la colonne. Les notes y flottent, en 0.875rem. Les ateliers (exercice, éditeur, démo) s'élargissent jusqu'au bord de cette marge ; dans un exercice, la consigne et les critères restent à 44rem, seul l'éditeur prend la largeur. En dessous de 84rem, les notes restent dans la colonne, sous leur filet.

L'accueil n'a pas de rail : titre, chapô et bouton, puis la page qui se construit, puis le parcours en liste numérotée. Chaque ligne du sommaire passe de deux à quatre colonnes à 56rem (numéro, titre, résumé, progression). Les éditeurs passent d'une à deux colonnes à 52rem. Le libellé du bouton Inspecter disparaît sous 44rem, l'icône reste.

Rythme vertical : 1rem entre paragraphes, 1.5rem sous les notes et les éditeurs, 2.5rem autour des exercices et sous l'en-tête de module, 3rem au-dessus d'un h2, qui porte un filet et 2.25rem de padding.

### Named Rules
**The Two Rhythms Rule.** La lecture reste étroite, l'atelier s'élargit. Un texte ne dépasse jamais 44rem ; seuls exercices, éditeurs et démos prennent la largeur de la marge.

## Elevation & Depth

Le système est plat. La profondeur se lit dans les filets et dans trois valeurs de fond (papier, blanc, gris d'ardoise clair). L'en-tête collant est opaque, sans flou ; le panneau de l'inspecteur est une bande pleine en bas d'écran, bordée d'un filet.

### Shadow Vocabulary
- **Menu** (`box-shadow: 0 2px 4px rgb(20 32 43 / .08), 0 12px 28px rgb(20 32 43 / .12)` ; en sombre `0 2px 4px rgb(0 0 0 / .3), 0 12px 28px rgb(0 0 0 / .4)`) : le panneau flottant du menu Modules sur grand écran, seul élément posé au-dessus de la page. Supprimée quand le menu se déplie dans le flux sous 62rem.

### Named Rules
**The One Shadow Rule.** Une seule ombre, sur le seul élément qui flotte : le menu Modules. Le soulignement de la page courante dans la navigation est un trait de 2px, pas une ombre de profondeur.

## Shapes

Coins presque droits : 4px pour les boutons, liens de navigation, blocs de code, encadrés, éditeurs, démos et réponses de quiz ; 3px pour le code en ligne, `kbd`, les onglets d'éditeur, les lignes de critère et l'étiquette de l'inspecteur. Seule forme pleinement arrondie : la jauge de progression. Le contour de focus arrondit à 2px.

Les séparations sont des filets, pas des boîtes : 1px en couleur de filet partout ; 2px en encre pour ouvrir le sommaire d'accueil et le pager et sous les en-têtes de tableau ; 2px dans le ton de la note au-dessus d'une note ; 3px en vert de padding au-dessus d'un exercice. Les filets de rôle sont toujours horizontaux et en haut. Le seul filet vertical est celui du sommaire de page, 1px neutre, qui passe en encre sur l'entrée active. Les tableaux n'ont que des filets horizontaux.

### Named Rules
**The Rule-Not-Box Rule.** Note, exercice, bloc dépliable, bande de reprise, ligne de sommaire : un filet au-dessus, ou deux filets autour, jamais une boîte. Le cadre fermé est réservé à ce qui contient un outil (éditeur, démo) et à l'encadré court.

## Components

### Inspecteur (composant signature)
Bouton à icône et libellé « Inspecter » dans l'en-tête de chaque page (`aria-pressed`), inversé en encre quand le mode est actif. Le mode dessine quatre zones autour de l'élément survolé ou focalisé : marge, bordure et padding en cadres translucides aux teintes `bx-margin`, `bx-border`, `bx-padding`, contenu en aplat `bx-content`. Une étiquette monospace sombre donne la balise (orange de marge), son id et ses deux premières classes (bleu de contenu) et ses dimensions. Une bande fixe en bas d'écran donne le chemin dans le DOM et les quatre valeurs, chacune avec sa pastille de légende et son nom : la couleur n'est jamais seule. En mode actif, chaque h2 et chaque exercice affiche sa balise ouvrante en monospace orange, le curseur devient une croix, le contour de focus passe à l'orange. Un clic de souris épingle l'élément au lieu de l'activer ; le clavier garde son usage normal. Échap quitte et rend le focus au bouton. L'en-tête du site n'est pas inspecté et reste utilisable. Étiquette et bande gardent leur fond d'encre dans les deux thèmes. Le calque est masqué à l'impression et aux lecteurs d'écran.

### Buttons
- **Shape:** coins 4px, hauteur minimale 2.5rem (2rem en petit, 3rem pour le bouton du hero), graisse 600.
- **Default:** fond blanc, filet 1px, texte encre ; survol en gris d'ardoise clair.
- **Primary:** fond encre, texte papier ; au survol, fond bleu de contenu.
- **Bouton à icône:** même forme, 2.5rem (2.75rem sous 62rem), icône au trait de 1.75.
- **Bouton texte:** souligné, encre atténuée, pour les actions secondaires (effacer la progression).
- **Focus:** contour de 3px en bleu de contenu, décalé de 2px.

### Notes
Texte en 0.95rem sous un filet de 2px dans le ton de la note, titre en gras dans le même ton, sans fond ni cadre. Trois tons : bleu de contenu par défaut, orange de marge pour l'astuce, jaune de bordure pour l'attention et le bonus. Dans la marge droite à partir de 84rem, dans la colonne en dessous.

### Exercise
Zone d'atelier ouverte par un filet de 3px en vert de padding, sans cadre ni fond. Titre en Bricolage 1.35rem ; mention « Réussi » en vert avec coche, visible une fois l'exercice validé, et le filet passe alors au vert d'encre. Critères en liste : cercle vide au repos, coche sur fond vert doux, croix sur fond rouge doux. La solution est un bloc dépliable.

### Playground
Cadre de 1px, coins 4px, fond blanc. Barre d'onglets grise ; onglets en monospace 0.85rem, l'onglet actif sur fond blanc et en gras. Saisie sur fond de code, focus par contour intérieur de 2px. Aperçu dans une iframe toujours blanche, avec sa légende, dans les deux thèmes.

### Cards / Containers
- **Encadré:** fond blanc, filet 1px, coins 4px, padding 1.1rem 1.25rem, sans ombre. Pour de courts blocs parallèles dans le texte (les quatre principes d'accessibilité), jamais pour une liste de destinations.
- **Démo:** même cadre, padding 1.25rem ; ses internes relèvent de la section Démos de la feuille de styles.
- **Bloc dépliable:** une ligne entre deux filets, chevron dessiné en CSS qui pivote à l'ouverture.

### Navigation
- **En-tête:** collant, opaque, filet bas de 1px. Marque en Bricolage 700 avec logo `</>` en monospace sur carré d'encre.
- **Liens:** 0.95rem, survol gris ; page courante soulignée d'un trait d'encre de 2px, graisse 600.
- **Menu Modules:** bouton à chevron ; panneau flottant blanc de 19rem au moins, filet, coins 4px, seule ombre du système ; numéros en Bricolage atténuée ; module courant sur fond gris.
- **Rail:** progression du module (libellé, compte, jauge verte) puis sommaire de page ; entrée active en encre et en gras.
- **Pager:** filet d'encre de 2px, deux liens en Bricolage 1.35rem sous leur indication, le suivant aligné à droite ; survol en bleu de contenu.

### Sommaire d'accueil
Liste ordonnée sous un filet d'encre de 2px ; une ligne par module, séparée par un filet de 1px : numéro en Bricolage 800 atténuée, titre en Bricolage 1.6rem, résumé, progression à droite (verte une fois entamée). Toute la ligne est cliquable ; au survol le titre se souligne en bleu, au focus la ligne entière prend le contour. La liste « En complément » reprend la forme sans numéros.

### Progression
Jauge de 0.5rem, piste grise, remplissage vert, extrémités arrondies, toujours accompagnée de son compte en texte. Bande de reprise de l'accueil entre deux filets : compte, bouton « Reprendre », jauge, lien d'effacement. Masquée tant qu'il n'y a rien à reprendre.

### Étiquette de section
Nature d'une section (Démo, Exercice, Bonus) en texte gras de 0.8rem après le titre, précédée d'un point médian, dans l'encre de son rôle. Du texte, pas une pastille.

## Do's and Don'ts

### Do:
- **Do** donner à chaque couleur du box model son seul travail : bleu pour l'action, vert pour l'exercice et le validé, jaune pour la mise en garde et le bonus, orange pour la marge.
- **Do** séparer par des filets : 1px neutre, 2px d'encre pour ouvrir une liste ou le pager, 2px dans son ton pour une note, 3px vert pour un exercice.
- **Do** garder le texte à 44rem et n'élargir que les ateliers (exercice, éditeur, démo).
- **Do** composer en Bricolage Grotesque ce qui titre ou numérote, et en pile système ce qui se lit.
- **Do** définir chaque couleur d'interface en clair et en sombre et vérifier le contraste AA.
- **Do** garder le focus visible (3px, décalé de 2px) et respecter `prefers-reduced-motion` pour tout mouvement.
- **Do** accompagner toute couleur d'un libellé ou d'une forme : coche, croix, compte, nom de zone.
- **Do** laisser l'en-tête du site utilisable en mode Inspecter, et Échap pour en sortir.

### Don't:
- **Don't** placer de surtitre au-dessus d'un titre : la nature d'une section s'écrit après lui.
- **Don't** mettre de filet coloré à gauche d'une note, d'un encadré ou d'un exercice.
- **Don't** faire de pastille : pas de fond arrondi derrière une étiquette, un compteur ou un numéro.
- **Don't** présenter le parcours en grille de cartes : l'accueil est un sommaire numéroté.
- **Don't** ajouter d'ombre ailleurs que sur le menu Modules.
- **Don't** employer les teintes de série `m1` à `m8` dans l'interface.
- **Don't** utiliser le rouge pour autre chose qu'une erreur.
- **Don't** utiliser le monospace pour une étiquette d'interface.
- **Don't** faire de requête externe : la police et Bootstrap sont servis par le site. Seule exception : un exercice de la page CSS charge une police depuis Google Fonts, parce que c'est son sujet.
