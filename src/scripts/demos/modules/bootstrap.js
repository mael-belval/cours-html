/* Démos — M7 — Bootstrap */
import { h, control, range } from "../util.js";

export const DEMOS = {};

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
