/* Critères — Débogage */
import { all, isRelative, noOverflow, resolveFrom, text } from "../validators/dom.js";
import { C, px, rgb } from "../validators/css.js";
export default {
  "debug/404": (() => {
    // Résout un chemin comme le ferait le navigateur depuis /pages/produits/velos.html
    const from = resolveFrom("https://site.test/pages/produits/velos.html");
    return [
      { label: "La feuille de styles est liée par un chemin qui mène à css/site.css", test: ({ $ }) => { const l = $('link[rel="stylesheet"]'); const v = l && l.getAttribute("href"); return isRelative(v) && from(v) === "/css/site.css"; } },
      { label: "L'image est chargée depuis img/velo.jpg", test: ({ $ }) => { const i = $("img"); const v = i && i.getAttribute("src"); return isRelative(v) && from(v) === "/img/velo.jpg"; } },
      { label: "Le lien de retour mène à index.html", test: ({ $$ }) => $$("a").some((a) => /accueil/i.test(text(a)) && isRelative(a.getAttribute("href")) && from(a.getAttribute("href")) === "/index.html") },
      { label: "Aucun chemin ne commence par / ni par http (chemins relatifs uniquement)", test: ({ $$ }) => all($$("[href], [src]"), (e) => isRelative(e.getAttribute("href") || e.getAttribute("src"))) }
    ];
  })(),
  "debug/specificite": [
    { label: "Le bouton « Supprimer » est rouge", test: ({ $, css }) => { const c = rgb(css($(".danger"), "background-color")); return c.a > 0 && c.r > 150 && c.g < 60 && c.b < 60; } },
    { label: "Le texte de l'alerte est rouge", test: ({ $, css }) => { const c = rgb(css($(".alerte"), "color")); return c.r > 150 && c.g < 60 && c.b < 60; } },
    { label: "Le texte de l'alerte est toujours en gras", test: ({ $, css }) => px(css($(".alerte"), "font-weight")) >= 700 },
    { label: "Le bouton garde son espacement intérieur et son écriture blanche", test: ({ $, css }) => px(css($(".danger"), "padding-left")) > 0 && C().luminance(rgb(css($(".danger"), "color"))) > 0.9 },
    { label: "Les classes .danger et .alerte sont toujours dans le HTML", test: ({ $ }) => !!$("button.danger") && !!$("p.alerte") },
    { label: "Aucun !important dans le CSS", test: ({ pg }) => !/![ ]*important/i.test(pg.code().css || "") }
  ],
  "debug/debordement": [
    { label: "À 360 px : aucun défilement horizontal", width: 360, test: ({ doc, win }) => noOverflow(doc, win) },
    { label: "À 360 px : l'image tient dans la largeur de l'écran", width: 360, test: ({ $, doc }) => { const i = $("img"); return !!i && i.getBoundingClientRect().right <= doc.documentElement.clientWidth + 1; } },
    { label: "À 360 px : le bloc des tarifs tient dans la largeur de l'écran", width: 360, test: ({ $, doc }) => { const t = $(".tarifs"); return !!t && t.getBoundingClientRect().right <= doc.documentElement.clientWidth + 1; } },
    { label: "À 360 px : la référence du devis tient dans la largeur de l'écran", width: 360, test: ({ $, doc }) => { const c = $("code"); return !!c && c.getBoundingClientRect().right <= doc.documentElement.clientWidth + 1; } },
    { label: "Le contenu est intact : image avec alt, tarifs et référence", test: ({ $ }) => !!$("img[alt]") && !!$(".tarifs h2") && !!$("code") && text($("code")).length > 30 },
    { label: "Le débordement n'est pas simplement masqué (pas d'overflow-x: hidden)", test: ({ doc, win }) => ["overflow-x", "overflow"].every((p) => win.getComputedStyle(doc.documentElement).getPropertyValue(p) !== "hidden" && win.getComputedStyle(doc.body).getPropertyValue(p) !== "hidden") }
  ]
};
