/* Critères — M9 — SEO */
import { all } from "../validators/dom.js";
export default {
  "seo/page": [
    { label: "Un <title> de 10 à 60 caractères", test: ({ doc }) => doc.title.trim().length >= 10 && doc.title.trim().length <= 60 },
    { label: "Une meta description de 50 à 160 caractères", test: ({ $ }) => { const m = $('meta[name="description"]'); return !!m && m.content.trim().length >= 50 && m.content.trim().length <= 160; } },
    { label: "Un seul <h1> sur la page", test: ({ $$ }) => $$("h1").length === 1 },
    { label: "Les balises sémantiques header, nav, main et footer sont présentes", test: ({ $ }) => ["header", "nav", "main", "footer"].every((t) => $(t)) },
    { label: "La hiérarchie des titres ne saute pas de niveau", test: ({ $$ }) => { let prev = 0; return all($$("h1,h2,h3,h4,h5,h6"), (h) => { const n = +h.tagName[1]; const ok = n <= prev + 1; prev = n; return ok; }); } },
    { label: "Toutes les images ont un alt", test: ({ $$ }) => all($$("img"), (i) => i.hasAttribute("alt")) },
    { label: "La langue de la page est déclarée", test: ({ doc }) => !!doc.documentElement.lang }
  ]
};
