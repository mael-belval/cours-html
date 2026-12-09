/* Démos — M8 — Accessibilité */
import { h, control, select } from "../util.js";

export const DEMOS = {};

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
  const sample = h("div", { class: "cb-sample", "data-a11y-demo": "" },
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
  const preview = h("div", { class: "contrast-preview", "data-a11y-demo": "" },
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
