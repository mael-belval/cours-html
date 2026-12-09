/* Démos — M6 — Responsive */
import { h, control, range } from "../util.js";

export const DEMOS = {};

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
