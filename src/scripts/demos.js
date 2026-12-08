/* ==========================================================================
   demos.js — démonstrations interactives
   Chaque démo est un élément [data-demo="nom"] ; la fonction DEMOS[nom]
   construit son interface à l'intérieur.
   ========================================================================== */
(function () {
  "use strict";

  // ---------- Utilitaires DOM ----------
  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k === "html") el.innerHTML = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) el.setAttribute(k, v === true ? "" : v);
    });
    children.flat().forEach((c) => c != null && el.append(c));
    return el;
  }
  let uid = 0;
  const nextId = (p) => `${p}-${++uid}`;

  // Contrôle étiqueté : select, range, text, color, number
  function control(label, input, out) {
    const id = input.id || (input.id = nextId("ctl"));
    const wrap = h("div", { class: "control" });
    const lab = h("label", { for: id }, h("span", { text: label }));
    wrap.append(lab, input);
    if (out) wrap.append(out);
    return wrap;
  }
  function select(options, value) {
    const s = h("select");
    options.forEach((o) => s.append(h("option", { value: o, text: o })));
    s.value = value ?? options[0];
    return s;
  }
  function range(min, max, value, step) {
    return h("input", { type: "range", min, max, value, step: step || 1 });
  }
  const escapeHtml = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  const DEMOS = {};

  /* ===================== M1 — Requête HTTP ===================== */
  DEMOS.http = (root) => {
    const routes = {
      "/": { status: "200 OK", type: "text/html; charset=utf-8", body: "<!DOCTYPE html>\n<html lang=\"fr\">\n  <head><title>Accueil</title>…" },
      "/css/styles.css": { status: "200 OK", type: "text/css", body: "body {\n  font-family: sans-serif;\n}…" },
      "/img/logo.png": { status: "200 OK", type: "image/png", body: "‰PNG… (données binaires)" },
      "/page-qui-nexiste-pas": { status: "404 Not Found", type: "text/html", body: "<h1>Page introuvable</h1>" },
      "/admin": { status: "403 Forbidden", type: "text/html", body: "<h1>Accès refusé</h1>" },
      "/ancienne-page": { status: "301 Moved Permanently", type: "—", body: "(pas de corps : le navigateur suit l'en-tête Location)", extra: "Location: /nouvelle-page\n" }
    };
    const pathSel = select(Object.keys(routes));
    const methodSel = select(["GET", "POST"]);
    const sendBtn = h("button", { type: "button", class: "btn btn--primary", text: "Envoyer la requête" });
    const packet = h("span", { class: "http-packet", "aria-hidden": "true" });
    const reqPre = h("pre", { class: "code-out" });
    const resPre = h("pre", { class: "code-out" });
    const live = h("p", { class: "visually-hidden", role: "status" });

    root.append(
      h("div", { class: "controls" }, control("Méthode", methodSel), control("Ressource demandée", pathSel)),
      sendBtn,
      h("div", { class: "http-lanes" },
        h("div", { class: "http-node" }, "Client", h("span", { text: "navigateur" })),
        h("div", { class: "http-wire" }, packet),
        h("div", { class: "http-node" }, "Serveur", h("span", { text: "Apache, nginx…" }))
      ),
      h("div", { class: "http-log" },
        h("div", {}, h("h3", { text: "Requête (client → serveur)" }), reqPre),
        h("div", {}, h("h3", { text: "Réponse (serveur → client)" }), resPre)
      ),
      live
    );

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    sendBtn.addEventListener("click", () => {
      const path = pathSel.value;
      const method = methodSel.value;
      const r = routes[path];
      reqPre.textContent = `${method} ${path} HTTP/2\nHost: www.mon-site.fr\nUser-Agent: Mozilla/5.0 (…)\nAccept: ${r.type === "text/css" ? "text/css" : r.type.startsWith("image") ? "image/*" : "text/html"}${method === "POST" ? "\nContent-Type: application/x-www-form-urlencoded\n\nnom=Ada&message=Bonjour" : ""}`;
      resPre.textContent = "…";
      sendBtn.disabled = true;
      packet.className = "http-packet";
      packet.textContent = method;
      void packet.offsetWidth;
      packet.classList.add("go-right");
      setTimeout(() => {
        packet.className = "http-packet";
        packet.textContent = r.status.split(" ")[0];
        void packet.offsetWidth;
        packet.classList.add("go-left");
        setTimeout(() => {
          resPre.textContent = `HTTP/2 ${r.status}\nContent-Type: ${r.type}\n${r.extra || ""}Date: ${new Date().toUTCString()}\n\n${r.body}`;
          live.textContent = `Réponse reçue : ${r.status}`;
          sendBtn.disabled = false;
        }, reduce ? 0 : 1000);
      }, reduce ? 0 : 1100);
    });
  };

  /* ===================== M1 — Chargement d'une page ===================== */
  DEMOS["page-load"] = (root) => {
    // start/dur en ms (échelle fictive), dep = index de l'étape qui la déclenche
    const steps = [
      { name: "DNS", label: "Résolution DNS", start: 0, dur: 60, cls: "dns", who: "client ⇄ serveur DNS",
        text: "Le navigateur ne connaît que le nom <code>www.mon-site.fr</code>. Il demande au DNS l'adresse IP correspondante.",
        code: "Question : www.mon-site.fr ?\nRéponse  : 93.184.216.34" },
      { name: "TCP + TLS", label: "Connexion (TCP + TLS)", start: 60, dur: 90, cls: "conn", who: "client ⇄ serveur",
        text: "Le navigateur ouvre une connexion avec l'IP trouvée (port 443) et la chiffre (HTTPS).",
        code: "SYN → SYN-ACK → ACK\nTLS : certificat vérifié, clés échangées" },
      { name: "GET /", label: "GET /", start: 150, dur: 110, cls: "html", who: "client → serveur",
        text: "Il demande la page d'accueil. Le serveur renvoie le HTML : c'est le <strong>seul</strong> fichier connu au départ.",
        code: "GET / HTTP/2\nHost: www.mon-site.fr\n\n← 200 OK  text/html (4 Ko)" },
      { name: "Lecture du HTML", label: "Analyse du HTML (parsing)", start: 260, dur: 30, cls: "parse", who: "navigateur",
        text: "Il lit le HTML de haut en bas, construit le DOM et <strong>découvre</strong> les autres fichiers à télécharger : CSS, image, script.",
        code: "<link rel=\"stylesheet\" href=\"css/style.css\">\n<img src=\"img/logo.png\">\n<script src=\"js/main.js\" defer></script>" },
      { name: "GET style.css", label: "GET /css/style.css", start: 290, dur: 80, cls: "css", who: "client → serveur",
        text: "Les fichiers découverts sont demandés <strong>en parallèle</strong>, chacun avec sa propre requête GET.",
        code: "GET /css/style.css HTTP/2\n← 200 OK  text/css (12 Ko)" },
      { name: "GET logo.png", label: "GET /img/logo.png", start: 290, dur: 130, cls: "img", who: "client → serveur",
        text: "L'image est plus lourde : elle arrive plus tard, sans bloquer le reste.",
        code: "GET /img/logo.png HTTP/2\n← 200 OK  image/png (48 Ko)" },
      { name: "GET main.js", label: "GET /js/main.js", start: 290, dur: 100, cls: "js", who: "client → serveur",
        text: "Le script est téléchargé, puis exécuté (avec <code>defer</code>, une fois le HTML analysé).",
        code: "GET /js/main.js HTTP/2\n← 200 OK  text/javascript (20 Ko)" },
      { name: "Affichage", label: "Rendu : CSS appliqué + mise en page + pixels", start: 420, dur: 40, cls: "paint", who: "navigateur",
        text: "Le DOM et le CSSOM sont combinés, le navigateur calcule la mise en page puis peint la page. La page est visible !",
        code: "DOM + CSS → arbre de rendu → layout → paint" }
    ];
    const total = 470;
    let current = -1;
    let timer = null;

    const nextBtn = h("button", { type: "button", class: "btn btn--primary", text: "Étape suivante" });
    const playBtn = h("button", { type: "button", class: "btn", text: "Lecture automatique" });
    const resetBtn = h("button", { type: "button", class: "btn", text: "Recommencer" });
    const info = h("div", { class: "pl-info", "aria-live": "polite" });
    const rows = steps.map((s) => {
      const bar = h("span", { class: `pl-bar pl-bar--${s.cls}`, style: `left:${(s.start / total) * 100}%;width:${(s.dur / total) * 100}%` });
      return h("li", { class: "pl-row" }, h("span", { class: "pl-label", text: s.label }), h("span", { class: "pl-track" }, bar));
    });
    const water = h("ol", { class: "pl-water", "aria-label": "Chronologie du chargement" }, rows);

    root.append(
      h("div", { class: "controls" }, nextBtn, playBtn, resetBtn),
      water,
      info
    );

    function show() {
      rows.forEach((r, i) => {
        r.classList.toggle("is-done", i <= current);
        r.classList.toggle("is-current", i === current);
      });
      info.replaceChildren();
      if (current < 0) {
        info.append(h("p", { text: "Tu tapes www.mon-site.fr dans la barre d'adresse et tu appuies sur Entrée. Clique sur « Étape suivante »." }));
      } else {
        const s = steps[current];
        info.append(
          h("h3", { text: `${current + 1}. ${s.name} — ${s.who}` }),
          h("p", { html: s.text }),
          h("pre", { class: "code-out", text: s.code })
        );
      }
      const end = current >= steps.length - 1;
      nextBtn.disabled = end;
      if (end) stop();
    }
    function advance() { if (current < steps.length - 1) { current++; show(); } }
    function stop() { clearInterval(timer); timer = null; playBtn.textContent = "Lecture automatique"; }
    nextBtn.addEventListener("click", () => { stop(); advance(); });
    playBtn.addEventListener("click", () => {
      if (timer) return stop();
      if (current >= steps.length - 1) current = -1;
      playBtn.textContent = "Pause";
      advance();
      timer = setInterval(advance, 1800);
    });
    resetBtn.addEventListener("click", () => { stop(); current = -1; show(); });
    show();
  };

  /* ===================== M2 — Arbre DOM ===================== */
  DEMOS["dom-tree"] = (root) => {
    const start = root.querySelector("script[type='text/plain']");
    const initial = start ? start.textContent.trim() : "<body>\n  <h1>Titre</h1>\n  <p>Un <a href=\"#\">lien</a></p>\n</body>";
    if (start) start.remove();
    const ta = h("textarea", { class: "code", rows: 8, spellcheck: "false", "aria-label": "Code HTML à analyser" });
    ta.value = initial;
    const showText = h("input", { type: "checkbox", checked: true, id: nextId("cb") });
    const out = h("div", { class: "stage", "aria-live": "polite" });
    root.append(
      ta,
      h("p", {}, h("label", { for: showText.id }, showText, " Afficher les nœuds texte et les commentaires")),
      out
    );

    function nodeLi(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        const t = node.textContent.replace(/\s+/g, " ").trim();
        if (!t || !showText.checked) return null;
        return h("li", {}, h("span", { class: "dom-node dom-node--text", text: `"${t.length > 40 ? t.slice(0, 40) + "…" : t}"` }));
      }
      if (node.nodeType === Node.COMMENT_NODE) {
        if (!showText.checked) return null;
        const c = node.textContent.trim();
        return h("li", {}, h("span", { class: "dom-node dom-node--comment", text: `<!-- ${c.length > 36 ? c.slice(0, 36) + "…" : c} -->` }));
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return null;
      const label = h("span", { class: "dom-node dom-node--el" }, node.tagName.toLowerCase());
      [...node.attributes].forEach((a) => label.append(h("span", { class: "attr", text: ` ${a.name}="${a.value}"` })));
      const li = h("li", {}, label);
      const kids = [...node.childNodes].map(nodeLi).filter(Boolean);
      if (kids.length) li.append(h("ul", {}, kids));
      return li;
    }
    function render() {
      const doc = new DOMParser().parseFromString(ta.value, "text/html");
      out.textContent = "";
      out.append(h("ul", { class: "dom-tree" }, nodeLi(doc.documentElement)));
    }
    ta.addEventListener("input", render);
    showText.addEventListener("change", render);
    render();
  };

  /* ===================== M4 — Testeur de sélecteurs ===================== */
  DEMOS.selectors = (root) => {
    const sample = `<div id="page">
  <h1 class="titre">Du texte…</h1>
  <p class="intro">
    <a href="url" lang="fr">lien 1</a>
  </p>
  <a href="url2">lien 2</a>
  <img title="truc" src="a.png">
  <img src="b.png">
</div>
<p class="titre">Un paragraphe</p>
<a href="url3">un autre lien</a>`;
    const input = h("input", { type: "text", value: "#page > a", spellcheck: "false", autocomplete: "off" });
    const presets = ["h1", ".titre", "h1.titre", "#page", "#page a", "#page > a", "h1 + p", "img[title]", "a[lang='fr']", "p a", "*"];
    const pre = h("pre", { class: "sel-sample" });
    const count = h("p", { role: "status" });
    const chips = h("p", {}, "Essayer : ", ...presets.map((p) => h("button", { type: "button", class: "btn btn--sm", text: p, onclick: () => { input.value = p; run(); } })), "");
    root.append(control("Sélecteur CSS", input), chips, count, pre);

    // On parse l'exemple, on marque les éléments sélectionnés, puis on ré-affiche le code source
    function run() {
      const doc = new DOMParser().parseFromString(`<body>${sample}</body>`, "text/html");
      let matches = [];
      let error = false;
      try { matches = [...doc.body.querySelectorAll(input.value)]; } catch (e) { error = true; }
      matches.forEach((el, i) => el.setAttribute("data-m", i));
      const lines = [];
      const ser = (node, depth) => {
        const pad = "  ".repeat(depth);
        [...node.childNodes].forEach((n) => {
          if (n.nodeType === 3) { const t = n.textContent.trim(); if (t) lines.push(pad + escapeHtml(t)); return; }
          if (n.nodeType !== 1) return;
          const m = n.hasAttribute("data-m");
          n.removeAttribute("data-m");
          const attrs = [...n.attributes].map((a) => ` ${a.name}="${escapeHtml(a.value)}"`).join("");
          const tag = n.tagName.toLowerCase();
          const open = `&lt;${tag}${attrs}&gt;`;
          const voidEl = ["img", "br", "input", "meta", "link"].includes(tag);
          const onlyText = n.children.length === 0 && n.textContent.trim();
          if (voidEl) lines.push(pad + (m ? `<span class="hl">${open}</span>` : open));
          else if (onlyText) { const s = `${open}${escapeHtml(n.textContent.trim())}&lt;/${tag}&gt;`; lines.push(pad + (m ? `<span class="hl">${s}</span>` : s)); }
          else {
            lines.push(pad + (m ? `<span class="hl">${open}</span>` : open));
            ser(n, depth + 1);
            lines.push(pad + (m ? `<span class="hl">&lt;/${tag}&gt;</span>` : `&lt;/${tag}&gt;`));
          }
        });
      };
      ser(doc.body, 0);
      pre.innerHTML = lines.join("\n");
      count.innerHTML = error
        ? "<strong>Sélecteur invalide</strong> — vérifie la syntaxe."
        : `<span class="sel-count">${matches.length}</span> élément${matches.length > 1 ? "s" : ""} sélectionné${matches.length > 1 ? "s" : ""}.`;
    }
    input.addEventListener("input", run);
    run();
  };

  /* ===================== M4 — Spécificité ===================== */
  DEMOS.specificity = (root) => {
    const input = h("input", { type: "text", value: "#page .menu a:hover", spellcheck: "false" });
    const out = h("div", { class: "units-out", "aria-live": "polite" });
    root.append(control("Sélecteur", input), out);
    function calc(sel) {
      let a = 0, b = 0, c = 0;
      let s = sel.replace(/::?(before|after|first-line|first-letter)\b/g, () => { c++; return ""; });
      s = s.replace(/:(not|is|where|has)\(([^)]*)\)/g, (m, fn, inner) => {
        if (fn === "where") return "";
        const r = calc(inner);
        a += r[0]; b += r[1]; c += r[2];
        return "";
      });
      s = s.replace(/\[[^\]]*\]/g, () => { b++; return ""; });
      s = s.replace(/#[\w-]+/g, () => { a++; return ""; });
      s = s.replace(/::[\w-]+/g, () => { c++; return ""; });
      s = s.replace(/\.[\w-]+/g, () => { b++; return ""; });
      s = s.replace(/:[\w-]+(\([^)]*\))?/g, () => { b++; return ""; });
      (s.match(/(^|[\s>+~(])([a-zA-Z][\w-]*)/g) || []).forEach(() => c++);
      return [a, b, c];
    }
    function run() {
      const [a, b, c] = calc(input.value);
      out.innerHTML = `<div><strong>${a}</strong>id</div><div><strong>${b}</strong>classes, attributs, pseudo-classes</div><div><strong>${c}</strong>balises, pseudo-éléments</div><div><strong>(${a}, ${b}, ${c})</strong>spécificité</div>`;
    }
    input.addEventListener("input", run);
    run();
  };

  /* ===================== M4 — Couleurs ===================== */
  DEMOS.colors = (root) => {
    const r = range(0, 255, 11), g = range(0, 255, 87), b = range(0, 255, 208), a = range(0, 1, 1, 0.05);
    const outs = [r, g, b, a].map(() => h("output"));
    const picker = h("input", { type: "color", value: "#0b57d0" });
    const swatch = h("div", { class: "stage", style: "height:6rem;background-image:repeating-conic-gradient(#ccc 0 25%, #fff 0 50%);background-size:16px 16px;padding:0" });
    const fill = h("div", { style: "height:100%" });
    swatch.append(fill);
    const code = h("pre", { class: "code-out" });
    root.append(
      h("div", { class: "controls" },
        control("Rouge (R)", r, outs[0]), control("Vert (V)", g, outs[1]), control("Bleu (B)", b, outs[2]),
        control("Opacité (alpha)", a, outs[3]), control("Ou choisir", picker)
      ),
      swatch, code
    );
    function run() {
      const c = { r: +r.value, g: +g.value, b: +b.value };
      outs.forEach((o, i) => (o.textContent = [r, g, b, a][i].value));
      const hex = window.R102.color.toHex(c);
      fill.style.background = `rgba(${c.r}, ${c.g}, ${c.b}, ${a.value})`;
      picker.value = hex;
      code.textContent = `color: ${hex};\ncolor: rgb(${c.r}, ${c.g}, ${c.b});\ncolor: rgba(${c.r}, ${c.g}, ${c.b}, ${a.value});`;
    }
    [r, g, b, a].forEach((el) => el.addEventListener("input", run));
    picker.addEventListener("input", () => {
      const c = window.R102.color.fromHex(picker.value);
      r.value = c.r; g.value = c.g; b.value = c.b;
      run();
    });
    run();
  };

  /* ===================== M4 — Ombres ===================== */
  DEMOS.shadow = (root) => {
    const x = range(-30, 30, 5), y = range(-30, 30, 5), blur = range(0, 40, 8), spread = range(-10, 20, 0);
    const col = h("input", { type: "color", value: "#888888" });
    const inset = h("input", { type: "checkbox", id: nextId("cb") });
    const outs = [x, y, blur, spread].map(() => h("output"));
    const box = h("div", { style: "width:10rem;height:6rem;margin:1.5rem auto;background:#fff;border-radius:10px;display:grid;place-items:center;color:#333;font-weight:700", text: "box-shadow" });
    const stage = h("div", { class: "stage" }, box);
    const code = h("pre", { class: "code-out" });
    root.append(
      h("div", { class: "controls" },
        control("Décalage horizontal", x, outs[0]), control("Décalage vertical", y, outs[1]),
        control("Flou", blur, outs[2]), control("Étendue", spread, outs[3]), control("Couleur", col),
        h("div", { class: "control" }, h("label", { for: inset.id }, inset, " inset (ombre intérieure)"))
      ),
      stage, code
    );
    function run() {
      [x, y, blur, spread].forEach((el, i) => (outs[i].textContent = el.value + "px"));
      const v = `${inset.checked ? "inset " : ""}${x.value}px ${y.value}px ${blur.value}px ${spread.value}px ${col.value}`;
      box.style.boxShadow = v;
      code.textContent = `box-shadow: ${v};`;
    }
    [x, y, blur, spread, col, inset].forEach((el) => el.addEventListener("input", run));
    run();
  };

  /* ===================== M5 — Box model ===================== */
  DEMOS["box-model"] = (root) => {
    const w = range(60, 300, 165), p = range(0, 60, 35), bd = range(0, 20, 3), m = range(0, 50, 20);
    const sizing = select(["content-box", "border-box"]);
    const outs = [w, p, bd, m].map(() => h("output"));
    const content = h("div", { class: "bm-content" });
    const padding = h("div", { class: "bm-padding" }, content);
    const border = h("div", { class: "bm-border" }, padding);
    const margin = h("div", { class: "bm-margin" }, border);
    const result = h("p", { role: "status" });
    const code = h("pre", { class: "code-out" });
    root.append(
      h("div", { class: "controls" },
        control("width", w, outs[0]), control("padding", p, outs[1]), control("border", bd, outs[2]), control("margin", m, outs[3]),
        control("box-sizing", sizing)
      ),
      h("p", { class: "bm-legend", "aria-hidden": "true" },
        h("span", { style: "--c:var(--bx-margin)", text: "margin" }), h("span", { style: "--c:var(--bx-border)", text: "border" }),
        h("span", { style: "--c:var(--bx-padding)", text: "padding" }), h("span", { style: "--c:var(--bx-content)", text: "contenu" })),
      h("div", { class: "stage bm-stage" }, margin),
      result, code
    );
    function run() {
      const W = +w.value, P = +p.value, B = +bd.value, M = +m.value;
      [w, p, bd, m].forEach((el, i) => (outs[i].textContent = el.value + "px"));
      const cw = sizing.value === "border-box" ? Math.max(0, W - 2 * P - 2 * B) : W;
      margin.style.padding = M + "px";
      border.style.padding = B + "px";
      padding.style.padding = P + "px";
      content.style.width = cw + "px";
      content.textContent = `${cw} px`;
      const total = cw + 2 * P + 2 * B;
      result.innerHTML = sizing.value === "content-box"
        ? `Largeur occupée = ${W} (width) + 2×${P} (padding) + 2×${B} (border) = <strong>${total} px</strong> (+ 2×${M} px de margin autour).`
        : `Avec <code>border-box</code>, width inclut padding et border : largeur occupée = <strong>${total} px</strong>, il reste ${cw} px pour le contenu.`;
      code.textContent = `.boite {\n  box-sizing: ${sizing.value};\n  width: ${W}px;\n  padding: ${P}px;\n  border: ${B}px solid;\n  margin: ${M}px;\n}`;
    }
    [w, p, bd, m, sizing].forEach((el) => el.addEventListener("input", run));
    run();
  };

  /* ===================== M5 — Position ===================== */
  DEMOS.position = (root) => {
    const pos = select(["static", "relative", "absolute", "fixed", "sticky"]);
    const top = range(0, 120, 20), left = range(0, 200, 30);
    const parentRel = h("input", { type: "checkbox", id: nextId("cb"), checked: true });
    const outs = [top, left].map(() => h("output"));
    const target = h("div", { class: "blk blk--target", text: "Élément ciblé" });
    const parent = h("div", { class: "blk", style: "padding:1rem;background:var(--accent-soft)" },
      h("div", { class: "blk", text: "Bloc 1" }), target, h("div", { class: "blk", text: "Bloc 3" }));
    const stage = h("div", { class: "pos-stage", tabindex: "0", "aria-label": "Zone de démonstration (défilable)" },
      h("div", { class: "blk", text: "En-tête" }), parent, h("div", { class: "filler", text: "↓ Fais défiler cette zone pour observer fixed et sticky…" }));
    const explain = h("p", { role: "status" });
    const code = h("pre", { class: "code-out" });
    root.append(
      h("div", { class: "controls" }, control("position", pos), control("top", top, outs[0]), control("left", left, outs[1]),
        h("div", { class: "control" }, h("label", { for: parentRel.id }, parentRel, " Parent en position: relative"))),
      stage, explain, code
    );
    const texts = {
      static: "Valeur par défaut : l'élément suit le flux, top et left sont ignorés.",
      relative: "Décalé par rapport à sa position normale. Sa place d'origine reste réservée (le bloc 3 ne bouge pas).",
      absolute: "Sorti du flux (le bloc 3 remonte). Positionné par rapport au premier ancêtre positionné — sinon par rapport à la page.",
      fixed: "Sorti du flux, positionné par rapport à la fenêtre : il ne bouge pas au défilement. (Dans cette démo, la zone grise joue le rôle de la fenêtre grâce à une astuce CSS.)",
      sticky: "Se comporte comme relative jusqu'à ce que le défilement atteigne top, puis « colle » comme fixed. Fais défiler la zone !"
    };
    function run() {
      outs[0].textContent = top.value + "px";
      outs[1].textContent = left.value + "px";
      // fixed est simulé : un ancêtre avec transform devient le référentiel de fixed
      stage.style.transform = pos.value === "fixed" ? "translateZ(0)" : "";
      parent.style.position = parentRel.checked ? "relative" : "static";
      target.style.position = pos.value;
      target.style.top = top.value + "px";
      target.style.left = pos.value === "sticky" ? "" : left.value + "px";
      explain.textContent = texts[pos.value];
      code.textContent = `.parent { position: ${parentRel.checked ? "relative" : "static"}; }\n.cible {\n  position: ${pos.value};\n  top: ${top.value}px;${pos.value === "sticky" ? "" : `\n  left: ${left.value}px;`}\n}`;
    }
    [pos, top, left, parentRel].forEach((el) => el.addEventListener("input", run));
    run();
  };

  /* ===================== M5 — Flexbox ===================== */
  DEMOS.flexbox = (root) => {
    const props = {
      "flex-direction": ["row", "row-reverse", "column", "column-reverse"],
      "justify-content": ["flex-start", "center", "flex-end", "space-between", "space-around", "space-evenly"],
      "align-items": ["stretch", "flex-start", "center", "flex-end", "baseline"],
      "flex-wrap": ["nowrap", "wrap"],
      "align-content": ["normal", "flex-start", "center", "flex-end", "space-between", "stretch"]
    };
    const sels = {};
    const controls = h("div", { class: "controls" });
    Object.entries(props).forEach(([k, v]) => { sels[k] = select(v); controls.append(control(k, sels[k])); });
    const gap = range(0, 40, 8);
    const gapOut = h("output");
    const count = range(1, 12, 4);
    const countOut = h("output");
    controls.append(control("gap", gap, gapOut), control("Nombre d'éléments", count, countOut));

    const stage = h("div", { class: "flex-stage" });
    const childBox = h("fieldset", { class: "card", style: "margin-bottom:1rem" },
      h("legend", { text: "Élément sélectionné" }));
    const grow = range(0, 4, 0);
    const growOut = h("output");
    const alignSelf = select(["auto", "flex-start", "center", "flex-end", "stretch"]);
    const order = range(-2, 5, 0);
    const orderOut = h("output");
    const childControls = h("div", { class: "controls" }, control("flex-grow", grow, growOut), control("align-self", alignSelf), control("order", order, orderOut));
    const hint = h("p", { text: "Clique sur un élément de la zone pour le sélectionner." });
    childBox.append(hint, childControls);
    const code = h("pre", { class: "code-out" });
    root.append(controls, stage, childBox, code);

    const childState = [];
    let selected = 0;
    function build() {
      const n = +count.value;
      while (childState.length < n) childState.push({ grow: 0, self: "auto", order: 0 });
      stage.textContent = "";
      for (let i = 0; i < n; i++) {
        const it = h("button", { type: "button", class: "flex-item" + (i === selected ? " is-selected" : ""), text: String(i + 1), "aria-pressed": String(i === selected) });
        it.addEventListener("click", () => { selected = i; syncChildControls(); build(); });
        stage.append(it);
      }
      apply();
    }
    function syncChildControls() {
      const s = childState[selected];
      grow.value = s.grow; alignSelf.value = s.self; order.value = s.order;
      hint.textContent = `Élément n°${selected + 1}`;
    }
    function apply() {
      stage.style.display = "flex";
      Object.keys(props).forEach((k) => (stage.style[k.replace(/-(\w)/g, (_, c) => c.toUpperCase())] = sels[k].value));
      stage.style.gap = gap.value + "px";
      gapOut.textContent = gap.value + "px";
      countOut.textContent = count.value;
      growOut.textContent = grow.value;
      orderOut.textContent = order.value;
      [...stage.children].forEach((el, i) => {
        const s = childState[i];
        el.style.flexGrow = s.grow;
        el.style.alignSelf = s.self;
        el.style.order = s.order;
      });
      const parentCss = Object.keys(props).filter((k) => sels[k].selectedIndex !== 0).map((k) => `  ${k}: ${sels[k].value};`);
      if (+gap.value) parentCss.push(`  gap: ${gap.value}px;`);
      let out = `.conteneur {\n  display: flex;\n${parentCss.join("\n")}${parentCss.length ? "\n" : ""}}`;
      childState.slice(0, +count.value).forEach((s, i) => {
        const l = [];
        if (s.grow) l.push(`  flex-grow: ${s.grow};`);
        if (s.self !== "auto") l.push(`  align-self: ${s.self};`);
        if (s.order) l.push(`  order: ${s.order};`);
        if (l.length) out += `\n.item:nth-child(${i + 1}) {\n${l.join("\n")}\n}`;
      });
      code.textContent = out;
    }
    [...Object.values(sels), gap].forEach((el) => el.addEventListener("input", apply));
    count.addEventListener("input", () => { if (selected >= +count.value) selected = 0; build(); });
    grow.addEventListener("input", () => { childState[selected].grow = +grow.value; apply(); });
    alignSelf.addEventListener("input", () => { childState[selected].self = alignSelf.value; apply(); });
    order.addEventListener("input", () => { childState[selected].order = +order.value; apply(); });
    build();
    syncChildControls();
  };

  /* ===================== M5 — Grid ===================== */
  DEMOS.grid = (root) => {
    const cols = h("input", { type: "text", value: "repeat(3, 1fr)", spellcheck: "false" });
    const rows = h("input", { type: "text", value: "minmax(60px, auto)", spellcheck: "false" });
    const gap = range(0, 30, 10);
    const gapOut = h("output");
    const presets = {
      "Exemple du cours": { cols: "repeat(3, 1fr)", rows: "minmax(60px, auto)", items: [["1 / 3", "1"], ["2 / 4", "1 / 3"], ["1", "2 / 5"], ["3", "3"], ["2", "4"], ["3", "4"]] },
      "Grille simple": { cols: "repeat(3, 1fr)", rows: "minmax(60px, auto)", items: [["auto", "auto"], ["auto", "auto"], ["auto", "auto"], ["auto", "auto"], ["auto", "auto"], ["auto", "auto"]] },
      "Sidebar + contenu": { cols: "200px 1fr", rows: "auto", items: [["1 / 3", "1"], ["1", "2"], ["2", "2"], ["1 / 3", "3"], ["auto", "auto"], ["auto", "auto"]] },
      "Auto-fill responsive": { cols: "repeat(auto-fill, minmax(120px, 1fr))", rows: "80px", items: [["auto", "auto"], ["auto", "auto"], ["auto", "auto"], ["auto", "auto"], ["auto", "auto"], ["auto", "auto"]] }
    };
    const preset = select(Object.keys(presets));
    const stage = h("div", { class: "grid-stage" });
    const names = ["Un", "Deux", "Trois", "Quatre", "Cinq", "Six"];
    let items = presets["Exemple du cours"].items.map((x) => [...x]);
    let selected = 0;
    const gc = h("input", { type: "text", spellcheck: "false" });
    const gr = h("input", { type: "text", spellcheck: "false" });
    const childLegend = h("legend");
    const childBox = h("fieldset", { class: "card", style: "margin-bottom:1rem" }, childLegend, h("div", { class: "controls" }, control("grid-column", gc), control("grid-row", gr)));
    const code = h("pre", { class: "code-out" });
    root.append(
      h("div", { class: "controls" }, control("Modèle", preset), control("grid-template-columns", cols), control("grid-auto-rows", rows), control("gap", gap, gapOut)),
      stage, childBox, code
    );
    function build() {
      stage.textContent = "";
      items.forEach((it, i) => {
        const b = h("button", { type: "button", class: "grid-item" + (i === selected ? " is-selected" : ""), text: names[i], "aria-pressed": String(i === selected) });
        b.style.background = `hsl(${270 + i * 25} 55% 34%)`;
        b.addEventListener("click", () => { selected = i; build(); });
        stage.append(b);
      });
      childLegend.textContent = `Élément .${["one", "two", "three", "four", "five", "six"][selected]} (« ${names[selected]} »)`;
      gc.value = items[selected][0];
      gr.value = items[selected][1];
      apply();
    }
    function apply() {
      stage.style.display = "grid";
      stage.style.gridTemplateColumns = cols.value;
      stage.style.gridAutoRows = rows.value;
      stage.style.gap = gap.value + "px";
      gapOut.textContent = gap.value + "px";
      [...stage.children].forEach((el, i) => { el.style.gridColumn = items[i][0]; el.style.gridRow = items[i][1]; });
      const cls = ["one", "two", "three", "four", "five", "six"];
      code.textContent = `.wrapper {\n  display: grid;\n  grid-template-columns: ${cols.value};\n  gap: ${gap.value}px;\n  grid-auto-rows: ${rows.value};\n}\n` +
        items.map((it, i) => (it[0] === "auto" && it[1] === "auto" ? "" : `.${cls[i]} { grid-column: ${it[0]}; grid-row: ${it[1]}; }`)).filter(Boolean).join("\n");
    }
    preset.addEventListener("input", () => {
      const p = presets[preset.value];
      cols.value = p.cols; rows.value = p.rows;
      items = p.items.map((x) => [...x]);
      build();
    });
    [cols, rows, gap].forEach((el) => el.addEventListener("input", apply));
    gc.addEventListener("input", () => { items[selected][0] = gc.value || "auto"; apply(); });
    gr.addEventListener("input", () => { items[selected][1] = gr.value || "auto"; apply(); });
    build();
  };

  /* ===================== M7 — Grille Bootstrap simulée ===================== */
  DEMOS["bs-grid"] = (root) => {
    const bps = [["xs", 0], ["sm", 576], ["md", 768], ["lg", 992], ["xl", 1200], ["xxl", 1400]];
    const width = range(320, 1500, 800, 10);
    const wOut = h("output");
    const classes = h("input", { type: "text", value: "col-12 col-md-6 col-lg-4", spellcheck: "false" });
    const count = range(1, 6, 3);
    const countOut = h("output");
    const bar = h("div", { class: "bp-bar", "aria-hidden": "true" }, bps.map(([n, v]) => h("span", { text: `${n} ≥${v}` })));
    const ruler = h("div", { class: "bs-ruler", "aria-hidden": "true" }, Array.from({ length: 12 }, (_, i) => h("span", { text: i + 1 })));
    const row = h("div", { class: "bs-row" });
    const frame = h("div", { style: "margin:0 auto;transition:width .2s" }, ruler, row);
    const status = h("p", { role: "status" });
    root.append(
      h("div", { class: "controls" }, control("Largeur d'écran simulée", width, wOut), control("Classes de chaque colonne", classes), control("Nombre de colonnes", count, countOut)),
      bar, h("div", { class: "stage", style: "overflow-x:auto" }, frame), status
    );
    function run() {
      const W = +width.value;
      wOut.textContent = W + "px";
      countOut.textContent = count.value;
      let active = 0;
      bps.forEach(([, v], i) => { if (W >= v) active = i; });
      [...bar.children].forEach((s, i) => s.classList.toggle("is-active", i === active));
      // Pour chaque breakpoint ≤ actif, la dernière classe col-{bp}-{n} trouvée l'emporte
      const cls = classes.value.trim().split(/\s+/);
      let span = null;
      bps.slice(0, active + 1).forEach(([n]) => {
        cls.forEach((c) => {
          const m = n === "xs" ? c.match(/^col(?:-(\d+|auto))?$/) : c.match(new RegExp(`^col-${n}(?:-(\\d+|auto))?$`));
          if (m) span = m[1] ? m[1] : "eq";
        });
      });
      frame.style.width = Math.min(W, 1500) / 1500 * 100 + "%";
      row.textContent = "";
      for (let i = 0; i < +count.value; i++) {
        const col = h("div", { class: "bs-col" }, h("div", { text: span === null ? "12 (empilé)" : span === "eq" ? "égales" : span }));
        if (span === null) col.style.flex = "0 0 100%";
        else if (span === "eq") col.style.flex = "1 0 0";
        else if (span === "auto") col.style.flex = "0 0 auto";
        else col.style.flex = `0 0 ${(+span / 12) * 100}%`;
        row.append(col);
      }
      status.textContent = `Breakpoint actif : ${bps[active][0]} — chaque colonne occupe ${span === null ? "12/12 (aucune classe ne s'applique : affichage en pile)" : span === "eq" ? "une part égale" : span + "/12"}.`;
    }
    [width, classes, count].forEach((el) => el.addEventListener("input", run));
    run();
  };

  /* ===================== M6 — Simulateur de viewport ===================== */
  DEMOS.viewport = (root) => {
    const pageSrc = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>
*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif;color:#222}
header{background:#0f766e;color:#fff;padding:.8rem 1rem;display:flex;justify-content:space-between;align-items:center}
nav a{color:#fff;margin-left:1rem;text-decoration:none}.burger{display:none;font-size:1.4rem}
main{padding:1rem;display:grid;gap:1rem;grid-template-columns:1fr}
.card{background:#e6f4f2;border-radius:8px;padding:1rem;min-height:5rem}
aside{background:#fff4d6;border-radius:8px;padding:1rem}
.tag{display:inline-block;background:#222;color:#fff;font:12px monospace;padding:2px 6px;border-radius:4px}
@media (max-width:575px){nav{display:none}.burger{display:block}aside{display:none}}
@media (min-width:576px){main{grid-template-columns:1fr 1fr}}
@media (min-width:992px){main{grid-template-columns:2fr 2fr 2fr 1.5fr}aside{grid-row:span 2}}
</style></head><body><header><strong>Mon site</strong><nav><a href="#">Accueil</a><a href="#">Produits</a><a href="#">Contact</a></nav><span class="burger">☰</span></header>
<main><aside><span class="tag">aside</span><p>Masqué sur mobile</p></aside><div class="card">Carte 1</div><div class="card">Carte 2</div><div class="card">Carte 3</div><div class="card">Carte 4</div><div class="card">Carte 5</div><div class="card">Carte 6</div></main></body></html>`;
    const presets = { "Smartphone (375)": 375, "Grand mobile (480)": 480, "Tablette (768)": 768, "Portable (1024)": 1024, "Écran large (1280)": 1280 };
    const width = range(300, 1280, 375, 5);
    const wOut = h("output");
    const btns = h("p", {}, Object.entries(presets).map(([n, v]) => h("button", { type: "button", class: "btn btn--sm", text: n, onclick: () => { width.value = v; run(); } })));
    const frame = h("iframe", { class: "vp-frame", title: "Page d'exemple affichée à la largeur choisie", sandbox: "" });
    frame.srcdoc = pageSrc;
    const bar = h("div", { class: "bp-bar", "aria-hidden": "true" }, h("span", { text: "< 576 : 1 colonne, menu ☰" }), h("span", { text: "576 – 991 : 2 colonnes" }), h("span", { text: "≥ 992 : 4 colonnes" }));
    const status = h("p", { role: "status" });
    root.append(h("div", { class: "controls" }, control("Largeur du viewport", width, wOut)), btns, bar, h("div", { class: "vp-frame-wrap" }, frame), status);
    function run() {
      const W = +width.value;
      wOut.textContent = W + "px";
      frame.style.width = W + 16 + "px";
      const zone = W < 576 ? 0 : W < 992 ? 1 : 2;
      [...bar.children].forEach((s, i) => s.classList.toggle("is-active", i === zone));
      status.textContent = ["Mobile : une seule colonne, le menu est remplacé par une icône, l'aside est masqué.", "Tablette : la media query min-width: 576px passe la grille en 2 colonnes.", "Desktop : à partir de 992px, 4 colonnes et l'aside s'étend sur 2 lignes."][zone];
    }
    width.addEventListener("input", run);
    run();
  };

  /* ===================== M6 — Unités ===================== */
  DEMOS.units = (root) => {
    const rootSize = range(10, 24, 16);
    const parentSize = range(8, 40, 22);
    const vw = range(320, 1920, 1280, 10);
    const vh = range(480, 1080, 800, 10);
    const val = h("input", { type: "number", value: "2", step: "0.25", min: "0" });
    const outs = [rootSize, parentSize, vw, vh].map(() => h("output"));
    const res = h("div", { class: "units-out", "aria-live": "polite" });
    root.append(
      h("div", { class: "controls" },
        control("Taille de police racine (html)", rootSize, outs[0]),
        control("Taille de police du parent", parentSize, outs[1]),
        control("Largeur de la fenêtre", vw, outs[2]),
        control("Hauteur de la fenêtre", vh, outs[3]),
        control("Valeur à convertir", val)
      ),
      res
    );
    function run() {
      [rootSize, parentSize, vw, vh].forEach((el, i) => (outs[i].textContent = el.value + "px"));
      const v = parseFloat(val.value) || 0;
      const f = (n) => Math.round(n * 100) / 100;
      res.innerHTML = [
        [`${v}px`, v, "fixe"],
        [`${v}em`, v * parentSize.value, "× parent"],
        [`${v}rem`, v * rootSize.value, "× racine"],
        [`${v * 50}%`, (v * 50 / 100) * parentSize.value, "de la police du parent"],
        [`${v * 10}vw`, (v * 10 / 100) * vw.value, "de la largeur"],
        [`${v * 10}vh`, (v * 10 / 100) * vh.value, "de la hauteur"]
      ].map(([u, n, why]) => `<div>${u}<strong>${f(n)} px</strong>${why}</div>`).join("");
    }
    [rootSize, parentSize, vw, vh, val].forEach((el) => el.addEventListener("input", run));
    run();
  };

  /* ===================== M8 — Simulateur de handicaps visuels ===================== */
  DEMOS.vision = (root) => {
    // Matrices de simulation (Machado et al., 2009 — sévérité 1.0)
    const svgNS = "http://www.w3.org/2000/svg";
    const mats = {
      protanopie: "0.152 1.053 -0.205 0 0 0.115 0.786 0.099 0 0 -0.004 -0.048 1.052 0 0 0 0 0 1 0",
      deuteranopie: "0.367 0.861 -0.228 0 0 0.280 0.673 0.047 0 0 -0.012 0.043 0.969 0 0 0 0 0 1 0",
      tritanopie: "1.256 -0.077 -0.179 0 0 -0.078 0.931 0.148 0 0 0.005 0.691 0.304 0 0 0 0 0 1 0",
      achromatopsie: "0.299 0.587 0.114 0 0 0.299 0.587 0.114 0 0 0.299 0.587 0.114 0 0 0 0 0 1 0"
    };
    if (!document.getElementById("r102-cb-filters")) {
      const svg = document.createElementNS(svgNS, "svg");
      svg.setAttribute("id", "r102-cb-filters");
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("style", "position:absolute;width:0;height:0");
      Object.entries(mats).forEach(([k, v]) => {
        const f = document.createElementNS(svgNS, "filter");
        f.setAttribute("id", "cb-" + k);
        const m = document.createElementNS(svgNS, "feColorMatrix");
        m.setAttribute("type", "matrix");
        m.setAttribute("values", v);
        f.append(m);
        svg.append(f);
      });
      document.body.append(svg);
    }
    const modes = {
      "Vision normale": "",
      "Protanopie (rouge)": "url(#cb-protanopie)",
      "Deutéranopie (vert)": "url(#cb-deuteranopie)",
      "Tritanopie (bleu)": "url(#cb-tritanopie)",
      "Achromatopsie (aucune couleur)": "url(#cb-achromatopsie)",
      "Malvoyance (flou)": "blur(3px)",
      "Faible contraste (cataracte)": "contrast(.45) brightness(1.15) blur(1px)"
    };
    const mode = select(Object.keys(modes));
    const sample = h("div", { class: "cb-sample" },
      h("div", {},
        h("p", { html: "<strong>Palette « feu tricolore »</strong>" }),
        h("div", { class: "cb-swatches" }, ["#d7191c", "#fdae61", "#1a9641"].map((c) => h("span", { style: `background:${c}` })))),
      h("div", {},
        h("p", { html: "<strong>Graphique sans légende</strong>" }),
        h("div", { class: "cb-chart" }, [["#e41a1c", 70], ["#4daf4a", 45], ["#377eb8", 90], ["#984ea3", 30], ["#ff7f00", 60]].map(([c, v]) => h("span", { style: `background:${c};height:${v}%` })))),
      h("div", {},
        h("p", { html: "<strong>Formulaire</strong>" }),
        h("p", { style: "margin:0 0 .25rem" }, "E-mail : ", h("span", { style: "border:2px solid #d33;padding:0 .4rem;border-radius:4px", text: "ada@" })),
        h("p", { style: "color:#d33;margin:0;font-size:.9rem", text: "Champ en rouge = erreur… mais sans texte explicite ?" }))
    );
    const stage = h("div", { class: "stage" }, sample);
    const note = h("p", { role: "status" });
    root.append(h("div", { class: "controls" }, control("Simulation", mode)), stage, note);
    function run() {
      stage.style.filter = modes[mode.value];
      note.textContent = mode.selectedIndex === 0
        ? "Choisis une simulation : l'information portée uniquement par la couleur devient-elle illisible ?"
        : "Constat : rouge et vert se confondent souvent. Ne jamais transmettre une information par la seule couleur — ajouter un texte, une icône ou un motif.";
    }
    mode.addEventListener("input", run);
    run();
  };

  /* ===================== M8 — Contraste ===================== */
  DEMOS.contrast = (root) => {
    const fg = h("input", { type: "color", value: "#999999" });
    const bg = h("input", { type: "color", value: "#ffffff" });
    const swap = h("button", { type: "button", class: "btn btn--sm", text: "⇄ Inverser" });
    const preview = h("div", { class: "contrast-preview" },
      h("p", { class: "big", text: "Grand texte (24 px ou 18,66 px gras)" }),
      h("p", { text: "Texte courant : est-ce que je suis facile à lire ?" }));
    const ratio = h("p", { class: "ratio", role: "status" });
    const results = h("div", { class: "contrast-results" });
    root.append(h("div", { class: "controls" }, control("Couleur du texte", fg), control("Couleur du fond", bg), h("div", { class: "control" }, h("span", { text: " " }), swap)), preview, ratio, results);
    function run() {
      const C = window.R102.color;
      const r = C.contrast(C.fromHex(fg.value), C.fromHex(bg.value));
      preview.style.color = fg.value;
      preview.style.background = bg.value;
      ratio.textContent = r.toFixed(2).replace(".", ",") + " : 1";
      const tests = [["AA texte courant", 4.5], ["AA grand texte", 3], ["AAA texte courant", 7], ["AAA grand texte", 4.5]];
      results.textContent = "";
      tests.forEach(([n, min]) => results.append(h("span", { class: "pill " + (r >= min ? "pill--ok" : "pill--ko"), text: `${r >= min ? "✓" : "✗"} ${n} (≥ ${String(min).replace(".", ",")})` })));
    }
    swap.addEventListener("click", () => { const t = fg.value; fg.value = bg.value; bg.value = t; run(); });
    [fg, bg].forEach((el) => el.addEventListener("input", run));
    run();
  };

  /* ===================== M9 — Aperçu dans Google ===================== */
  DEMOS.serp = (root) => {
    const url = h("input", { type: "text", value: "https://www.ma-boulangerie-amiens.fr/produits", spellcheck: "false" });
    const title = h("input", { type: "text", value: "Pains & viennoiseries artisanales à Amiens | La Mie Câline", spellcheck: "true" });
    const desc = h("textarea", { rows: 3 });
    desc.value = "Boulangerie artisanale au cœur d'Amiens : pains au levain, viennoiseries pur beurre et pâtisseries maison. Commandez en ligne, retirez en boutique.";
    const tc = h("span", { class: "counter" });
    const dc = h("span", { class: "counter" });
    const sUrl = h("div", { class: "serp__url" });
    const sTitle = h("div", { class: "serp__title" });
    const sDesc = h("div", { class: "serp__desc" });
    const code = h("pre", { class: "code-out" });
    root.append(
      control("URL de la page", url),
      control("<title>", title, tc),
      control('<meta name="description">', desc, dc),
      h("p", { html: "<strong>Aperçu approximatif dans un moteur de recherche :</strong>" }),
      h("div", { class: "serp", "aria-live": "polite" }, sUrl, sTitle, sDesc),
      h("p"), code
    );
    const cut = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);
    function run() {
      let u;
      try { u = new URL(url.value); } catch (e) { u = null; }
      sUrl.innerHTML = u ? `${escapeHtml(u.hostname)} <span>› ${escapeHtml(u.pathname.split("/").filter(Boolean).join(" › "))}</span>` : "URL invalide";
      sTitle.textContent = cut(title.value, 60);
      sDesc.textContent = cut(desc.value, 160);
      tc.textContent = `${title.value.length} / 60 caractères conseillés`;
      tc.classList.toggle("over", title.value.length > 60 || title.value.length < 10);
      dc.textContent = `${desc.value.length} / 160 caractères conseillés`;
      dc.classList.toggle("over", desc.value.length > 160 || desc.value.length < 50);
      code.textContent = `<title>${title.value}</title>\n<meta name="description" content="${desc.value.replace(/"/g, "&quot;")}">`;
    }
    [url, title, desc].forEach((el) => el.addEventListener("input", run));
    run();
  };

  /* ===================== M9 — robots.txt & sitemap ===================== */
  DEMOS.robots = (root) => {
    const domain = h("input", { type: "text", value: "https://www.mon-site.fr", spellcheck: "false" });
    const pages = h("textarea", { rows: 5, spellcheck: "false" });
    pages.value = "/\n/a-propos.html\n/produits.html\n/contact.html\n/mentions-legales.html";
    const blocked = h("input", { type: "text", value: "/admin/, /panier.html", spellcheck: "false" });
    const robots = h("pre", { class: "code-out" });
    const sitemap = h("pre", { class: "code-out" });
    root.append(
      h("div", { class: "controls" }, control("Domaine", domain), control("Pages à interdire (séparées par des virgules)", blocked)),
      control("Pages du site (une par ligne)", pages),
      h("div", { class: "two-col", style: "margin-top:1rem" },
        h("div", {}, h("h3", { text: "robots.txt" }), robots),
        h("div", {}, h("h3", { text: "sitemap.xml" }), sitemap))
    );
    function run() {
      const d = domain.value.replace(/\/+$/, "");
      const dis = blocked.value.split(",").map((s) => s.trim()).filter(Boolean);
      robots.textContent = `User-agent: *\n${dis.map((p) => `Disallow: ${p}`).join("\n") || "Disallow:"}\n\nSitemap: ${d}/sitemap.xml`;
      const today = new Date().toISOString().slice(0, 10);
      const urls = pages.value.split("\n").map((s) => s.trim()).filter(Boolean);
      sitemap.textContent = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((p) => `  <url>\n    <loc>${d}${p.startsWith("/") ? p : "/" + p}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`).join("\n")}\n</urlset>`;
    }
    [domain, pages, blocked].forEach((el) => el.addEventListener("input", run));
    run();
  };

  /* ===================== Checklists persistantes ===================== */
  DEMOS.checklist = (root) => {
    const key = "check:" + root.dataset.key;
    const boxes = [...root.querySelectorAll('input[type="checkbox"]')];
    const meter = root.querySelector(".meter > span");
    const count = root.querySelector("[data-count]");
    const state = window.R102.store.get(key, {});
    boxes.forEach((b, i) => {
      const k = b.name || String(i);
      b.checked = !!state[k];
      b.addEventListener("change", () => {
        state[k] = b.checked;
        window.R102.store.set(key, state);
        update();
      });
    });
    function update() {
      const n = boxes.filter((b) => b.checked).length;
      if (meter) meter.style.width = (n / boxes.length) * 100 + "%";
      if (count) count.textContent = `${n} / ${boxes.length}`;
    }
    update();
  };

  /* ===================== M3 — Requête envoyée par un formulaire ===================== */
  DEMOS["form-request"] = (root) => {
    const form = h("form", { class: "form-demo" });
    const prenom = h("input", { type: "text", name: "prenom", value: "Ana" });
    const ville = h("select", { name: "ville" }, [["amiens", "Amiens"], ["lille", "Lille"], ["paris", "Paris"]].map(([v, t]) => h("option", { value: v, text: t })));
    const news = h("input", { type: "checkbox", name: "newsletter", value: "oui" });
    const anonyme = h("input", { type: "text", value: "Un champ sans attribut name" });
    const method = select(["GET", "POST"], "GET");
    const out = h("pre", { class: "request", "aria-live": "polite" });
    form.append(
      control("Prénom (name=\"prenom\")", prenom),
      control("Ville (name=\"ville\")", ville),
      h("p", {}, h("label", {}, news, " Newsletter (name=\"newsletter\" value=\"oui\")")),
      control("Champ sans attribut name", anonyme)
    );
    const methodCtl = control("method du formulaire", method);
    root.append(form, methodCtl, h("p", { class: "visually-hidden", id: "fr-note" }, "La requête ci-dessous se met à jour à chaque modification."), out);

    function render() {
      const qs = new URLSearchParams(new FormData(form)).toString();
      if (method.value === "GET") {
        out.textContent = `GET /inscription${qs ? "?" + qs : ""} HTTP/1.1
Host: www.exemple.fr`;
      } else {
        out.textContent = `POST /inscription HTTP/1.1
Host: www.exemple.fr
Content-Type: application/x-www-form-urlencoded

${qs}`;
      }
    }
    form.addEventListener("input", render);
    form.addEventListener("change", render);
    form.addEventListener("submit", (e) => e.preventDefault());
    method.addEventListener("change", render);
    render();
  };

  /* ===================== M3 — Validation native et validation serveur ===================== */
  DEMOS["form-validation"] = (root) => {
    const form = h("form", { class: "form-demo" });
    const email = h("input", { type: "email", name: "email", required: true, placeholder: "ana@exemple.fr" });
    const age = h("input", { type: "number", name: "age", required: true, min: 18, max: 120, value: "17" });
    const cp = h("input", { type: "text", name: "cp", pattern: "[0-9]{5}", title: "5 chiffres", inputmode: "numeric" });
    const off = h("input", { type: "checkbox" });
    const out = h("div", { class: "stage", role: "status" });
    const cmd = h("pre", { class: "request", hidden: true });
    const bypass = h("button", { type: "button", class: "btn btn--sm" }, "Envoyer sans passer par le formulaire");
    form.append(
      control("E-mail (type=\"email\", required)", email),
      control("Âge (min=\"18\", max=\"120\", required)", age),
      control("Code postal (pattern=\"[0-9]{5}\")", cp),
      h("p", {}, h("label", {}, off, " Désactiver la validation du navigateur (attribut novalidate)")),
      h("div", { class: "quiz__actions" }, h("button", { type: "submit", class: "btn btn--primary" }, "Envoyer"), bypass)
    );
    root.append(form, out, cmd);
    off.addEventListener("change", () => { form.noValidate = off.checked; });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new URLSearchParams(new FormData(form)).toString();
      const invalid = [email, age, cp].filter((f) => !f.checkValidity()).length;
      out.textContent = invalid
        ? `Envoyé tel quel : ${data}. Le navigateur n'a rien bloqué, mais ${invalid} champ(s) ne respectent pas les contraintes : au serveur de les refuser.`
        : `Contraintes respectées. Données envoyées : ${data}.`;
    });
    bypass.addEventListener("click", () => {
      out.textContent = "Un programme peut envoyer une requête directement : aucune validation du navigateur n'intervient.";
      cmd.hidden = false;
      cmd.textContent = 'curl -X POST https://www.exemple.fr/inscription -d "email=n-importe-quoi&age=-5"';
    });
  };

  /* ===================== M7 — Trouve les erreurs (hotspots) ===================== */
  DEMOS.spot = (root) => {
    const spots = [...root.querySelectorAll("[data-spot]")];
    const status = root.querySelector("[data-spot-status]");
    const found = new Set();
    spots.forEach((s) => {
      s.addEventListener("click", () => {
        found.add(s.dataset.spot);
        s.classList.add("is-found");
        const exp = root.querySelector(`[data-spot-explain="${s.dataset.spot}"]`);
        if (exp) exp.hidden = false;
        if (status) status.textContent = `${found.size} / ${spots.length} problèmes trouvés${found.size === spots.length ? "" : ""}`;
      });
    });
    const reveal = root.querySelector("[data-spot-reveal]");
    if (reveal) reveal.addEventListener("click", () => spots.forEach((s) => s.click()));
  };

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-demo]").forEach((el) => {
      const fn = DEMOS[el.dataset.demo];
      if (fn) {
        try { fn(el); } catch (e) { console.error("Démo", el.dataset.demo, e); }
      }
    });
  });
})();
