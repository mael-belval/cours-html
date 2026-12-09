/* Critères — M8 — Accessibilité */
import { all, text } from "../validators/dom.js";
import { isVagueLink, meetsAA } from "../validators/accessibility.js";
import { C, effectiveBg, rgb } from "../validators/css.js";

export default {
  "a11y/reparer": [
    { label: "Toutes les images ont un attribut alt", test: ({ $$ }) => all($$("img"), (i) => i.hasAttribute("alt")) },
    { label: "L'image porteuse d'information a un alt non vide", test: ({ $ }) => !!$("img.info") && $("img.info").alt.trim().length > 3 },
    { label: "Chaque champ a un <label> associé", test: ({ $$ }) => all($$("input:not([type=submit]):not([type=hidden]), textarea, select"), (f) => f.labels && f.labels.length > 0) },
    { label: "Le bouton d'envoi est un vrai <button> (accessible au clavier)", test: ({ $$ }) => $$("form button").length > 0 && !$$(".bouton, form [onclick], form [role=button]").some((b) => b.tagName !== "BUTTON") },
    { label: "Le lien a un libellé explicite (pas « cliquez ici »)", test: ({ $$ }) => all($$("a"), (a) => !isVagueLink(a)) },
    { label: "Le texte d'aide (astérisque, données personnelles) a un contraste ≥ 4,5:1", test: ({ $$, win }) => meetsAA(win, $$("p").find((p) => /ast[ée]risque/i.test(text(p)))) },
    { label: "Le texte n'est plus justifié", test: ({ $$, css }) => all($$("p"), (p) => css(p, "text-align") !== "justify") }
  ]
};
