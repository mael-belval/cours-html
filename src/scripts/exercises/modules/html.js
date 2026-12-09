/* Critères — M2 — HTML */
import { nestingErrors, text, textOf } from "../validators/dom.js";
export default {
  "html/imbrication": [
    { label: "Toutes les balises ouvertes sont refermées dans le bon ordre", test: ({ pg }) => nestingErrors(pg.code().html) === 0 },
    { label: "Le contenu texte n'a pas été supprimé", test: ({ pg }) => textOf(pg.code().html).length >= textOf(pg.initial.html).length - 10 },
    { label: "La liste est une vraie liste : au moins 3 <li> dans un <ul>", test: ({ $$ }) => $$("ul > li").length >= 3 },
    { label: "Le lien est bien à l'intérieur du paragraphe", test: ({ $ }) => !!$("p a") },
    { label: "Le texte en gras est bien à l'intérieur du paragraphe", test: ({ $ }) => !!$("p strong, p b") }
  ],
  "html/td2-exo1": [
    { label: "Un <header> contient le titre du site (<h1>)", test: ({ $ }) => !!$("header h1") && text($("header h1")).length > 0 },
    { label: "Une <nav> contient au moins 3 liens", test: ({ $$ }) => $$("nav a").length >= 3 },
    { label: "Le menu est une liste (ul > li > a)", test: ({ $$ }) => $$("nav ul > li > a").length >= 3 },
    { label: "Un lien ouvre Google dans un nouvel onglet", test: ({ $$ }) => $$('a[href*="google."]').some((a) => a.target === "_blank") },
    { label: "Un lien ouvre le site de l'IUT dans l'onglet actuel", test: ({ $$ }) => $$('a[href*="iut-amiens"]').some((a) => !a.target || a.target === "_self") },
    { label: "Un bouton « Connexion » non cliquable (disabled)", test: ({ $$ }) => $$("button").some((b) => b.disabled && /connexion/i.test(text(b))) }
  ],
  "html/td2-exo2": [
    { label: "Une <section> avec un titre <h2>", test: ({ $ }) => !!$("section > h2") },
    { label: "La section contient au moins un <article>", test: ({ $ }) => !!$("section article") },
    { label: "L'article a un titre (<h3>)", test: ({ $ }) => !!$("section article h3") },
    { label: "L'article contient au moins un paragraphe <p>", test: ({ $$ }) => $$("section article p").some((p) => text(p).length > 20) },
    { label: "L'auteur est identifiable (class=\"auteur\" ou <address>)", test: ({ $ }) => !!$("section article .auteur, section article address") }
  ],
  "html/td2-exo3": [
    { label: "Un <footer> est présent", test: ({ $ }) => !!$("footer") },
    { label: "Le footer contient une image avec un attribut alt", test: ({ $$ }) => $$("footer img").some((i) => i.hasAttribute("alt")) },
    { label: "L'image est en taille réduite (≤ 150 px de large)", test: ({ $$ }) => $$("footer img").some((i) => i.getBoundingClientRect().width > 0 && i.getBoundingClientRect().width <= 150) },
    { label: "Le nom du créateur est un lien mailto:", test: ({ $$ }) => $$('footer a[href^="mailto:"]').some((a) => text(a).length > 0 && a.href.includes("@")) }
  ],
  "html/td2-exo4": [
    { label: "Un <table> avec une légende <caption>", test: ({ $ }) => !!$("table caption") },
    { label: "Les en-têtes de colonnes sont dans <thead> avec des <th>", test: ({ $$ }) => $$("table thead th").length >= 2 },
    { label: "Les données sont dans <tbody>", test: ({ $ }) => !!$("table tbody") },
    { label: "Au moins 5 pays (lignes de données)", test: ({ $$ }) => $$("table tbody tr").length >= 5 },
    { label: "Chaque ligne a autant de cellules que l'en-tête", test: ({ $$ }) => { const n = $$("table thead tr:first-child > *").length; const rows = $$("table tbody tr"); return n > 0 && rows.length > 0 && rows.every((r) => r.children.length === n); } }
  ],

  "html/autonome-recette": [
    { label: "Un seul titre principal <h1> non vide", test: ({ $$ }) => $$("h1").length === 1 && text($$("h1")[0]).length > 0 },
    { label: "Un menu <nav> d'au moins 3 liens", test: ({ $$ }) => $$("nav a").length >= 3 },
    { label: "Au moins deux parties, chacune avec un titre <h2>", test: ({ $$ }) => $$("h2").length >= 2 },
    { label: "Les ingrédients forment une liste non ordonnée d'au moins 4 éléments (hors menu)", test: ({ $$ }) => $$("ul").filter((u) => !u.closest("nav")).some((u) => [...u.children].filter((c) => c.tagName === "LI").length >= 4) },
    { label: "Les étapes forment une liste ordonnée d'au moins 3 éléments", test: ({ $$ }) => $$("ol").some((o) => [...o.children].filter((c) => c.tagName === "LI").length >= 3) },
    { label: "Une image avec une alternative textuelle non vide", test: ({ $$ }) => $$("img").some((i) => (i.getAttribute("alt") || "").trim().length > 3) },
    { label: "Un avertissement balisé comme important (strong)", test: ({ $$ }) => $$("strong").some((s) => text(s).length > 5) },
    { label: "Un pied de page <footer>", test: ({ $ }) => !!$("footer") },
    { label: "Balises correctement imbriquées, sans <font>, <center> ni attribut style", test: ({ $, pg }) => nestingErrors(pg.code().html) === 0 && !$("font, center, [style]") }
  ]
};
