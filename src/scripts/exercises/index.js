/* ==========================================================================
   exercises/index.js — point d'entrée des exercices auto-corrigés.
   Les critères sont regroupés par module dans modules/*.js ; le moteur générique
   est dans engine.js ; les fonctions de vérification réutilisables sont dans
   validators/ (dom, css, forms, accessibility).
   ========================================================================== */
import { registerChecks, initAll, exerciseNames } from "./engine.js";
import html from "./modules/html.js";
import forms from "./modules/forms.js";
import css from "./modules/css.js";
import layout from "./modules/layout.js";
import responsive from "./modules/responsive.js";
import bootstrap from "./modules/bootstrap.js";
import debug from "./modules/debug.js";
import ux from "./modules/ux.js";
import a11y from "./modules/a11y.js";
import seo from "./modules/seo.js";
import bonus from "./modules/bonus.js";

[html, forms, css, layout, responsive, bootstrap, debug, ux, a11y, seo, bonus].forEach(registerChecks);

// Tous les scripts de module sont chargés à DOMContentLoaded : main.js (window.R102) et playground.js sont prêts.
document.addEventListener("DOMContentLoaded", () => {
  // Interface exposée pour les tests et le débogage : window.R102.exercises
  if (window.R102) window.R102.exercises = { init: initAll, names: exerciseNames };
  initAll();
});
