/* Critères — Conception d'interfaces */
import { all, noOverflow, text } from "../validators/dom.js";
import { C, effectiveBg, px, rgb } from "../validators/css.js";
export default {
  "ux/besoin": (() => {
    const hd = ($$, re) => $$("h2, h3, h4").find((h) => re.test(text(h)));
    // éléments de liste ou de texte situés entre ce titre et le titre suivant (ou dans son parent s'il est seul)
    const items = (h) => {
      let n = 0;
      for (let s = h.nextElementSibling; s && !/^H[1-6]$/.test(s.tagName); s = s.nextElementSibling) {
        const own = /^(LI|TR|P|DD)$/.test(s.tagName) ? 1 : 0;
        n += own + s.querySelectorAll("li, tr, p, dd").length;
      }
      return n;
    };
    const cta = ($$) => $$("button, a").find((e) => /r[ée]server/i.test(text(e)));
    const size = (css, e) => px(css(e, "font-size"));
    return [
      { label: "Un titre principal <h1> contient le nom de l'atelier", width: 360, test: ({ $ }) => !!$("h1") && text($("h1")).length > 3 },
      { label: "Une partie « Horaires » avec son sous-titre et au moins 5 lignes", width: 360, test: ({ $$ }) => { const h = hd($$, /horaires/i); return !!h && items(h) >= 5; } },
      { label: "Une partie « Tarifs » avec son sous-titre et au moins 3 lignes", width: 360, test: ({ $$ }) => { const h = hd($$, /tarifs?/i); return !!h && items(h) >= 3; } },
      { label: "Un bouton « Réserver » est visible sans défiler (dans les 640 premiers pixels)", width: 360, test: ({ $$ }) => { const b = cta($$); return !!b && b.getBoundingClientRect().bottom <= 640; } },
      { label: "Le bouton « Réserver » est assez grand pour le doigt (≥ 44 px)", width: 360, test: ({ $$ }) => { const b = cta($$); if (!b) return false; const r = b.getBoundingClientRect(); return r.height >= 44 && r.width >= 44; } },
      { label: "Le texte du bouton respecte le contraste AA (4,5:1)", width: 360, test: ({ $$, css, win }) => { const b = cta($$); return !!b && C().contrast(rgb(css(b, "color")), effectiveBg(win, b)) >= 4.5; } },
      { label: "Hiérarchie visuelle : titre plus grand que les sous-titres, eux-mêmes plus grands que le texte", width: 360, test: ({ $, $$, css }) => { const h2 = $("h2"), li = $("li, p"); return !!$("h1") && !!h2 && !!li && size(css, $("h1")) > size(css, h2) && size(css, h2) > size(css, li); } },
      { label: "Le texte courant fait au moins 16 px", width: 360, test: ({ $$, css }) => { const t = $$("li, p, td"); return t.length > 0 && t.every((e) => size(css, e) >= 16); } },
      { label: "Aucun défilement horizontal à 360 px", width: 360, test: ({ doc, win }) => noOverflow(doc, win) }
    ];
  })(),
  "ux/conformite": (() => {
    const fields = ($$) => $$("input:not([type=submit]):not([type=hidden])");
    const buttons = ($$) => $$("button");
    const size = (css, e) => px(css(e, "font-size"));
    return [
      { label: "S1 — Hiérarchie : titre > sous-titre > texte courant", test: ({ $, css }) => !!$("h1") && !!$("h2") && size(css, $("h1")) > size(css, $("h2")) && size(css, $("h2")) > size(css, $(".note")) },
      { label: "S2 — Chaque champ a un label visible relié au champ", test: ({ $$, win }) => { const f = fields($$); return f.length === 2 && f.every((i) => i.labels && i.labels.length > 0 && text(i.labels[0]).length > 0 && win.getComputedStyle(i.labels[0]).display !== "none"); } },
      { label: "S3 — Aucun texte ne fait moins de 16 px", test: ({ $$, css }) => all($$("h1, h2, label, input, button, a, p"), (e) => size(css, e) >= 16 - 0.01) },
      { label: "S4 — Les deux boutons ont le même arrondi et le même espacement intérieur", test: ({ $$, css }) => { const b = buttons($$); if (b.length !== 2) return false; return ["border-top-left-radius", "padding-top", "padding-left"].every((p) => css(b[0], p) === css(b[1], p)); } },
      { label: "S5 — Contraste AA (4,5:1) du bouton principal et de la note", test: ({ $$, $, css, win }) => [...buttons($$), $(".note")].every((e) => !!e && C().contrast(rgb(css(e, "color")), effectiveBg(win, e)) >= 4.5) },
      { label: "S6 — Boutons et lien font au moins 44 px de haut", test: ({ $$ }) => [...buttons($$), ...$$("a")].every((e) => e.getBoundingClientRect().height >= 43.5) },
      { label: "S7 — Les deux champs sont espacés d'au moins 12 px", test: ({ $$ }) => { const f = fields($$); return f.length === 2 && f[1].getBoundingClientRect().top - f[0].getBoundingClientRect().bottom >= 12; } },
      { label: "S8 — Les deux champs ont même largeur et même bord gauche", test: ({ $$ }) => { const f = fields($$); if (f.length !== 2) return false; const [a, b] = f.map((i) => i.getBoundingClientRect()); return Math.abs(a.width - b.width) < 1 && Math.abs(a.left - b.left) < 1; } },
      { label: "Le formulaire garde ses deux champs et ses deux boutons", test: ({ $$ }) => fields($$).length === 2 && buttons($$).length === 2 }
    ];
  })()
};
