/* Critères — Exercices bonus */
import { all, columns, isRelative, noOverflow, resolveFrom, text, visible } from "../validators/dom.js";
import { C, effectiveBg, isGreenish, px, rgb, rules } from "../validators/css.js";
// Chemins résolus depuis /pages/contact.html
const fromContact = resolveFrom("https://site.test/pages/contact.html");

export default {
  "bonus/formulaire": [
    { label: "Un <form> contient les champs", test: ({ $ }) => !!$("form input, form textarea, form select") },
    { label: "Chaque champ a un <label> associé", test: ({ $$ }) => { const f = $$("form input:not([type=submit]):not([type=hidden]):not([type=button]), form textarea, form select"); return f.length >= 4 && f.every((x) => x.labels && x.labels.length > 0); } },
    { label: "Chaque champ a un attribut name", test: ({ $$ }) => all($$("form input:not([type=submit]), form textarea, form select"), (x) => x.getAttribute("name")) },
    { label: "Le champ e-mail utilise le type adapté", test: ({ $ }) => !!$('input[type="email"]') },
    { label: "Le champ téléphone utilise le type adapté", test: ({ $ }) => !!$('input[type="tel"]') },
    { label: "Le sujet se choisit dans une liste d'au moins 3 options", test: ({ $ }) => !!$("select") && $("select").options.length >= 3 },
    { label: "Le message est un champ multiligne", test: ({ $ }) => !!$("textarea") },
    { label: "Au moins le nom, l'e-mail et le message sont obligatoires", test: ({ $ }) => !!$('form input[type="email"][required]') && !!$("form textarea[required]") && !!$('form input[required]:not([type="email"]):not([type="checkbox"]):not([type="radio"])') },
    { label: "Une case à cocher obligatoire (consentement)", test: ({ $ }) => !!$('input[type="checkbox"][required]') },
    { label: "Un bouton d'envoi", test: ({ $ }) => !!$('form button:not([type=button]):not([type=reset]), form input[type="submit"]') }
  ],
  "bonus/chemins": [
    { label: "La feuille de styles est liée avec le bon chemin", test: ({ $ }) => { const l = $('link[rel="stylesheet"]'); const v = l && l.getAttribute("href"); return isRelative(v) && fromContact(v) === "/css/styles.css"; } },
    { label: "Le logo pointe vers img/logo.png", test: ({ $ }) => { const i = $("img"); const v = i && i.getAttribute("src"); return isRelative(v) && fromContact(v) === "/img/logo.png"; } },
    { label: "Le lien « Accueil » mène à index.html", test: ({ $$ }) => $$("a").some((a) => /accueil/i.test(text(a)) && isRelative(a.getAttribute("href")) && fromContact(a.getAttribute("href")) === "/index.html") },
    { label: "Le lien « À propos » mène à pages/apropos.html", test: ({ $$ }) => $$("a").some((a) => /propos/i.test(text(a)) && isRelative(a.getAttribute("href")) && fromContact(a.getAttribute("href")) === "/pages/apropos.html") },
    { label: "Aucun chemin ne commence par / ni par http", test: ({ $$ }) => all($$("[href], [src]"), (e) => isRelative(e.getAttribute("href") || e.getAttribute("src"))) }
  ],
  "bonus/devtools": [
    { label: "La carte a un fond bleu clair", test: ({ $, css }) => { const c = rgb(css($(".carte"), "background-color")); return c.a > 0 && c.b > 200 && c.r < 235; } },
    { label: "Le titre de la carte est rouge", test: ({ $, css }) => { const c = rgb(css($(".carte h1"), "color")); return c.r > 150 && c.g < 80 && c.b < 80; } },
    { label: "Le bouton est vert avec une écriture blanche", test: ({ $, css }) => isGreenish(css($(".bouton"), "background-color")) && C().luminance(rgb(css($(".bouton"), "color"))) > 0.9 },
    { label: "Les liens du pied de page sont en gras", test: ({ $$, css }) => $$(".lien-pied").length > 0 && all($$(".lien-pied"), (a) => px(css(a, "font-weight")) >= 700) }
  ],
  "bonus/centrer": [
    { label: "La carte est centrée horizontalement dans la scène", test: ({ $ }) => { const s = $(".scene").getBoundingClientRect(), c = $(".carte").getBoundingClientRect(); return Math.abs((c.left - s.left) - (s.right - c.right)) <= 2; } },
    { label: "La carte est centrée verticalement dans la scène", test: ({ $ }) => { const s = $(".scene").getBoundingClientRect(), c = $(".carte").getBoundingClientRect(); return Math.abs((c.top - s.top) - (s.bottom - c.bottom)) <= 2; } },
    { label: "La carte garde sa taille (pas d'étirement)", test: ({ $ }) => { const c = $(".carte").getBoundingClientRect(); return c.width < 400 && c.height < 200; } },
    { label: "Le HTML n'a pas été modifié", test: ({ pg }) => pg.code().html.replace(/\s+/g, "") === pg.initial.html.replace(/\s+/g, "") }
  ],
  "bonus/galerie": [
    { label: "La galerie est une grille CSS", test: ({ $, css }) => css($(".galerie"), "display").includes("grid") },
    { label: "Un espace sépare les photos", test: ({ $, css }) => px(css($(".galerie"), "column-gap")) > 0 },
    { label: "À 900 px : au moins 3 photos sur la première ligne", width: 900, test: ({ $$ }) => $$(".photo").filter((p) => Math.abs(p.getBoundingClientRect().top - $$(".photo")[0].getBoundingClientRect().top) < 3).length >= 3 },
    { label: "À 900 px : la photo .large est deux fois plus large qu'une autre", width: 900, test: ({ $, $$ }) => { const big = $(".photo.large").getBoundingClientRect().width; const s = $$(".photo:not(.large)")[0].getBoundingClientRect().width; return big > s * 1.8; } },
    { label: "À 400 px : 2 photos par ligne au maximum", width: 400, test: ({ $$ }) => columns($$(".photo")) <= 2 },
    { label: "À 400 px : aucune photo plus étroite que 120 px", width: 400, test: ({ $$ }) => all($$(".photo"), (p) => p.getBoundingClientRect().width >= 120) },
    { label: "Pas de défilement horizontal à 400 px", width: 400, test: ({ doc, win }) => noOverflow(doc, win) }
  ],
  "bonus/badge": [
    { label: "Le badge est positionné de façon absolue", test: ({ $, css }) => css($(".badge-promo"), "position") === "absolute" },
    { label: "Le badge est dans le coin supérieur droit de la vignette", test: ({ $ }) => { const v = $(".vignette").getBoundingClientRect(), b = $(".badge-promo").getBoundingClientRect(); return b.top - v.top >= 0 && b.top - v.top < 30 && v.right - b.right >= 0 && v.right - b.right < 30; } },
    { label: "La légende reste sous l'image (le badge n'a pas déplacé le contenu)", test: ({ $ }) => $(".legende").getBoundingClientRect().top >= $(".visuel").getBoundingClientRect().bottom - 1 },
    { label: "La vignette garde sa largeur de 240 px", test: ({ $ }) => Math.abs($(".vignette").getBoundingClientRect().width - 240) <= 4 }
  ],
  "bonus/navbar": [
    { label: "Une <nav class=\"navbar\"> avec une marque (.navbar-brand)", test: ({ $ }) => !!$("nav.navbar .navbar-brand") },
    { label: "Une classe navbar-expand-* est présente", test: ({ $ }) => !!$("nav.navbar[class*='navbar-expand']") },
    { label: "Au moins 3 liens .nav-link dans .navbar-nav, dont un .active", test: ({ $$ }) => $$(".navbar-nav .nav-link").length >= 3 && $$(".navbar-nav .nav-link.active").length === 1 },
    { label: "Le bouton burger cible la zone repliable (data-bs-target = id)", test: ({ $ }) => { const t = $(".navbar-toggler"); if (!t) return false; const sel = t.getAttribute("data-bs-target") || ""; return t.getAttribute("data-bs-toggle") === "collapse" && !!sel && !!$(sel) && $(sel).classList.contains("collapse"); } },
    { label: "Le burger a un aria-label", test: ({ $ }) => !!$(".navbar-toggler") && !!$(".navbar-toggler").getAttribute("aria-label") },
    { label: "Un bouton d'appel à l'action dans la barre", test: ({ $ }) => !!$("nav.navbar .btn") },
    { label: "À 400 px : le burger est visible, le menu replié", width: 400, test: ({ $, css }) => !!$(".navbar-toggler") && css($(".navbar-toggler"), "display") !== "none" && css($(".navbar-collapse"), "display") === "none" },
    { label: "À 1000 px : le burger est masqué, le menu déployé", width: 1000, test: ({ $, css }) => !!$(".navbar-toggler") && css($(".navbar-toggler"), "display") === "none" && css($(".navbar-collapse"), "display") !== "none" }
  ],
  "bonus/grille-maison": [
    { label: "Aucun framework : .row est un conteneur flex", test: ({ $, css }) => css($(".row"), "display").includes("flex") },
    { label: "À 900 px : les 3 colonnes sont côte à côte", width: 900, test: ({ $$ }) => { const c = $$(".col-md-4"); return c.length === 3 && c.every((x) => Math.abs(x.getBoundingClientRect().top - c[0].getBoundingClientRect().top) < 3); } },
    { label: "À 900 px : chaque colonne fait environ un tiers de la ligne", width: 900, test: ({ $, $$ }) => { const w = $(".row").getBoundingClientRect().width; return all($$(".col-md-4"), (c) => { const r = c.getBoundingClientRect().width / w; return r > 0.28 && r < 0.36; }); } },
    { label: "À 400 px : les colonnes sont empilées sur toute la largeur", width: 400, test: ({ $, $$ }) => { const w = $(".row").getBoundingClientRect().width; const c = $$(".col-md-4").map((x) => x.getBoundingClientRect()); return c.length === 3 && c[1].top >= c[0].bottom - 1 && c.every((r) => r.width > w * 0.9); } },
    { label: "Une gouttière sépare les colonnes à 900 px", width: 900, test: ({ $$ }) => { const c = $$(".col-md-4").map((x) => x.getBoundingClientRect()); return c.length === 3 && c[1].left - c[0].right >= 4 || $$(".col-md-4").some((x) => px(x.ownerDocument.defaultView.getComputedStyle(x).paddingLeft) > 0); } },
    { label: "Le point de rupture est écrit avec @media (min-width: 768px)", test: ({ doc }) => rules(doc).some((r) => r.media && /min-width:\s*768px/.test(r.media)) }
  ],
  "bonus/mobile-first": [
    { label: "À 375 px : aucun défilement horizontal", width: 375, test: ({ doc, win }) => noOverflow(doc, win) },
    { label: "À 375 px : l'image rentre dans l'écran", width: 375, test: ({ $, doc }) => $("img, .visuel").getBoundingClientRect().right <= doc.documentElement.clientWidth + 1 },
    { label: "À 375 px : les 3 blocs sont empilés", width: 375, test: ({ $$ }) => { const b = $$(".bloc").map((x) => x.getBoundingClientRect()); return b.length === 3 && b[1].top >= b[0].bottom - 1 && b[2].top >= b[1].bottom - 1; } },
    { label: "À 375 px : les liens du menu sont assez grands pour un doigt (≥ 40 px de haut)", width: 375, test: ({ $$ }) => { const a = $$("nav a"); return a.length >= 3 && a.every((x) => x.getBoundingClientRect().height >= 40); } },
    { label: "À 375 px : tous les liens du menu restent visibles (le menu n'est pas supprimé)", width: 375, test: ({ $$, css }) => { const l = $$("nav a"); return l.length >= 3 && l.every((x) => css(x, "display") !== "none" && css(x, "visibility") !== "hidden" && x.getBoundingClientRect().width > 0); } },
    { label: "À 375 px : texte d'au moins 16 px", width: 375, test: ({ $, css }) => px(css($("p"), "font-size")) >= 16 },
    { label: "À 900 px : les 3 blocs sont côte à côte", width: 900, test: ({ $$ }) => { const b = $$(".bloc"); return b.length === 3 && b.every((x) => Math.abs(x.getBoundingClientRect().top - b[0].getBoundingClientRect().top) < 3); } },
    { label: "Le CSS de base n'est pas dans une media query (mobile-first : min-width)", test: ({ doc }) => rules(doc).some((r) => r.media && /min-width/.test(r.media)) && !rules(doc).some((r) => r.media && /max-width/.test(r.media)) }
  ],
  "bonus/validateur": [
    { label: "Le document a un <title> non vide", test: ({ doc }) => doc.title.trim().length > 0 },
    { label: "La balise <html> a un attribut lang", test: ({ doc }) => !!doc.documentElement.getAttribute("lang") },
    { label: "Toutes les images ont un attribut alt", test: ({ $$ }) => all($$("img"), (i) => i.hasAttribute("alt")) },
    { label: "Les id sont uniques", test: ({ $$ }) => { const ids = $$("[id]").map((e) => e.id); return new Set(ids).size === ids.length; } },
    { label: "Aucune balise obsolète (<center>, <font>)", test: ({ pg }) => !/<\/?(center|font)\b/i.test(pg.code().html) },
    { label: "Pas de bloc (<div>, <h2>…) à l'intérieur d'un <p>", test: ({ pg }) => !/<p\b[^>]*>(?:(?!<\/p>)[\s\S])*<(div|h[1-6]|ul|ol|table)\b/i.test(pg.code().html) }
  ],
  "bonus/synthese": [
    { label: "Les balises header, nav, main et footer sont présentes", test: ({ $ }) => ["header", "nav", "main", "footer"].every((t) => $(t)) },
    { label: "Un seul <h1> et le document a un <title>", test: ({ $$, doc }) => $$("h1").length === 1 && doc.title.trim().length > 0 },
    { label: "À 900 px : logo à gauche et menu à droite dans l'en-tête", width: 900, test: ({ $, doc }) => { const l = $("header .logo").getBoundingClientRect(), n = $("header nav").getBoundingClientRect(); const w = doc.documentElement.clientWidth; return l.left < 60 && n.right > w - 60 && n.left > l.right; } },
    { label: "À 900 px : 3 cartes côte à côte de même largeur", width: 900, test: ({ $$ }) => { const c = $$(".carte").map((x) => x.getBoundingClientRect()); return c.length === 3 && c.every((r) => Math.abs(r.top - c[0].top) < 3) && Math.max(...c.map((r) => r.width)) - Math.min(...c.map((r) => r.width)) < 2; } },
    { label: "À 400 px : les 3 cartes sont empilées", width: 400, test: ({ $$ }) => { const c = $$(".carte").map((x) => x.getBoundingClientRect()); return c.length === 3 && c[1].top >= c[0].bottom - 1 && c[2].top >= c[1].bottom - 1; } },
    { label: "À 400 px : pas de défilement horizontal", width: 400, test: ({ doc, win }) => noOverflow(doc, win) },
    { label: "Le bouton d'appel à l'action est un lien ou un bouton avec un fond coloré", test: ({ $, css }) => { const b = $(".cta"); return !!b && !C().isTransparent(css(b, "background-color")); } },
    { label: "Le texte du bandeau est lisible (contraste ≥ 4,5:1)", test: ({ $, win, css }) => { const el = $(".bandeau h2, .bandeau p"); return !!el && C().contrast(rgb(css(el, "color")), effectiveBg(win, el)) >= 4.5; } },
    { label: "Le HTML n'a pas d'attribut style=\"…\"", test: ({ $ }) => !$("body [style]") }
  ]
};
