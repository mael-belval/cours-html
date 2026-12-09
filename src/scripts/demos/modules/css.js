/* Démos — M4 — CSS */
import { h, nextId, control, range, escapeHtml } from "../util.js";

export const DEMOS = {};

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
