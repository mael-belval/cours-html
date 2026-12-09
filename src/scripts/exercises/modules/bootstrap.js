/* Critères — M7 — Bootstrap */
import { C, effectiveBg, px, rgb } from "../validators/css.js";
export default {
  "bootstrap/natif": (() => {
    const arts = ($$) => $$("article");
    const stackedAt = (els) => els.length === 2 && els[1].getBoundingClientRect().top >= els[0].getBoundingClientRect().bottom - 1;
    return [
      { label: "Les deux articles sont toujours là, chacun avec son titre, son texte et son lien", test: ({ $$ }) => arts($$).length === 2 && arts($$).every((a) => a.querySelector("h2") && a.querySelector("p") && a.querySelector("a")) },
      { label: "À 1000 px : les deux cartes sont côte à côte, séparées d'au moins 12 px", test: ({ $$ }) => { const a = arts($$); if (a.length !== 2) return false; const r = a.map((x) => x.getBoundingClientRect()); return Math.abs(r[0].top - r[1].top) < 4 && r[1].left - r[0].right >= 12; } },
      { label: "À 500 px : les deux cartes sont empilées", width: 500, test: ({ $$ }) => stackedAt(arts($$)) },
      { label: "À 1400 px : le contenu est centré et limité en largeur", width: 1400, test: ({ $, win }) => { const s = $("section"); if (!s) return false; const r = s.getBoundingClientRect(); return r.width <= 1000 && Math.abs(r.left - (win.innerWidth - r.right)) < 20; } },
      { label: "Chaque article ressemble à une carte : bordure, coins arrondis, espace intérieur", test: ({ $$, css }) => arts($$).length === 2 && arts($$).every((a) => px(css(a, "border-top-width")) > 0 && px(css(a, "border-top-left-radius")) > 0 && px(css(a, "padding-top")) >= 12) },
      { label: "Les liens ressemblent à des boutons colorés (fond, coins arrondis, espacement)", test: ({ $$, css }) => { const l = $$("article a"); return l.length === 2 && l.every((a) => !C().isTransparent(css(a, "background-color")) && px(css(a, "border-top-left-radius")) > 0 && px(css(a, "padding-left")) >= 8); } },
      { label: "Le texte des boutons est lisible (contraste de 4,5:1 environ)", test: ({ $$, css, win }) => { const l = $$("article a"); return l.length === 2 && l.every((a) => C().contrast(rgb(css(a, "color")), effectiveBg(win, a)) >= 4.45); } },
      { label: "Aucun style écrit dans le HTML", test: ({ $ }) => !$("body [style]") }
    ];
  })(),
  "bootstrap/framework": (() => {
    const arts = ($$) => $$("article");
    return [
      { label: "Les deux articles sont toujours là, chacun avec son titre, son texte et son lien", test: ({ $$ }) => arts($$).length === 2 && arts($$).every((a) => a.querySelector("h2") && a.querySelector("p") && a.querySelector("a")) },
      { label: "Un container, une ligne (row) et des colonnes avec un breakpoint (ex. col-md-6)", test: ({ $, $$ }) => !!$('[class*="container"]') && !!$(".row") && $$("[class]").filter((e) => /(^|\s)col-(sm|md|lg|xl|xxl)-\d+/.test(e.className)).length >= 2 },
      { label: "Les articles sont des cartes Bootstrap (classe card)", test: ({ $$ }) => $$(".card").length >= 2 },
      { label: "Les liens sont des boutons Bootstrap colorés (btn et une variante)", test: ({ $$ }) => $$("article a.btn[class*='btn-']").length === 2 },
      { label: "À 1000 px : les deux cartes sont côte à côte", test: ({ $$ }) => { const r = arts($$).map((x) => x.getBoundingClientRect()); return r.length === 2 && Math.abs(r[0].top - r[1].top) < 4 && r[1].left >= r[0].right - 1; } },
      { label: "À 500 px : les deux cartes sont empilées", width: 500, test: ({ $$ }) => { const r = arts($$).map((x) => x.getBoundingClientRect()); return r.length === 2 && r[1].top >= r[0].bottom - 1; } },
      { label: "Aucun CSS ni attribut style écrit à la main", test: ({ $, pg }) => !$("body [style]") && !(pg.code().css || "").trim() }
    ];
  })(),
  "bootstrap/grille": [
    { label: "Un .container entoure le contenu", test: ({ $ }) => !!$(".container .row, .container-fluid .row") },
    { label: "Une .row contient les colonnes", test: ({ $$ }) => $$(".row > [class*='col']").length >= 3 },
    { label: "3 colonnes .col-md-4 (empilées sur mobile)", test: ({ $$ }) => $$(".row > .col-md-4, .row > .col-12.col-md-4").length === 3 },
    { label: "Chaque colonne contient une .card", test: ({ $$ }) => { const cols = $$(".row > .col-md-4"); return cols.length === 3 && cols.every((c) => c.querySelector(".card")); } },
    { label: "Chaque carte a un bouton .btn .btn-primary (call to action)", test: ({ $$ }) => $$(".card .btn.btn-primary").length >= 3 }
  ]
};
