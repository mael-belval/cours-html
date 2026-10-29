---
name: R1.02 Internet et Web
description: Site compagnon de cours BUT1, sobre et studieux, façon cahier de TD.
colors:
  paper: "#fbfaf7"
  surface: "#ffffff"
  surface-2: "#f2f0ea"
  ink: "#1d1d1f"
  ink-muted: "#5b5b63"
  rule: "#dedad0"
  code-bg: "#f4f2ec"
  accent: "#0b57d0"
  accent-soft: "#e3ecfb"
  ok: "#17703a"
  ok-soft: "#e1f3e7"
  ko: "#b3261e"
  ko-soft: "#fbe5e3"
  warn: "#8a5a00"
  warn-soft: "#fdf1d6"
  mod-internet: "#077291"
  mod-html: "#a94e00"
  mod-css: "#ab3d8d"
  mod-layout: "#7e4fbf"
  mod-bootstrap: "#816501"
  mod-responsive: "#077567"
  mod-a11y: "#bd3743"
  mod-seo: "#4b7403"
  paper-dark: "#141417"
  surface-dark: "#1c1c21"
  surface-2-dark: "#26262c"
  ink-dark: "#ececf0"
  ink-muted-dark: "#a6a6b0"
  rule-dark: "#36363e"
  accent-dark: "#8ab4f8"
  accent-soft-dark: "#1f2a3d"
typography:
  display:
    fontFamily: "'Iowan Old Style', 'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif"
    fontSize: "clamp(2rem, 4vw + 1rem, 2.9rem)"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "'Iowan Old Style', 'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif"
    fontSize: "1.7rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  title:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.2rem"
    fontWeight: 700
    lineHeight: 1.25
  body:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "0.8rem"
    fontWeight: 700
    letterSpacing: "0.06em"
  code:
    fontFamily: "ui-monospace, 'Cascadia Code', 'SF Mono', Consolas, monospace"
    fontSize: "0.9em"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  xs: "4px"
  sm: "6px"
  md: "10px"
  pill: "99px"
spacing:
  xs: "0.25rem"
  sm: "0.5rem"
  md: "1rem"
  lg: "2rem"
components:
  button:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0.45rem 1rem"
    height: "2.5rem"
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.surface}"
    rounded: "{rounded.sm}"
    padding: "0.45rem 1rem"
    height: "2.5rem"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "1.25rem"
  callout:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0.9rem 1.1rem"
  tag:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.pill}"
    padding: "0.1rem 0.5rem"
  menu-modules:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0.35rem"
  resume-band:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "1rem 1.25rem"
---

# Design System: R1.02 Internet et Web

## Overview

**Creative North Star: "Le Cahier de TD"**

Une page claire sur papier chaud, où le cours se lit comme un cahier annoté : encarts à filet coloré, étiquettes de section, exercices bordés de vert. Le site est un outil de lecture et de manipulation pour des étudiants de BUT1 ; le contenu et les éditeurs passent avant l'ornement. L'ambiance est sobre et studieuse : un seul bleu d'accent, très peu d'effets, aucune décoration gratuite.

Chaque module a sa couleur d'intercalaire (bleu, orange, violet, teal…), utilisée en filet ou en étiquette, jamais en aplat de page. Le thème sombre est une déclinaison complète de la même logique, pas une inversion automatique.

**Key Characteristics:**
- Fond crème (#fbfaf7) et surfaces blanches séparées par des filets 1px.
- Titres h1/h2 en serif de livre, texte et interface en sans-serif système, code en monospace ; aucune police web.
- Colonne de lecture étroite (46rem) avec sommaire latéral collant au-delà de 62rem.
- Ombre ambiante légère réservée aux cartes, démos et éditeurs.
- Accessibilité intégrée : focus visible 3px, lien d'évitement, `prefers-reduced-motion`.

## Colors

Palette crème et encre avec un bleu d'accent unique, complétée par des couleurs sémantiques et huit couleurs de module.

### Primary
- **Bleu Cahier** (#0b57d0, clair / #8ab4f8, sombre) : liens, bouton principal, état actif de la navigation, focus. Seul accent global.

### Secondary
- **Vert Validé** (#17703a) : exercices, critères réussis, progression.
- **Rouge Erreur** (#b3261e) : critères échoués, réponses fausses.
- **Ambre Avertissement** (#8a5a00) : encarts « Pour aller plus loin » et bonus.

### Neutral
- **Papier Crème** (#fbfaf7) : fond de page.
- **Blanc Feuille** (#ffffff) : cartes, exercices, éditeurs.
- **Sable Léger** (#f2f0ea) : fonds secondaires, en-têtes de tableau, barre d'onglets.
- **Encre** (#1d1d1f) / **Encre Atténuée** (#5b5b63) : texte et métadonnées.
- **Filet Sable** (#dedad0) : toutes les bordures.
- **Code Crème** (#f4f2ec) : fond du code.

### Modules
Huit couleurs d'intercalaire, une par module, de teintes OKLCH espacées d'au moins 35° : Internet **Cyan** (#077291), HTML **Orange brûlé** (#a94e00), CSS **Magenta** (#ab3d8d), Mise en page **Violet** (#7e4fbf), Bootstrap **Or** (#816501), Responsive **Teal** (#077567), Accessibilité **Rouge brique** (#bd3743), SEO **Lime** (#4b7403). Toutes tiennent 4,6:1 au moins sur les fonds du site. Le bleu reste réservé à l'action, aucun module n'a la teinte des liens. Les cartes transversales (Exercices bonus, Bonnes pratiques) prennent l'encre atténuée : l'ambre signifie « avertissement » et n'identifie plus aucun module.

En thème sombre, chaque module passe à une variante claire de même teinte : #29c9fa, #fe9b61, #f292d3, #c4a4fe, #dab33a, #0fd4bb, #ff9595, #99c965 (8,6:1 au moins sur les surfaces sombres).

### Thème sombre
Déclinaison complète, pas une inversion. **Papier de nuit** (#141417) pour le fond, **Surface de nuit** (#1c1c21) pour cartes et éditeurs, **Sable de nuit** (#26262c) pour les fonds secondaires, **Encre claire** (#ececf0) et **Encre claire atténuée** (#a6a6b0) pour le texte, **Filet de nuit** (#36363e) pour les bordures. L'accent devient un **Bleu Cahier clair** (#8ab4f8) sur fond doux (#1f2a3d) ; les couleurs sémantiques et de module sont éclaircies pour rester au-dessus de 4,5:1 (contrastes mesurés entre 6,8:1 et 15,6:1).

### Named Rules
**The One Voice Rule.** Le bleu Cahier est le seul accent global. Les couleurs de module n'apparaissent qu'en filet, étiquette ou titre de section, jamais en grand aplat.

**The Paired Soft Rule.** Chaque couleur sémantique a un fond doux associé (`-soft`). Le texte coloré se pose sur son fond doux, jamais sur un fond arbitraire, pour tenir le contraste AA.

## Typography

**Display Font:** serif de livre déjà installé sur chaque système (Iowan Old Style, Palatino Linotype, Palatino, Book Antiqua, Georgia).
**Body Font:** pile système (`system-ui`, Segoe UI, Roboto, Helvetica Neue, Arial).
**Label/Mono Font:** `ui-monospace` (Cascadia Code, SF Mono, Consolas).

**Character:** un manuel bien tenu : titres en serif de livre, interface et texte courant neutres. Aucune police web chargée : le site reste léger et fonctionne hors ligne ; le serif change d'un système à l'autre, la hiérarchie ne dépend pas de ses formes.

### Hierarchy
- **Display** (serif, 700, clamp(2rem, 4vw + 1rem, 2.9rem), 1.25) : titre de page, interlettrage -0.015em.
- **Headline** (serif, 700, 1.7rem, 1.25) : titres de section h2.
- **Title** (700, 1.2rem, 1.25) : sous-sections h3, titres de cartes (1.1rem).
- **Body** (400, 1.0625rem, 1.65 en clair et 1.72 en sombre) : texte courant, colonne de 46rem soit environ 65-75 caractères, retours à la ligne `pretty`.
- **Label** (700, 0.8rem, +0.06em, majuscules) : étiquettes de section (`eyebrow`, `section-kind`).
- **Code** (400, 0.9em, 1.5) : code en ligne, blocs, éditeurs, boutons d'onglet.
- **Interface** (0.95rem, 0.9rem, 0.85rem) : navigation, boutons, cartes, sommaire, légendes de démo, du plus important au plus discret.
- **Petit** (0.75rem à 0.8rem) : tags, pastilles, compteurs. En dessous (0.65-0.7rem), seulement du décor masqué aux lecteurs d'écran (règle de démo, étiquette « Aperçu »).

### Named Rules
**The Serif Heads Rule.** Le serif est réservé aux titres h1 et h2. Les h3, titres de cartes, étiquettes et boutons restent en sans-serif : c'est l'interface, pas le texte.

**The Tabular Figures Rule.** Les nombres qui changent (compteurs, jauges, ratios, numéros de module) s'affichent en chiffres tabulaires.

**The Honest Mono Rule.** Le monospace désigne uniquement ce qui se tape : code, noms de fichiers, valeurs, onglets d'éditeur.

## Layout

Colonne de lecture centrée (`--content` 46rem) dans un conteneur de 72rem. Au-delà de 62rem, les pages de cours ajoutent un sommaire de 14rem, collant à 5rem du haut. En dessous, le sommaire devient une carte statique. Les grilles de cartes utilisent `repeat(auto-fill, minmax(16rem, 1fr))`. Le rythme vertical repose sur des marges de 1 à 2rem ; les titres h2 de module ajoutent un filet supérieur et 2rem de padding. La navigation passe en menu repliable sous 60rem. Les éditeurs passent de deux colonnes à une colonne sous 52rem.

## Elevation & Depth

Le système est plat, avec une seule ombre ambiante. La profondeur vient d'abord des filets 1px et des changements de teinte (papier, blanc, sable).

### Shadow Vocabulary
- **Ambient** (`box-shadow: 0 1px 2px rgb(0 0 0 / .06), 0 4px 16px rgb(0 0 0 / .05)`) : cartes, démos, éditeurs, onglet actif. Jamais sur les boutons ni les encarts.
- **Header blur** (`backdrop-filter: blur(8px)`, fond à 88 %) : seul usage du flou, pour l'en-tête collant.

### Named Rules
**The Flat-By-Default Rule.** Une surface est plate au repos. L'ombre ne signale que les conteneurs interactifs de premier plan (démo, éditeur) ; un exercice contenant un éditeur supprime l'ombre de celui-ci.

## Shapes

Coins doux et mesurés : 4px (code en ligne, `kbd`, nœuds de démo), 6px (boutons, champs, encarts, onglets), 10px (cartes, éditeurs, démos, exercices), pilule 99px (tags, étiquettes de section, jauges). Les bordures sont toujours des filets de 1px ; l'accent directionnel se fait par un filet de 4px (gauche pour encarts et exercices, haut pour cartes de module). Les zones de manipulation (scène de démo, grille, flex) utilisent des bordures pointillées 2px.

## Components

### Buttons
- **Shape:** coins 6px, hauteur minimale 2.5rem (2rem en version petite).
- **Default:** fond blanc, filet sable, texte encre, graisse 600.
- **Primary:** fond bleu Cahier, texte blanc ; survol : mélange à 15 % de noir.
- **Hover / Focus:** survol par teinte sable ; focus par contour de 3px en bleu, décalé de 2px.

### Cards / Containers
- **Corner Style:** 10px.
- **Background:** blanc, filet sable, ombre ambiante.
- **Module card:** filet supérieur de 4px à la couleur du module ; le titre porte un lien étendu à toute la carte, avec contour de focus sur la carte.
- **Internal Padding:** 1.25rem.

### Callouts
Fond blanc, filet 1px et filet gauche de 4px : bleu (info), vert (astuce), ambre (attention ; variante « plus » avec fond ambre doux). Seuls cas où l'ambre est employé : il signifie toujours attention ou approfondissement.

### Exercise
Conteneur bordé avec filet gauche vert de 4px. En-tête avec badge « Réussi » masqué par défaut. Liste de critères avec pastille ○, ✓ (fond vert doux) ou ✗ (fond rouge doux).

### Playground
Éditeur à onglets monospace, textarea sur fond Code Crème, aperçu dans une iframe blanche avec légende. Onglet actif : fond blanc, gras, ombre.

### Navigation
Barre collante translucide. Liens à 0.95rem, coins 6px ; page courante : fond bleu doux, texte bleu, graisse 600. Le logo mène à l'accueil et porte `aria-current` sur celui-ci. Sous 60rem, menu déroulant plein largeur. Bouton de thème et bouton de menu en `icon-btn` de 2.5rem, portés à 2.75rem (44px) sous 60rem pour le tactile.

### Menu Modules
Premier élément de la navigation : un bouton à chevron qui déplie les 8 modules. Sur grand écran, panneau flottant (blanc, filet 1px, coins 10px, ombre ambiante, 19rem minimum) ; sur mobile, liste dépliée dans le menu. Chaque entrée porte un numéro dans un cercle à filet 1.5px à la couleur du module : l'identification ne repose jamais sur la seule teinte. Le module courant est marqué par `aria-current` ; le bouton prend l'état « courant » (fond bleu doux). Échap referme la liste et rend le focus au bouton.

### Bande de reprise
Bloc plat sous le hero de l'accueil (blanc, filet 1px, coins 10px, sans ombre) : nombre d'exercices réussis, jauge (`div` `role="progressbar"`) et bouton « Reprendre : … » vers la dernière page d'exercices visitée. Masquée tant qu'il n'y a ni exercice réussi ni page visitée. En fin de page de module, un bilan « Exercices réussis sur cette page : n/total » précède le pager.

### Étapes
Liste ordonnée à pastilles rondes bleu doux (`steps`), pour décrire le parcours d'un module sur l'accueil. Éléments d'aide non cliquables : jamais en carte, ni ombre, ni fond de carte.

### Sommaire de page
Colonne collante de 14rem au-delà de 62rem ; en dessous, bloc replié « Sur cette page » (`details`), refermé après un clic sur un lien.

### Tags et étiquettes
Pilules sable à 0.75rem ; `section-kind` en capitales : démo (bleu doux), exercice (vert doux), pour aller plus loin (ambre doux).

## Do's and Don'ts

### Do:
- **Do** garder une seule couleur d'accent globale (bleu Cahier) et réserver la couleur de module aux filets, étiquettes et titres.
- **Do** séparer par des filets 1px de la couleur `rule` plutôt que par des ombres.
- **Do** définir chaque couleur en clair et en sombre via les variables CSS, et vérifier le contraste AA.
- **Do** laisser le focus visible : contour 3px en accent, décalé de 2px.
- **Do** respecter `prefers-reduced-motion` pour tout mouvement.
- **Do** utiliser le monospace uniquement pour le code et les valeurs saisissables.

### Don't:
- **Don't** utiliser de dégradés, de texte en dégradé ni d'effets de lueur.
- **Don't** mettre d'ombre sur les boutons, encarts ou tags.
- **Don't** colorer de grandes surfaces à la couleur d'un module.
- **Don't** présenter un contenu non cliquable (aide, légende) sous forme de carte : réserver `card` aux destinations.
- **Don't** transmettre une information par la seule couleur : un ✓/✗ ou un libellé l'accompagne toujours.
- **Don't** charger de police web ni de dépendance externe : le site reste statique et autonome. Bootstrap est servi par le site (`public/vendor/`). Seule exception : l'exercice TD3 n°4 charge Roboto depuis Google Fonts, parce que c'est le sujet de l'exercice ; hors ligne, l'aperçu retombe sur une police par défaut.
