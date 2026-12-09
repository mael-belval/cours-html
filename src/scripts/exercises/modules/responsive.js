/* Critères — M6 — Responsive */
import { all, columns, noOverflow, visible } from "../validators/dom.js";
import { rules } from "../validators/css.js";
export default {
  "responsive/media-query": [
    { label: "À 900 px : les 3 blocs sont côte à côte", width: 900, test: ({ $$ }) => { const b = $$(".bloc"); return b.length === 3 && b.every((x) => Math.abs(x.getBoundingClientRect().top - b[0].getBoundingClientRect().top) < 3); } },
    { label: "À 900 px : le menu est visible, ses liens sont sur une ligne", width: 900, test: ({ $, $$, css }) => { const a = $$("nav a"); return !!$("nav") && css($("nav"), "display") !== "none" && a.length >= 3 && a.every((x) => Math.abs(x.getBoundingClientRect().top - a[0].getBoundingClientRect().top) < 4); } },
    { label: "À 400 px : les 3 blocs sont empilés", width: 400, test: ({ $$ }) => { const b = $$(".bloc").map((x) => x.getBoundingClientRect()); return b.length === 3 && b[1].top >= b[0].bottom - 1 && b[2].top >= b[1].bottom - 1; } },
    { label: "À 400 px : chaque bloc prend toute la largeur", width: 400, test: ({ $$, doc }) => { const w = doc.documentElement.clientWidth; return all($$(".bloc"), (x) => x.getBoundingClientRect().width > w * 0.8); } },
    { label: "À 400 px : le menu reste visible, ses liens sont empilés", width: 400, test: ({ $, $$, css }) => { const a = $$("nav a").map((x) => x.getBoundingClientRect()); return !!$("nav") && css($("nav"), "display") !== "none" && a.length >= 3 && a.every((r, i) => i === 0 || r.top >= a[i - 1].bottom - 1); } },
    { label: "À 400 px : chaque lien du menu fait au moins 44 px de haut et occupe toute la largeur", width: 400, test: ({ $$, doc }) => { const w = doc.documentElement.clientWidth; const a = $$("nav a"); return a.length >= 3 && a.every((x) => { const r = x.getBoundingClientRect(); return r.height >= 44 && r.width > w * 0.8; }); } },
    { label: "Une media query est utilisée (@media … min-width ou max-width)", test: ({ doc }) => rules(doc).some((r) => r.media && /(min|max)-width/.test(r.media)) }
  ],

  "responsive/autonome-galerie": (() => {
    const cartes = ($$) => $$(".carte");
    const stacked = (els) => els.length >= 3 && els.every((e, i) => i === 0 || e.getBoundingClientRect().top >= els[i - 1].getBoundingClientRect().bottom - 1);
    return [
      { label: "Trois cartes de classe carte, chacune avec un titre h2 et un lien", test: ({ $$ }) => cartes($$).length === 3 && cartes($$).every((c) => c.querySelector("h2") && c.querySelector("a")) },
      { label: "Le document est complet : doctype, lang et viewport", test: ({ doc, pg }) => /<!doctype html>/i.test(pg.code().html) && !!doc.documentElement.getAttribute("lang") && !!doc.querySelector('meta[name="viewport"]') },
      { label: "À 360 px : les cartes sont empilées", width: 360, test: ({ $$ }) => stacked(cartes($$)) },
      { label: "À 360 px : chaque carte occupe presque toute la largeur", width: 360, test: ({ $$, doc }) => { const w = doc.documentElement.clientWidth; return cartes($$).length === 3 && cartes($$).every((c) => c.getBoundingClientRect().width > w * 0.7); } },
      { label: "À 360 px : aucun défilement horizontal", width: 360, test: ({ doc, win }) => noOverflow(doc, win) },
      { label: "À 360 px : chaque lien fait au moins 44 px de haut", width: 360, test: ({ $$ }) => { const a = $$(".carte a"); return a.length >= 3 && a.every((x) => x.getBoundingClientRect().height >= 44); } },
      { label: "À 1 000 px : les trois cartes sont côte à côte", test: ({ $$ }) => columns(cartes($$)) === 3 },
      { label: "Aucune largeur fixe en pixels sur les cartes", test: ({ $$, doc }) => cartes($$).length === 3 && !rules(doc).some((r) => /carte/.test(r.sel) && /^[0-9]+([.][0-9]+)?px$/.test(r.style.width || "")) }
    ];
  })()
};
