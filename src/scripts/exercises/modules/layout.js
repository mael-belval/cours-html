/* Critères — M5 — Mise en page */
import { noOverflow } from "../validators/dom.js";
import { px } from "../validators/css.js";
export default {
  "layout/box": [
    { label: ".boite a 20 px de padding", test: ({ $, css }) => ["top", "right", "bottom", "left"].every((s) => Math.abs(px(css($(".boite"), "padding-" + s)) - 20) < 0.5) },
    { label: ".boite a une bordure de 5 px", test: ({ $, css }) => Math.abs(px(css($(".boite"), "border-left-width")) - 5) < 0.5 && css($(".boite"), "border-left-style") !== "none" },
    { label: "La largeur TOTALE (bordure comprise) fait exactement 300 px", test: ({ $ }) => Math.abs($(".boite").getBoundingClientRect().width - 300) < 1 },
    { label: ".boite est centrée horizontalement (margin auto)", test: ({ $, doc }) => { const r = $(".boite").getBoundingClientRect(); const w = doc.documentElement.clientWidth; return Math.abs(r.left - (w - r.right)) <= 2; } }
  ],
  "layout/flex-header": [
    { label: "Le header est un conteneur flex", test: ({ $, css }) => css($("header"), "display").includes("flex") },
    { label: "Logo à gauche, menu à droite (space-between)", test: ({ $, doc }) => { const l = $(".logo").getBoundingClientRect(); const m = $("header nav").getBoundingClientRect(); const w = doc.documentElement.clientWidth; return l.left < 60 && m.right > w - 60 && m.left > l.right; } },
    { label: "Logo et menu sont centrés verticalement", test: ({ $ }) => { const l = $(".logo").getBoundingClientRect(); const m = $("header nav").getBoundingClientRect(); return Math.abs((l.top + l.bottom) / 2 - (m.top + m.bottom) / 2) < 3; } },
    { label: "Les liens du menu sont alignés en ligne", test: ({ $$ }) => { const a = $$("header nav a"); return a.length >= 3 && a.every((x) => Math.abs(x.getBoundingClientRect().top - a[0].getBoundingClientRect().top) < 3); } },
    { label: "Les 3 cartes sont côte à côte", test: ({ $$ }) => { const c = $$(".carte"); return c.length === 3 && c.every((x) => Math.abs(x.getBoundingClientRect().top - c[0].getBoundingClientRect().top) < 3); } },
    { label: "Les 3 cartes ont la même largeur", test: ({ $$ }) => { const c = $$(".carte").map((x) => x.getBoundingClientRect().width); return c.length === 3 && Math.max(...c) - Math.min(...c) < 2; } },
    { label: "Les 3 cartes ont la même hauteur", test: ({ $$ }) => { const c = $$(".carte").map((x) => x.getBoundingClientRect().height); return c.length === 3 && Math.max(...c) - Math.min(...c) < 2; } }
  ],
  "layout/grid-areas": [
    { label: ".page est une grille", test: ({ $, css }) => css($(".page"), "display").includes("grid") },
    { label: "Le header occupe toute la largeur, en haut", test: ({ $ }) => { const p = $(".page").getBoundingClientRect(); const h = $("header").getBoundingClientRect(); return Math.abs(h.width - p.width) < 2 && Math.abs(h.top - p.top) < 2; } },
    { label: "La sidebar (aside) est à gauche du main", test: ({ $ }) => { const a = $("aside").getBoundingClientRect(); const m = $("main").getBoundingClientRect(); return a.right <= m.left + 1 && Math.abs(a.top - m.top) < 2; } },
    { label: "La sidebar est plus étroite que le main", test: ({ $ }) => $("aside").getBoundingClientRect().width < $("main").getBoundingClientRect().width },
    { label: "Le footer occupe toute la largeur, en bas", test: ({ $ }) => { const p = $(".page").getBoundingClientRect(); const f = $("footer").getBoundingClientRect(); const m = $("main").getBoundingClientRect(); return Math.abs(f.width - p.width) < 2 && f.top >= m.bottom - 1; } },
    { label: "Un espace (gap) sépare les zones", test: ({ $, css }) => px(css($(".page"), "row-gap")) > 0 && px(css($(".page"), "column-gap")) > 0 }
  ],

  "layout/autonome-blog": (() => {
    const box = (el) => el.getBoundingClientRect();
    return [
      { label: "Un header, un main avec un article et un aside, puis un footer", test: ({ $ }) => !!$("header") && !!$("main article") && !!$("main aside") && !!$("footer") },
      { label: "L'article contient un titre et au moins deux paragraphes", test: ({ $, $$ }) => !!$("article h1, article h2") && $$("article p").length >= 2 },
      { label: "La colonne latérale contient une liste d'au moins 3 liens", test: ({ $$ }) => $$("aside li a").length >= 3 },
      { label: "L'article et la colonne latérale sont côte à côte, l'article à gauche", test: ({ $ }) => { const a = box($("article")), s = box($("aside")); return Math.abs(a.top - s.top) < 6 && a.right <= s.left + 1; } },
      { label: "L'article est au moins deux fois plus large que la colonne latérale", test: ({ $ }) => box($("article")).width >= 2 * box($("aside")).width - 2 },
      { label: "Un espace d'au moins 10 px sépare les deux colonnes", test: ({ $ }) => box($("aside")).left - box($("article")).right >= 10 },
      { label: "L'en-tête et le pied de page occupent toute la largeur du contenu", test: ({ $, doc }) => { const w = doc.body.getBoundingClientRect().width; return box($("header")).width >= w * 0.95 && box($("footer")).width >= w * 0.95; } },
      { label: "L'en-tête est au-dessus des colonnes, le pied de page en dessous", test: ({ $ }) => box($("header")).bottom <= box($("article")).top + 1 && box($("footer")).top >= Math.max(box($("article")).bottom, box($("aside")).bottom) - 1 },
      { label: "Aucun élément ne déborde de la page", test: ({ doc, win }) => noOverflow(doc, win) }
    ];
  })()
};
