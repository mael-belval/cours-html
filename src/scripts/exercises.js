/* ==========================================================================
   exercises.js — exercices auto-corrigés
   Un exercice = un élément [data-exercise="module/nom"] contenant un playground.
   Les critères sont définis dans CHECKS ci-dessous : chaque test reçoit un
   contexte { doc, win, $, $$, css, code, pg } et renvoie true / false.
   ========================================================================== */
(function () {
  "use strict";

  const C = () => window.R102.color;

  // ---------- Petits utilitaires pour écrire les tests ----------
  const rgb = (str) => C().parse(str) || { r: 0, g: 0, b: 0, a: 0 };
  const isBluish = (str) => { const c = rgb(str); return c.b > 100 && c.b > c.r + 40 && c.b > c.g + 20; };
  const isGreenish = (str) => { const c = rgb(str); return c.a > 0 && c.g > 120 && c.g >= c.r && c.g > c.b; };
  const px = (v) => parseFloat(v) || 0;
  const DEFAULT_LINK = ["rgb(0, 0, 238)", "rgb(85, 26, 139)"];
  const text = (el) => (el ? el.textContent.replace(/\s+/g, " ").trim() : "");

  // Parcourt les règles CSS de l'aperçu (pour tester :hover, @media…)
  function rules(doc) {
    const out = [];
    // `parent` : sélecteur de la règle englobante (CSS imbriqué : `button { &:hover {} }` → `button:hover`)
    const walk = (list, media, parent) => {
      [...list].forEach((r) => {
        if (r.cssRules && r.media) walk(r.cssRules, r.media.mediaText, parent);
        else if (r.selectorText) {
          let sel = r.selectorText;
          if (parent) sel = sel.includes("&") ? sel.replace(/&/g, parent) : parent + " " + sel;
          out.push({ sel, style: r.style, media });
          if (r.cssRules && r.cssRules.length) walk(r.cssRules, media, sel);
        } else if (r.style && parent) {
          // déclarations nues dans un @media imbriqué : elles s'appliquent au parent
          out.push({ sel: parent, style: r.style, media });
        }
      });
    };
    [...doc.styleSheets].forEach((s) => { try { walk(s.cssRules, null, ""); } catch (e) { /* feuille externe */ } });
    return out;
  }

  // Contraste effectif d'un texte : on remonte jusqu'au premier fond opaque
  function effectiveBg(win, el) {
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const bg = win.getComputedStyle(n).backgroundColor;
      if (!C().isTransparent(bg)) return rgb(bg);
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  }


  // Vérifie l'équilibre des balises dans le SOURCE (le navigateur « répare » le DOM, pas le code)
  const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
  function nestingErrors(src) {
    const errors = [];
    const stack = [];
    const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*?(\/?)>/g;
    let m;
    while ((m = re.exec(src))) {
      if (m[0].startsWith("<!--")) continue;
      const closing = !!m[1], name = m[2].toLowerCase();
      if (VOID.has(name) || m[3]) continue;
      if (!closing) { stack.push(name); continue; }
      if (stack[stack.length - 1] === name) stack.pop();
      else errors.push(name);
    }
    return errors.length + stack.length;
  }
  const textOf = (html) => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  // Résout un chemin comme le ferait le navigateur depuis /pages/contact.html
  const fromContact = (v) => { try { return new URL(v, "https://site.test/pages/contact.html").pathname; } catch (e) { return ""; } };
  const isRelative = (v) => !!v && !/^(\/|[a-z][a-z0-9+.-]*:)/i.test(v.trim());
  // Nombre de colonnes visibles : positions gauches distinctes
  const columns = (els) => new Set(els.map((e) => Math.round(e.getBoundingClientRect().left))).size;
  const noOverflow = (doc, win) => doc.documentElement.scrollWidth <= win.innerWidth + 1;

  // ---------- Catalogue des critères ----------
  const CHECKS = {
    /* ===== M2 — HTML ===== */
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
      { label: "Les ingrédients forment une liste non ordonnée d'au moins 4 éléments (hors menu)", test: ({ $$ }) => $$("ul").filter((u) => !u.closest("nav")).some((u) => u.children.length >= 4) },
      { label: "Les étapes forment une liste ordonnée d'au moins 3 éléments", test: ({ $$ }) => $$("ol").some((o) => o.children.length >= 3) },
      { label: "Une image avec une alternative textuelle non vide", test: ({ $$ }) => $$("img").some((i) => (i.getAttribute("alt") || "").trim().length > 3) },
      { label: "Un avertissement balisé comme important (strong)", test: ({ $$ }) => $$("strong").some((s) => text(s).length > 5) },
      { label: "Un pied de page <footer>", test: ({ $ }) => !!$("footer") },
      { label: "Balises correctement imbriquées, sans <font>, <center> ni attribut style", test: ({ $, pg }) => nestingErrors(pg.code().html) === 0 && !$("font, center, [style]") }
    ],

    /* ===== M3 — Formulaires ===== */
    "forms/contact-guide": [
      { label: "Chaque champ (input, textarea) est relié à un label", test: ({ $$ }) => { const f = $$("input:not([type=hidden]):not([type=submit]), textarea, select"); return f.length >= 3 && f.every((e) => e.labels && e.labels.length > 0); } },
      { label: "Chaque champ a un attribut name non vide", test: ({ $$ }) => { const f = $$("input:not([type=submit]), textarea, select"); return f.length >= 3 && f.every((e) => (e.getAttribute("name") || "").trim() !== ""); } },
      { label: "L'adresse e-mail utilise le type de champ adapté", test: ({ $$ }) => $$('input[type="email"]').length >= 1 },
      { label: "Le prénom et l'adresse e-mail sont obligatoires", test: ({ $$ }) => $$("input[required]").length >= 2 },
      { label: "Le formulaire s'envoie en POST", test: ({ $ }) => !!$("form") && $("form").method === "post" },
      { label: "Le formulaire envoie vers /contact", test: ({ $ }) => !!$("form") && (($("form").getAttribute("action") || "").trim() === "/contact") },
      { label: "Un bouton d'envoi est présent", test: ({ $ }) => !!$("button[type=submit], button:not([type]), input[type=submit]") }
    ],
    "forms/inscription": [
      { label: "Chaque champ de saisie est relié à un label (for/id ou label englobant)", test: ({ $$ }) => { const f = $$("input:not([type=hidden]):not([type=submit]), textarea, select"); return f.length >= 8 && f.every((e) => e.labels && e.labels.length > 0 && text(e.labels[0]).length > 0); } },
      { label: "Chaque champ envoyé a un attribut name", test: ({ $$ }) => { const f = $$("input:not([type=submit]), textarea, select"); return f.length >= 8 && f.every((e) => (e.getAttribute("name") || "").trim() !== ""); } },
      { label: "Un champ e-mail (type email) et un champ date (type date)", test: ({ $ }) => !!$('input[type="email"]') && !!$('input[type="date"]') },
      { label: "Un champ numérique borné de 1 à 5 (min et max)", test: ({ $$ }) => $$('input[type="number"]').some((n) => n.min !== "" && n.max !== "" && Number(n.min) >= 1 && Number(n.max) <= 5 && Number(n.min) < Number(n.max)) },
      { label: "Au moins 3 boutons radio qui partagent un même name", test: ({ $$ }) => { const g = {}; $$('input[type="radio"]').forEach((r) => { g[r.name] = (g[r.name] || 0) + 1; }); return Object.keys(g).some((k) => k && g[k] >= 3); } },
      { label: "Les boutons radio sont dans un fieldset avec une legend", test: ({ $$ }) => { const r = $$('input[type="radio"]'); return r.length >= 3 && r.every((e) => { const fs = e.closest("fieldset"); return fs && fs.querySelector("legend") && text(fs.querySelector("legend")).length > 0; }); } },
      { label: "Au moins 2 cases à cocher de centres d'intérêt, plus la case du règlement", test: ({ $$ }) => $$('input[type="checkbox"]').length >= 3 },
      { label: "Le règlement est une case à cocher obligatoire", test: ({ $$ }) => $$('input[type="checkbox"][required]').length >= 1 },
      { label: "Un champ de message (textarea)", test: ({ $ }) => !!$("textarea") },
      { label: "Au moins 3 champs obligatoires (required)", test: ({ $$ }) => $$("[required]").length >= 3 },
      { label: "Le formulaire s'envoie en POST avec un bouton d'envoi", test: ({ $ }) => !!$("form") && $("form").method === "post" && !!$("button[type=submit], button:not([type]), input[type=submit]") }
    ],

    /* ===== M4 — CSS : sélecteurs & apparence ===== */
    "css/autonome-carte": (() => {
      // La « carte » est le plus petit élément qui regroupe une image, un titre, un paragraphe et un bouton ou un lien
      const card = ($$) => $$("body *").filter((e) => e.querySelector("img") && e.querySelector("h1, h2, h3, h4") && e.querySelector("p") && e.querySelector("button, a")).pop();
      const btn = ($$) => { const c = card($$); return c && c.querySelector("button, a"); };
      return [
        { label: "Une carte regroupe une photo, un titre, un paragraphe et un bouton", test: ({ $$ }) => !!card($$) },
        { label: "La carte a une largeur modeste (entre 200 et 400 px)", test: ({ $$ }) => { const c = card($$); const w = c && c.getBoundingClientRect().width; return w >= 200 && w <= 400; } },
        { label: "La carte est centrée dans la page", test: ({ $$, win }) => { const c = card($$); if (!c) return false; const r = c.getBoundingClientRect(); return Math.abs(r.left - (win.innerWidth - r.right)) < 6; } },
        { label: "Coins arrondis et ombre sur la carte", test: ({ $$, css }) => { const c = card($$); return !!c && px(css(c, "border-top-left-radius")) > 0 && css(c, "box-shadow") !== "none"; } },
        { label: "La photo est ronde", test: ({ $$, css }) => { const i = card($$) && card($$).querySelector("img"); if (!i) return false; const w = i.getBoundingClientRect().width; const r = css(i, "border-top-left-radius"); return w > 0 && (r.includes("%") ? px(r) >= 50 : px(r) >= w / 2 - 1); } },
        { label: "La photo est de taille modeste (entre 60 et 180 px)", test: ({ $$ }) => { const i = card($$) && card($$).querySelector("img"); const w = i && i.getBoundingClientRect().width; return w >= 60 && w <= 180; } },
        { label: "Le texte de la carte est centré", test: ({ $$, css }) => { const c = card($$); const p = c && c.querySelector("p"); return !!p && css(p, "text-align") === "center"; } },
        { label: "Le bouton a un fond coloré et des coins arrondis", test: ({ $$, css }) => { const b = btn($$); return !!b && !C().isTransparent(css(b, "background-color")) && px(css(b, "border-top-left-radius")) > 0; } },
        { label: "Le texte du bouton respecte le contraste AA (4,5:1 minimum)", test: ({ $$, css, win }) => { const b = btn($$); return !!b && C().contrast(rgb(css(b, "color")), effectiveBg(win, b)) >= 4.5; } },
        { label: "Une règle :hover change le fond du bouton", test: ({ doc }) => rules(doc).some((r) => /:hover/.test(r.sel) && (r.style.backgroundColor || r.style.background)) },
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
      { label: "Chaque élément du menu a une marge à gauche et à droite", test: ({ $$, css }) => { const els = $$(".entete nav li"); return els.length > 0 && els.every((l) => { const a = l.querySelector("a"); return (px(css(l, "margin-left")) > 0 && px(css(l, "margin-right")) > 0) || (a && px(css(a, "margin-left")) > 0 && px(css(a, "margin-right")) > 0); }) || px(css($(".entete nav ul"), "column-gap")) > 0; } },
      { label: "Plus de puces devant les éléments du menu", test: ({ $$, css }) => $$(".entete nav li").every((l) => css(l, "list-style-type") === "none" || css(l, "display") !== "list-item") },
      { label: "Les liens ne sont plus soulignés", test: ({ $$, css }) => $$(".entete nav a").every((a) => !css(a, "text-decoration-line").includes("underline")) },
      { label: "Les liens n'ont plus la couleur par défaut (bleu/violet)", test: ({ $$, css }) => $$(".entete nav a").every((a) => !DEFAULT_LINK.includes(css(a, "color"))) }
    ],
    "css/td3-exo3": [
      { label: "Le bouton est réactivé (plus de disabled)", test: ({ $ }) => !!$("button") && !$("button").disabled },
      { label: "Bords arrondis", test: ({ $, css }) => px(css($("button"), "border-top-left-radius")) > 0 },
      { label: "Fond vert clair", test: ({ $, css }) => isGreenish(css($("button"), "background-color")) && C().luminance(rgb(css($("button"), "background-color"))) > 0.35 },
      { label: "Bouton agrandi (au moins 40 px de haut)", test: ({ $ }) => $("button").getBoundingClientRect().height >= 40 },
      { label: "Au survol : fond gris foncé", test: ({ doc }) => rules(doc).some((r) => /button[^,]*:hover|\.[\w-]+:hover/.test(r.sel) && r.style.backgroundColor && C().luminance(rgb(probe(doc, r.style.backgroundColor))) < 0.45) },
      { label: "Au survol : écriture blanche", test: ({ doc }) => rules(doc).some((r) => /:hover/.test(r.sel) && r.style.color && C().luminance(rgb(probe(doc, r.style.color))) > 0.9) }
    ],
    "css/td3-exo4": [
      { label: "Les articles sont écartés du bord de la page (≥ 24 px)", test: ({ $$ }) => { const a = $$("article"); return a.length > 0 && a.every((el) => el.getBoundingClientRect().left >= 24); } },
      { label: "Une bordure autour de chaque article", test: ({ $$, css }) => $$("article").every((a) => px(css(a, "border-top-width")) > 0 && css(a, "border-top-style") !== "none") },
      { label: "Les titres d'articles utilisent la police Roboto", test: ({ $$, css }) => $$("article h3").every((h) => /roboto/i.test(css(h, "font-family").split(",")[0])) },
      { label: "L'auteur est en italique", test: ({ $$, css }) => $$(".auteur").every((el) => css(el, "font-style") === "italic") },
      { label: "L'auteur est écrit plus petit que le texte", test: ({ $, $$, css }) => { const p = $("article p:not(.auteur)"); return !!p && $$(".auteur").every((el) => px(css(el, "font-size")) < px(css(p, "font-size"))); } }
    ],
    "css/selecteurs": [
      { label: "Tous les <h2> sont verts (sélecteur de balise)", test: ({ $$, css }) => $$("h2").every((h) => isGreenish(css(h, "color"))) },
      { label: "Les éléments .important sont en gras", test: ({ $$, css }) => $$(".important").every((e) => px(css(e, "font-weight")) >= 700) },
      { label: "Seuls les liens DANS #menu sont rouges", test: ({ $$, css }) => { const inMenu = $$("#menu a"); const out = $$("a").filter((a) => !a.closest("#menu")); const red = (a) => { const c = rgb(css(a, "color")); return c.r > 150 && c.g < 100 && c.b < 100; }; return inMenu.length > 0 && inMenu.every(red) && out.every((a) => !red(a)); } },
      { label: "Le paragraphe juste après un <h2> est en italique (sélecteur +)", test: ({ $$, css }) => { const after = $$("h2 + p"); const others = $$("p").filter((p) => !after.includes(p)); return after.length > 0 && after.every((p) => css(p, "font-style") === "italic") && others.every((p) => css(p, "font-style") !== "italic"); } },
      { label: "Les images avec un attribut title ont une bordure (sélecteur [attr])", test: ({ $$, css }) => { const w = $$("img[title]"); const wo = $$("img:not([title])"); return w.every((i) => px(css(i, "border-top-width")) > 0) && wo.every((i) => px(css(i, "border-top-width")) === 0); } },
      { label: "Le HTML n'a pas été modifié", test: ({ pg }) => pg.code().html.replace(/\s+/g, "") === pg.initial.html.replace(/\s+/g, "") }
    ],

    /* ===== M5 — Mise en page ===== */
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
    })(),

    /* ===== M7 — Bootstrap ===== */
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
    ],

    /* ===== M6 — Responsive ===== */
    "responsive/media-query": [
      { label: "À 900 px : les 3 blocs sont côte à côte", width: 900, test: ({ $$ }) => { const b = $$(".bloc"); return b.length === 3 && b.every((x) => Math.abs(x.getBoundingClientRect().top - b[0].getBoundingClientRect().top) < 3); } },
      { label: "À 900 px : le menu est visible, ses liens sont sur une ligne", width: 900, test: ({ $, $$, css }) => { const a = $$("nav a"); return !!$("nav") && css($("nav"), "display") !== "none" && a.length >= 3 && a.every((x) => Math.abs(x.getBoundingClientRect().top - a[0].getBoundingClientRect().top) < 4); } },
      { label: "À 400 px : les 3 blocs sont empilés", width: 400, test: ({ $$ }) => { const b = $$(".bloc").map((x) => x.getBoundingClientRect()); return b.length === 3 && b[1].top >= b[0].bottom - 1 && b[2].top >= b[1].bottom - 1; } },
      { label: "À 400 px : chaque bloc prend toute la largeur", width: 400, test: ({ $$, doc }) => { const w = doc.documentElement.clientWidth; return $$(".bloc").every((x) => x.getBoundingClientRect().width > w * 0.8); } },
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
    })(),

    /* ===== Débogage ===== */
    "debug/404": (() => {
      // Résout un chemin comme le ferait le navigateur depuis /pages/produits/velos.html
      const from = (v) => { try { return new URL(v, "https://site.test/pages/produits/velos.html").pathname; } catch (e) { return ""; } };
      return [
        { label: "La feuille de styles est liée par un chemin qui mène à css/site.css", test: ({ $ }) => { const l = $('link[rel="stylesheet"]'); const v = l && l.getAttribute("href"); return isRelative(v) && from(v) === "/css/site.css"; } },
        { label: "L'image est chargée depuis img/velo.jpg", test: ({ $ }) => { const i = $("img"); const v = i && i.getAttribute("src"); return isRelative(v) && from(v) === "/img/velo.jpg"; } },
        { label: "Le lien de retour mène à index.html", test: ({ $$ }) => $$("a").some((a) => /accueil/i.test(text(a)) && isRelative(a.getAttribute("href")) && from(a.getAttribute("href")) === "/index.html") },
        { label: "Aucun chemin ne commence par / ni par http (chemins relatifs uniquement)", test: ({ $$ }) => $$("[href], [src]").every((e) => isRelative(e.getAttribute("href") || e.getAttribute("src"))) }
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
    ],

    /* ===== Conception d'interfaces ===== */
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
        { label: "S3 — Aucun texte ne fait moins de 16 px", test: ({ $$, css }) => $$("h1, h2, label, input, button, a, p").every((e) => size(css, e) >= 16 - 0.01) },
        { label: "S4 — Les deux boutons ont le même arrondi et le même espacement intérieur", test: ({ $$, css }) => { const b = buttons($$); if (b.length !== 2) return false; return ["border-top-left-radius", "padding-top", "padding-left"].every((p) => css(b[0], p) === css(b[1], p)); } },
        { label: "S5 — Contraste AA (4,5:1) du bouton principal et de la note", test: ({ $$, $, css, win }) => [...buttons($$), $(".note")].every((e) => !!e && C().contrast(rgb(css(e, "color")), effectiveBg(win, e)) >= 4.5) },
        { label: "S6 — Boutons et lien font au moins 44 px de haut", test: ({ $$ }) => [...buttons($$), ...$$("a")].every((e) => e.getBoundingClientRect().height >= 43.5) },
        { label: "S7 — Les deux champs sont espacés d'au moins 12 px", test: ({ $$ }) => { const f = fields($$); return f.length === 2 && f[1].getBoundingClientRect().top - f[0].getBoundingClientRect().bottom >= 12; } },
        { label: "S8 — Les deux champs ont même largeur et même bord gauche", test: ({ $$ }) => { const f = fields($$); if (f.length !== 2) return false; const [a, b] = f.map((i) => i.getBoundingClientRect()); return Math.abs(a.width - b.width) < 1 && Math.abs(a.left - b.left) < 1; } },
        { label: "Le formulaire garde ses deux champs et ses deux boutons", test: ({ $$ }) => fields($$).length === 2 && buttons($$).length === 2 }
      ];
    })(),

    /* ===== M8 — Accessibilité ===== */
    "a11y/reparer": [
      { label: "Toutes les images ont un attribut alt", test: ({ $$ }) => $$("img").every((i) => i.hasAttribute("alt")) },
      { label: "L'image porteuse d'information a un alt non vide", test: ({ $ }) => !!$("img.info") && $("img.info").alt.trim().length > 3 },
      { label: "Chaque champ a un <label> associé", test: ({ $$ }) => $$("input:not([type=submit]):not([type=hidden]), textarea, select").every((f) => f.labels && f.labels.length > 0) },
      { label: "Le bouton d'envoi est un vrai <button> (accessible au clavier)", test: ({ $$ }) => $$(".bouton").every((b) => b.tagName === "BUTTON") && $$("form button").length > 0 },
      { label: "Le lien a un libellé explicite (pas « cliquez ici »)", test: ({ $$ }) => $$("a").every((a) => text(a).length > 3 && !/^(cliquez|clique)? ?ici\.?$/i.test(text(a))) },
      { label: "Le texte .aide a un contraste ≥ 4,5:1", test: ({ $, win, css }) => { const el = $(".aide"); return !!el && C().contrast(rgb(css(el, "color")), effectiveBg(win, el)) >= 4.5; } },
      { label: "Le texte n'est plus justifié", test: ({ $$, css }) => $$("p").every((p) => css(p, "text-align") !== "justify") }
    ],

    /* ===== M9 — SEO ===== */
    "seo/page": [
      { label: "Un <title> de 10 à 60 caractères", test: ({ doc }) => doc.title.trim().length >= 10 && doc.title.trim().length <= 60 },
      { label: "Une meta description de 50 à 160 caractères", test: ({ $ }) => { const m = $('meta[name="description"]'); return !!m && m.content.trim().length >= 50 && m.content.trim().length <= 160; } },
      { label: "Un seul <h1> sur la page", test: ({ $$ }) => $$("h1").length === 1 },
      { label: "Les balises sémantiques header, nav, main et footer sont présentes", test: ({ $ }) => ["header", "nav", "main", "footer"].every((t) => $(t)) },
      { label: "La hiérarchie des titres ne saute pas de niveau", test: ({ $$ }) => { let prev = 0; return $$("h1,h2,h3,h4,h5,h6").every((h) => { const n = +h.tagName[1]; const ok = n <= prev + 1; prev = n; return ok; }); } },
      { label: "Toutes les images ont un alt", test: ({ $$ }) => $$("img").every((i) => i.hasAttribute("alt")) },
      { label: "La langue de la page est déclarée", test: ({ doc }) => !!doc.documentElement.lang }
    ],

    /* ===== Exercices bonus ===== */
    "bonus/formulaire": [
      { label: "Un <form> contient les champs", test: ({ $ }) => !!$("form input, form textarea, form select") },
      { label: "Chaque champ a un <label> associé", test: ({ $$ }) => { const f = $$("form input:not([type=submit]):not([type=hidden]):not([type=button]), form textarea, form select"); return f.length >= 4 && f.every((x) => x.labels && x.labels.length > 0); } },
      { label: "Chaque champ a un attribut name", test: ({ $$ }) => $$("form input:not([type=submit]), form textarea, form select").every((x) => x.getAttribute("name")) },
      { label: "Le champ e-mail utilise le type adapté", test: ({ $ }) => !!$('input[type="email"]') },
      { label: "Le champ téléphone utilise le type adapté", test: ({ $ }) => !!$('input[type="tel"]') },
      { label: "Le sujet se choisit dans une liste d'au moins 3 options", test: ({ $ }) => !!$("select") && $("select").options.length >= 3 },
      { label: "Le message est un champ multiligne", test: ({ $ }) => !!$("textarea") },
      { label: "Au moins le nom, l'e-mail et le message sont obligatoires", test: ({ $$ }) => $$("form [required]").length >= 3 },
      { label: "Une case à cocher obligatoire (consentement)", test: ({ $ }) => !!$('input[type="checkbox"][required]') },
      { label: "Un bouton d'envoi", test: ({ $ }) => !!$('form button:not([type=button]):not([type=reset]), form input[type="submit"]') }
    ],
    "bonus/chemins": [
      { label: "La feuille de styles est liée avec le bon chemin", test: ({ $ }) => { const l = $('link[rel="stylesheet"]'); const v = l && l.getAttribute("href"); return isRelative(v) && fromContact(v) === "/css/styles.css"; } },
      { label: "Le logo pointe vers img/logo.png", test: ({ $ }) => { const i = $("img"); const v = i && i.getAttribute("src"); return isRelative(v) && fromContact(v) === "/img/logo.png"; } },
      { label: "Le lien « Accueil » mène à index.html", test: ({ $$ }) => $$("a").some((a) => /accueil/i.test(text(a)) && isRelative(a.getAttribute("href")) && fromContact(a.getAttribute("href")) === "/index.html") },
      { label: "Le lien « À propos » mène à pages/apropos.html", test: ({ $$ }) => $$("a").some((a) => /propos/i.test(text(a)) && isRelative(a.getAttribute("href")) && fromContact(a.getAttribute("href")) === "/pages/apropos.html") },
      { label: "Aucun chemin ne commence par / ni par http", test: ({ $$ }) => $$("[href], [src]").every((e) => isRelative(e.getAttribute("href") || e.getAttribute("src"))) }
    ],
    "bonus/devtools": [
      { label: "La carte a un fond bleu clair", test: ({ $, css }) => { const c = rgb(css($(".carte"), "background-color")); return c.a > 0 && c.b > 200 && c.r < 235; } },
      { label: "Le titre de la carte est rouge", test: ({ $, css }) => { const c = rgb(css($(".carte h1"), "color")); return c.r > 150 && c.g < 80 && c.b < 80; } },
      { label: "Le bouton est vert avec une écriture blanche", test: ({ $, css }) => isGreenish(css($(".bouton"), "background-color")) && C().luminance(rgb(css($(".bouton"), "color"))) > 0.9 },
      { label: "Les liens du pied de page sont en gras", test: ({ $$, css }) => $$(".lien-pied").length > 0 && $$(".lien-pied").every((a) => px(css(a, "font-weight")) >= 700) }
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
      { label: "À 400 px : aucune photo plus étroite que 120 px", width: 400, test: ({ $$ }) => $$(".photo").every((p) => p.getBoundingClientRect().width >= 120) },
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
      { label: "À 900 px : chaque colonne fait environ un tiers de la ligne", width: 900, test: ({ $, $$ }) => { const w = $(".row").getBoundingClientRect().width; return $$(".col-md-4").every((c) => { const r = c.getBoundingClientRect().width / w; return r > 0.28 && r < 0.36; }); } },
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
      { label: "Toutes les images ont un attribut alt", test: ({ $$ }) => $$("img").every((i) => i.hasAttribute("alt")) },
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

  // Convertit une valeur CSS quelconque (nom, hexa…) en rgb() calculé
  function probe(doc, value) {
    const el = doc.createElement("span");
    el.style.color = value;
    el.style.display = "none";
    doc.body.append(el);
    const out = doc.defaultView.getComputedStyle(el).color;
    el.remove();
    return out;
  }

  const REF_WIDTH = 1000;

  // Rend un document dans une iframe invisible de largeur donnée (pour tester les media queries)
  function renderAt(srcdoc, width) {
    return new Promise((resolve) => {
      const f = document.createElement("iframe");
      f.setAttribute("sandbox", "allow-same-origin");
      f.setAttribute("aria-hidden", "true");
      f.tabIndex = -1;
      f.style.cssText = `position:absolute;left:-10000px;top:0;width:${width}px;max-width:none;height:600px;border:0;visibility:hidden`;
      f.addEventListener("load", () => resolve(f), { once: true });
      // Sécurité : si le rendu ne répond jamais, on rend la main plutôt que de bloquer la vérification
      setTimeout(() => resolve(f), 4000);
      f.srcdoc = srcdoc;
      document.body.append(f);
    });
  }

  // ---------- Moteur ----------
  function init(root) {
    const id = root.dataset.exercise;
    const checks = CHECKS[id];
    const pgEl = root.querySelector("[data-playground]");
    if (!checks || !pgEl || !window.Playground) return;

    const pg = window.Playground.create(pgEl);

    const list = document.createElement("ul");
    list.className = "exercise__checks";
    list.setAttribute("aria-label", "Critères de réussite");
    const items = checks.map((c) => {
      const li = document.createElement("li");
      // Le résultat est aussi écrit en texte (masqué à l'écran) : il ne repose pas sur la couleur ni sur l'icône
      const state = document.createElement("span");
      state.className = "visually-hidden";
      li.append(state, c.label);
      list.append(li);
      return li;
    });

    const footer = document.createElement("div");
    footer.className = "exercise__footer";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn--primary";
    btn.textContent = "Vérifier";
    const msg = document.createElement("span");
    msg.className = "exercise__msg";
    msg.setAttribute("role", "status");
    footer.append(btn, msg);

    pgEl.after(list, footer);

    if (window.R102.progress.isDone(id)) root.classList.add("is-done");

    let live = pg.edited;

    const makeCtx = (doc, win) => ({
      doc, win, pg,
      $: (s) => doc.querySelector(s),
      $$: (s) => [...doc.querySelectorAll(s)],
      css: (el, prop) => (el ? win.getComputedStyle(el).getPropertyValue(prop) : ""),
      code: pg.code()
    });

    let runId = 0;
    async function run(announce) {
      const doc = pg.doc;
      const win = pg.win;
      if (!doc || !doc.body) {
        if (announce) { msg.textContent = "L'aperçu n'est pas encore prêt, réessaie dans un instant."; msg.className = "exercise__msg"; }
        return;
      }
      const current = ++runId;
      const ctx = makeCtx(doc, win);
      // Critères à une largeur donnée : rendu dans une iframe hors écran
      // Sans largeur précisée, on valide sur une largeur de bureau fixe : l'aperçu visible
      // peut être étroit (petit écran) et fausser les mesures de mise en page.
      const widths = [...new Set(checks.map((c) => c.width || REF_WIDTH))];
      const frames = {};
      await Promise.all(widths.map((w) => renderAt(pg.iframe.srcdoc, w).then((f) => (frames[w] = f))));
      if (current !== runId) { Object.values(frames).forEach((f) => f.remove()); return; }
      let passed = 0;
      checks.forEach((c, i) => {
        let ok = false;
        const f = frames[c.width || REF_WIDTH];
        try { ok = !!c.test(f && f.contentDocument && f.contentDocument.body ? makeCtx(f.contentDocument, f.contentWindow) : ctx); } catch (e) { ok = false; }
        items[i].classList.toggle("pass", ok);
        items[i].classList.toggle("fail", !ok);
        items[i].firstChild.textContent = ok ? "Validé : " : "Non validé : ";
        if (ok) passed++;
      });
      Object.values(frames).forEach((f) => f.remove());
      const all = passed === checks.length;
      if (all) {
        msg.textContent = "Tous les critères sont validés.";
        msg.className = "exercise__msg ok";
        root.classList.add("is-done");
        window.R102.progress.markDone(id);
      } else if (announce) {
        msg.textContent = `${passed} / ${checks.length} critères validés.`;
        msg.className = "exercise__msg";
      } else {
        msg.textContent = `${passed} / ${checks.length}`;
        msg.className = "exercise__msg";
      }
    }

    pg.onRender(() => {
      if (!live && pg.edited) live = true;
      if (live) run(false);
    });
    btn.addEventListener("click", () => { live = true; run(true); });
  }

  // Indices progressifs : un clic révèle l'indice suivant, jamais tous d'un coup
  function initHints(box) {
    const items = [...box.querySelectorAll(".hints__list > li")];
    const btn = box.querySelector("[data-hint-next]");
    const left = box.querySelector("[data-hint-left]");
    let shown = 0;
    btn.addEventListener("click", () => {
      if (shown >= items.length) return;
      items[shown].hidden = false;
      shown++;
      const remaining = items.length - shown;
      left.textContent = String(remaining);
      if (remaining === 0) { btn.disabled = true; btn.textContent = "Plus d'indice : tu peux ouvrir la correction"; }
      else btn.lastChild.textContent = remaining > 1 ? " restants)" : " restant)";
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-hints]").forEach(initHints);
    document.querySelectorAll("[data-exercise]").forEach(init);
  });
})();
