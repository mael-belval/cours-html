/* ==========================================================================
   inspect.js — le mode « Inspecter » : la page montre de quoi elle est faite
   Au survol ou au focus, dessine la marge, la bordure, le padding et le contenu
   de l'élément (comme l'inspecteur du navigateur), avec sa balise et ses dimensions.
   - bouton [data-inspect-toggle] dans l'en-tête ; Échap pour quitter
   - un clic de souris épingle l'élément au lieu de l'activer ; le clavier garde son usage normal
   ========================================================================== */
(function () {
  "use strict";

  const COLORS = { margin: "#f9cc9d", border: "#fddd9b", padding: "#c3d08b", content: "#8cb6c0" };
  const PARTS = [
    ["margin", "marge"],
    ["border", "bordure"],
    ["padding", "padding"],
    ["content", "contenu"]
  ];

  let toggle, layer, boxes, tag, panel, path, dims;
  let active = false;
  let current = null;
  let pinned = null;
  let frame = 0;

  const el = (name, cls) => {
    const node = document.createElement(name);
    if (cls) node.className = cls;
    return node;
  };

  function build() {
    layer = el("div", "insp-layer");
    layer.setAttribute("aria-hidden", "true");
    boxes = {};
    PARTS.forEach(([key]) => {
      boxes[key] = el("div", "insp-box insp-box--" + key);
      layer.append(boxes[key]);
    });
    tag = el("div", "insp-tag");
    layer.append(tag);

    panel = el("aside", "insp-panel");
    panel.setAttribute("aria-label", "Inspecteur");
    path = el("p", "insp-path");
    dims = el("ul", "insp-dims");
    const help = el("p", "insp-help");
    help.textContent = window.matchMedia("(hover: none)").matches
      ? "Touche un élément pour l'inspecter"
      : "Survole ou tabule · clic : épingler · Échap : quitter";
    panel.append(path, dims, help);
    document.body.append(layer, panel);
  }

  // "h2#selecteurs.titre" : la balise, son id, ses deux premières classes
  function describe(node) {
    const name = node.tagName.toLowerCase();
    const id = node.id ? "#" + node.id : "";
    const cls = [...node.classList].slice(0, 2).map((c) => "." + c).join("");
    return { name, id, cls };
  }

  function sides(style, prop, suffix) {
    return ["Top", "Right", "Bottom", "Left"].map((s) => parseFloat(style[prop + s + (suffix || "")]) || 0);
  }
  const round = (n) => Math.round(n * 10) / 10;
  // "8" si les quatre côtés sont égaux, sinon "haut droite bas gauche"
  const short = (v) => (v.every((n) => n === v[0]) ? String(round(v[0])) : v.map(round).join(" "));

  function place(box, x, y, w, h, widths) {
    box.style.left = x + "px";
    box.style.top = y + "px";
    box.style.width = Math.max(0, w) + "px";
    box.style.height = Math.max(0, h) + "px";
    box.style.borderWidth = widths ? widths.map((n) => Math.max(0, n) + "px").join(" ") : "0";
  }

  function draw() {
    frame = 0;
    const node = pinned || current;
    if (!active || !node || !node.isConnected) {
      layer.hidden = true;
      return;
    }
    const r = node.getBoundingClientRect();
    // Élément sorti de la fenêtre (défilement) : on ne dessine rien plutôt qu'une étiquette orpheline
    layer.hidden = r.bottom < 0 || r.top > window.innerHeight;
    if (layer.hidden) return;
    const cs = getComputedStyle(node);
    const m = sides(cs, "margin");
    const b = sides(cs, "border", "Width");
    const p = sides(cs, "padding");
    // Les marges négatives ne se dessinent pas : on les ramène à zéro pour le tracé
    const mm = m.map((n) => Math.max(0, n));

    place(boxes.margin, r.left - mm[3], r.top - mm[0], r.width + mm[1] + mm[3], r.height + mm[0] + mm[2], mm);
    place(boxes.border, r.left, r.top, r.width, r.height, b);
    place(boxes.padding, r.left + b[3], r.top + b[0], r.width - b[1] - b[3], r.height - b[0] - b[2], p);
    const cw = r.width - b[1] - b[3] - p[1] - p[3];
    const ch = r.height - b[0] - b[2] - p[0] - p[2];
    place(boxes.content, r.left + b[3] + p[3], r.top + b[0] + p[0], cw, ch, null);

    const d = describe(node);
    tag.textContent = "";
    const name = el("b");
    name.textContent = d.name;
    const sel = el("i");
    sel.textContent = d.id + d.cls;
    const size = el("span");
    size.textContent = round(r.width) + " × " + round(r.height);
    tag.append(name, sel, size);
    // Étiquette au-dessus de l'élément, ou en dessous s'il touche le haut de la fenêtre
    const th = tag.offsetHeight || 24;
    // Le haut utile commence sous l'en-tête collant
    const head = document.querySelector(".site-header");
    const minTop = (head ? head.getBoundingClientRect().bottom : 0) + 4;
    const above = r.top - mm[0] - th - 4;
    const top = above >= minTop ? above : Math.min(window.innerHeight - th - 100, r.bottom + mm[2] + 4);
    tag.style.top = Math.max(minTop, top) + "px";
    tag.style.left = Math.max(4, Math.min(r.left, window.innerWidth - tag.offsetWidth - 4)) + "px";

    // Chemin dans le DOM, de <body> jusqu'à l'élément
    const chain = [];
    for (let n = node; n && n !== document.documentElement; n = n.parentElement) {
      const x = describe(n);
      chain.unshift(x.name + x.id + (n === node ? x.cls : ""));
    }
    path.textContent = "";
    const bdi = el("bdi");
    bdi.textContent = chain.join(" › ");
    path.append(bdi);

    const values = {
      margin: short(m),
      border: short(b),
      padding: short(p),
      content: round(cw) + " × " + round(ch)
    };
    dims.textContent = "";
    PARTS.forEach(([key, label]) => {
      const li = el("li");
      li.style.setProperty("--c", COLORS[key]);
      li.textContent = label + " " + values[key];
      dims.append(li);
    });
  }

  const schedule = () => { if (!frame) frame = requestAnimationFrame(draw); };

  // On n'inspecte ni l'inspecteur lui-même, ni l'en-tête du site : menu, thème et bouton restent utilisables
  const inspectable = (node) =>
    node instanceof Element && !node.closest(".insp-layer, .insp-panel, .site-header") &&
    node !== document.documentElement && node !== document.body;

  function onMove(e) {
    if (pinned || !inspectable(e.target) || e.target === current) return;
    current = e.target;
    schedule();
  }
  function onFocus(e) {
    if (!inspectable(e.target)) return;
    pinned = null;
    current = e.target;
    schedule();
  }
  function onClick(e) {
    // e.detail === 0 : activation au clavier, qu'on laisse passer
    if (e.detail === 0 || !inspectable(e.target)) return;
    e.preventDefault();
    e.stopPropagation();
    pinned = pinned === e.target ? null : e.target;
    current = e.target;
    schedule();
  }
  function onKey(e) {
    if (e.key === "Escape" && active) {
      setActive(false);
      toggle.focus();
    }
  }

  function setActive(on) {
    active = on;
    toggle.setAttribute("aria-pressed", String(on));
    if (on) {
      if (!layer) build();
      document.documentElement.dataset.inspect = "";
      panel.hidden = false;
      document.addEventListener("pointermove", onMove, true);
      document.addEventListener("focusin", onFocus, true);
      document.addEventListener("click", onClick, true);
      document.addEventListener("keydown", onKey);
      window.addEventListener("scroll", schedule, true);
      window.addEventListener("resize", schedule);
      // Premier élément montré : le premier titre ou paragraphe visible, pour que le mode ne s'ouvre pas à vide
      current = [...document.querySelectorAll("main h1, main h2, main h3, main p")].find((n) => {
        const r = n.getBoundingClientRect();
        return r.top >= 64 && r.bottom <= window.innerHeight - 96;
      }) || null;
      schedule();
    } else {
      delete document.documentElement.dataset.inspect;
      pinned = current = null;
      if (layer) { layer.hidden = true; panel.hidden = true; }
      document.removeEventListener("pointermove", onMove, true);
      document.removeEventListener("focusin", onFocus, true);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", schedule);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    toggle = document.querySelector("[data-inspect-toggle]");
    if (!toggle) return;
    toggle.addEventListener("click", () => setActive(!active));
  });
})();
