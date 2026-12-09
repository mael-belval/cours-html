/* Critères — M4 — CSS : sélecteurs et apparence */
import { all, text } from "../validators/dom.js";
import { C, DEFAULT_LINK, effectiveBg, hoverStyles, isBluish, isGreenish, probe, px, rgb, rules } from "../validators/css.js";

export default {
  "css/autonome-carte": (() => {
    // La « carte » est le plus petit élément qui regroupe une image, un titre, un paragraphe et un bouton ou un lien
    const card = ($$) => $$("body *").filter((e) => e.querySelector("img") && e.querySelector("h1, h2, h3, h4") && e.querySelector("p") && e.querySelector("button, a")).pop();
    const btn = ($$) => { const c = card($$); return c && c.querySelector("button, a"); };
    return [
      { label: "Une carte regroupe une photo, un titre, un paragraphe et un bouton", test: ({ $$ }) => !!card($$) },
      { label: "La carte a une largeur modeste (entre 200 et 400 px)", test: ({ $$ }) => { const c = card($$); const w = c && c.getBoundingClientRect().width; return w >= 200 && w <= 400; } },
      { label: "La carte est centrée dans la page", test: ({ $$, win }) => { const c = card($$); if (!c) return false; const r = c.getBoundingClientRect(); return Math.abs(r.left - (win.innerWidth - r.right)) < 6; } },
      { label: "Coins arrondis et ombre sur la carte", test: ({ $$, css }) => { const c = card($$); return !!c && px(css(c, "border-top-left-radius")) > 0 && css(c, "box-shadow") !== "none"; } },
      { label: "La photo est ronde", test: ({ $$, css }) => { const i = card($$) && card($$).querySelector("img"); if (!i) return false; const r = i.getBoundingClientRect(); const rad = css(i, "border-top-left-radius"); /* carrée ET rayon d'au moins la moitié du côté */ return r.width > 0 && Math.abs(r.width - r.height) <= 1 && (rad.includes("%") ? px(rad) >= 50 : px(rad) >= r.width / 2 - 1); } },
      { label: "La photo est de taille modeste (entre 60 et 180 px)", test: ({ $$ }) => { const i = card($$) && card($$).querySelector("img"); const w = i && i.getBoundingClientRect().width; return w >= 60 && w <= 180; } },
      { label: "Le texte de la carte est centré", test: ({ $$, css }) => { const c = card($$); const p = c && c.querySelector("p"); return !!p && css(p, "text-align") === "center"; } },
      { label: "Le bouton a un fond coloré et des coins arrondis", test: ({ $$, css }) => { const b = btn($$); return !!b && !C().isTransparent(css(b, "background-color")) && px(css(b, "border-top-left-radius")) > 0; } },
      { label: "Le texte du bouton respecte le contraste AA (4,5:1 minimum)", test: ({ $$, css, win }) => { const b = btn($$); return !!b && C().contrast(rgb(css(b, "color")), effectiveBg(win, b)) >= 4.5; } },
      { label: "Une règle :hover change le fond du bouton", test: ({ $$, doc }) => { const b = btn($$); return !!b && hoverStyles(doc, b).some((s) => s.backgroundColor || s.background); } },
      { label: "Aucun style écrit dans le HTML (attribut style)", test: ({ $ }) => !$("body [style]") }
    ];
  })(),
  "css/td3-exo1": [
    { label: "#titre est centré", test: ({ $, css }) => css($("#titre"), "text-align") === "center" },
    { label: "#titre est en gras", test: ({ $, css }) => px(css($("#titre"), "font-weight")) >= 700 },
    { label: "#titre est écrit en bleu", test: ({ $, css }) => isBluish(css($("#titre"), "color")) },
    { label: "Le header (.entete) a une couleur de fond", test: ({ $, css }) => !C().isTransparent(css($(".entete"), "background-color")) },
    { label: "Le style du titre passe par l'ID (#titre)", test: ({ doc }) => rules(doc).some((r) => /#titre\b/.test(r.sel)) },
    { label: "Le HTML n'a pas d'attribut style=\"…\"", test: ({ $ }) => !$("body [style]") }
  ],
  "css/td3-exo2": [
    { label: "Plus de marge blanche autour du header", test: ({ $ }) => { const r = $(".entete").getBoundingClientRect(); return Math.round(r.left) === 0 && Math.round(r.top) === 0; } },
    { label: "Le header a des marges internes (padding)", test: ({ $, css }) => px(css($(".entete"), "padding-top")) > 0 && px(css($(".entete"), "padding-left")) > 0 },
    { label: "Les éléments du menu sont alignés sur une ligne", test: ({ $$ }) => { const li = $$(".entete nav li"); return li.length >= 3 && li.every((l) => Math.abs(l.getBoundingClientRect().top - li[0].getBoundingClientRect().top) < 4); } },
    { label: "Chaque élément du menu a une marge à gauche et à droite", test: ({ $, $$, css }) => { const els = $$(".entete nav li"); return els.length > 0 && els.every((l) => { const a = l.querySelector("a"); return (px(css(l, "margin-left")) > 0 && px(css(l, "margin-right")) > 0) || (a && px(css(a, "margin-left")) > 0 && px(css(a, "margin-right")) > 0); }) || px(css($(".entete nav ul"), "column-gap")) > 0; } },
    { label: "Plus de puces devant les éléments du menu", test: ({ $$, css }) => all($$(".entete nav li"), (l) => css(l, "list-style-type") === "none" || css(l, "display") !== "list-item") },
    { label: "Les liens ne sont plus soulignés", test: ({ $$, css }) => all($$(".entete nav a"), (a) => !css(a, "text-decoration-line").includes("underline")) },
    { label: "Les liens n'ont plus la couleur par défaut (bleu/violet)", test: ({ $$, css }) => all($$(".entete nav a"), (a) => !DEFAULT_LINK.includes(css(a, "color"))) }
  ],
  "css/td3-exo3": [
    { label: "Le bouton est réactivé (plus de disabled)", test: ({ $ }) => !!$("button") && !$("button").disabled },
    { label: "Bords arrondis", test: ({ $, css }) => px(css($("button"), "border-top-left-radius")) > 0 },
    { label: "Fond vert clair", test: ({ $, css }) => isGreenish(css($("button"), "background-color")) && C().luminance(rgb(css($("button"), "background-color"))) > 0.35 },
    { label: "Bouton agrandi (au moins 40 px de haut)", test: ({ $ }) => $("button").getBoundingClientRect().height >= 40 },
    { label: "Au survol : fond gris foncé", test: ({ $, doc }) => hoverStyles(doc, $("button")).some((s) => s.backgroundColor && C().luminance(rgb(probe(doc, s.backgroundColor))) < 0.45) },
    { label: "Au survol : écriture blanche", test: ({ $, doc }) => hoverStyles(doc, $("button")).some((s) => s.color && C().luminance(rgb(probe(doc, s.color))) > 0.9) }
  ],
  "css/td3-exo4": [
    { label: "Les articles sont écartés du bord de la page (≥ 24 px)", test: ({ $$ }) => { const a = $$("article"); return a.length > 0 && a.every((el) => el.getBoundingClientRect().left >= 24); } },
    { label: "Une bordure autour de chaque article", test: ({ $$, css }) => all($$("article"), (a) => px(css(a, "border-top-width")) > 0 && css(a, "border-top-style") !== "none") },
    { label: "Les titres d'articles utilisent la police Roboto", test: ({ $$, css }) => all($$("article h3"), (h) => /roboto/i.test(css(h, "font-family").split(",")[0])) },
    { label: "L'auteur est en italique", test: ({ $$, css }) => all($$(".auteur"), (el) => css(el, "font-style") === "italic") },
    { label: "L'auteur est écrit plus petit que le texte", test: ({ $, $$, css }) => { const p = $("article p:not(.auteur)"); return !!p && all($$(".auteur"), (el) => px(css(el, "font-size")) < px(css(p, "font-size"))); } }
  ],
  "css/selecteurs": [
    { label: "Tous les <h2> sont verts (sélecteur de balise)", test: ({ $$, css }) => all($$("h2"), (h) => isGreenish(css(h, "color"))) },
    { label: "Les éléments .important sont en gras", test: ({ $$, css }) => all($$(".important"), (e) => px(css(e, "font-weight")) >= 700) },
    { label: "Seuls les liens DANS #menu sont rouges", test: ({ $$, css }) => { const inMenu = $$("#menu a"); const out = $$("a").filter((a) => !a.closest("#menu")); const red = (a) => { const c = rgb(css(a, "color")); return c.r > 150 && c.g < 100 && c.b < 100; }; return inMenu.length > 0 && inMenu.every(red) && out.every((a) => !red(a)); } },
    { label: "Le paragraphe juste après un <h2> est en italique (sélecteur +)", test: ({ $$, css }) => { const after = $$("h2 + p"); const others = $$("p").filter((p) => !after.includes(p)); return after.length > 0 && after.every((p) => css(p, "font-style") === "italic") && others.every((p) => css(p, "font-style") !== "italic"); } },
    { label: "Les images avec un attribut title ont une bordure (sélecteur [attr])", test: ({ $$, css }) => { const w = $$("img[title]"); const wo = $$("img:not([title])"); return w.every((i) => px(css(i, "border-top-width")) > 0) && wo.every((i) => px(css(i, "border-top-width")) === 0); } },
    { label: "Le HTML n'a pas été modifié", test: ({ pg }) => pg.code().html.replace(/\s+/g, "") === pg.initial.html.replace(/\s+/g, "") }
  ]
};
