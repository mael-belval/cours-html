/* Démos — M5 — Mise en page */
import { h, nextId, control, select, range } from "../util.js";

export const DEMOS = {};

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
