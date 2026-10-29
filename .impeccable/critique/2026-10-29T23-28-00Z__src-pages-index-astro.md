---
target: accueil
total_score: 28
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 1
target_identity: "file:C:\\Users\\Wanapad\\workspace\\cours-html\\src\\pages\\index.astro"
target_fingerprint: "sha256:4e5d5e325a58bf61d212bbb8bda774df795cd481d6d6f162bb2851dbc49c8198"
target_path: "C:\\Users\\Wanapad\\workspace\\cours-html\\src\\pages\\index.astro"
timestamp: 2026-10-29T23-28-00Z
slug: src-pages-index-astro
---
Method: dual-agent (A: a756a003 · B: a0717b31). A a vu l'accueil à ~800 px (sombre) et 375 px (clair) plus css-bases en mobile ; pas de capture desktop large, ni menu Modules ouvert. B : scan du rendu (thème sombre), console, débordement et cibles tactiles à 375 px.

# Critique : accueil (src/pages/index.astro)

Score : 28/40 (Bon, 70 %). Heuristiques : 1=3, 2=3, 3=3, 4=3, 5=3, 6=3, 7=2, 8=3, 9=3, 10=3 (5 relevé de 2 à 3 : le reset demande une confirmation).

## Verdict de spécificité
Partiellement authentique (~60 %). Spécifique : serif de livre sur sans système, papier crème, huit couleurs de module avec double codage (numéro + libellé). Interchangeable : le hero (titre, phrase, deux boutons), la grille de cartes et les étapes ressemblent à un modèle de site de docs. Aucun geste « cahier de TD » au-delà de la palette.

## Détecteur
1 résultat réel (side-tab sur div.callout.callout--tip : filet gauche 4 px, rayon 6 px) ; 0 sur les sources .astro (non analysables). Pas de faux positif de thème. Console propre, aucun débordement à 375 px, pile des landmarks et des titres correcte (h1, h2, h3 sans saut), lien d'évitement premier arrêt de tabulation, focus 3 px.

## Priorités
- [P1] Bande de reprise contradictoire : « 0 exercice réussi sur 28 » à côté de « Reprendre : Mise en page ».
- [P2] Hero sans signature ni action unique (deux boutons de poids égal pour deux publics).
- [P2] Bloc « Comment utiliser ce site » avant les modules : ~1,5 écran avant la première carte (page de ~4200 px en mobile).
- [P2] Cibles tactiles mobiles : liens de la liste 23 px, boutons Reprendre/Effacer ~32 px (sous 44 px).
- [P3] Grille de 10 cartes à poids égal, tags non alignés, pastilles à deux sens.
- [P3] « Effacer ma progression » clôt la page (confirmation présente : window.confirm).

## Personas
Jordan : compteur à 0 + « Reprendre » = état incohérent ; deux CTA. Alex (enseignant) : aucun accès direct à un TD depuis l'accueil hors Modules. Casey : liens de 23 px, page longue.

## Observations mineures
Double filet sous l'intro sur css-bases en mobile ; lead tronquée par « … » à vérifier ; eyebrows néon en sombre plus bruyants que la règle « une seule voix ».
