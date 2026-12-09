/* ==========================================================================
   demos/index.js — démonstrations interactives, chargées à la demande.

   Une démo = un élément [data-demo="nom"] (composant Demo.astro). La fonction
   qui la construit est DEMOS[nom], définie dans modules/<module>.js.
   Seuls les fichiers des démos PRÉSENTES dans la page sont téléchargés
   (import dynamique) : une page sans démo ne charge aucun code de démo.

   Ajouter une démo : voir README.md (« Ajouter une démo »).
   ========================================================================== */

// Nom de la démo → fichier de module qui la définit
const LOADERS = {
  http: () => import("./modules/http.js"),
  "page-load": () => import("./modules/http.js"),
  "dom-tree": () => import("./modules/html.js"),
  "form-request": () => import("./modules/forms.js"),
  "form-validation": () => import("./modules/forms.js"),
  selectors: () => import("./modules/css.js"),
  specificity: () => import("./modules/css.js"),
  colors: () => import("./modules/css.js"),
  shadow: () => import("./modules/css.js"),
  "box-model": () => import("./modules/layout.js"),
  position: () => import("./modules/layout.js"),
  flexbox: () => import("./modules/layout.js"),
  grid: () => import("./modules/layout.js"),
  viewport: () => import("./modules/responsive.js"),
  units: () => import("./modules/responsive.js"),
  "bs-grid": () => import("./modules/bootstrap.js"),
  vision: () => import("./modules/accessibility.js"),
  contrast: () => import("./modules/accessibility.js"),
  spot: () => import("./modules/accessibility.js"),
  serp: () => import("./modules/seo.js"),
  robots: () => import("./modules/seo.js"),
  checklist: () => import("./modules/common.js")
};

async function initDemo(el) {
  if (el._demo) return; // jamais deux fois sur le même élément
  const name = el.dataset.demo;
  const load = LOADERS[name];
  if (!load) { console.error(`[R102] démo inconnue : « ${name} »`); return; }
  el._demo = true;
  try {
    const { DEMOS } = await load();
    DEMOS[name](el);
  } catch (e) {
    console.error("[R102] démo " + name, e);
  }
}

/** Noms des démos connues (utilisé par les tests). */
export const demoNames = () => Object.keys(LOADERS);

document.addEventListener("DOMContentLoaded", () => {
  if (window.R102) window.R102.demos = { names: demoNames };
  document.querySelectorAll("[data-demo]").forEach(initDemo);
});
