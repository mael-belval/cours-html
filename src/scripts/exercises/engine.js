/* ==========================================================================
   engine.js — moteur générique des exercices auto-corrigés.

   Un exercice = un élément [data-exercise="module/nom"] contenant un playground.
   Les critères viennent du catalogue (voir modules/*.js) : chaque critère est
   { label, test(ctx), width? } et `test` renvoie true / false.

   Contexte `ctx` passé à `test` : { doc, win, pg, $, $$, css, code }
     $(sel) / $$(sel)  → élément / tableau d'éléments de l'aperçu
     css(el, prop)     → valeur calculée d'une propriété
     code              → { html, css } saisis par l'étudiant
     pg                → playground (pg.initial = code de départ)

   Résultat courant et progression sont deux choses distinctes :
     - le RÉSULTAT COURANT (classe `is-passing`, liste des critères) reflète le code actuel ;
     - la RÉUSSITE MÉMORISÉE (classe `is-done`, window.R102.progress) enregistre la
       PREMIÈRE réussite : elle n'est jamais retirée si l'étudiant modifie ensuite sa solution.
   ========================================================================== */

const REF_WIDTH = 1000;
const registry = {};

/** Enregistre un catalogue de critères { "module/nom": [critères] }. */
export function registerChecks(catalog) {
  Object.keys(catalog).forEach((name) => {
    if (registry[name]) console.warn(`[R102] critères en double pour « ${name} »`);
    registry[name] = catalog[name];
  });
}

/** Vide l'attente : deux images d'animation, pour que mise en page et styles soient calculés. */
// requestAnimationFrame est suspendu dans un onglet masqué ou non focalisé (WebKit) : un délai de secours évite le blocage.
const nextFrames = () => new Promise((resolve) => {
  const t = setTimeout(resolve, 250);
  requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(t); resolve(); }));
});

/**
 * Rend un document dans une iframe masquée d'une largeur donnée (pour tester les media queries).
 * Même isolation que l'aperçu intégré : `allow-same-origin` sans `allow-scripts`.
 */
function renderAt(srcdoc, width) {
  return new Promise((resolve) => {
    const f = document.createElement("iframe");
    f.setAttribute("sandbox", "allow-same-origin");
    f.setAttribute("aria-hidden", "true");
    f.title = "Rendu de vérification (masqué)";
    f.tabIndex = -1;
    f.style.cssText = `position:absolute;left:-10000px;top:0;width:${width}px;max-width:none;height:600px;border:0;visibility:hidden`;
    let finished = false;
    const done = async () => {
      if (finished) return;
      finished = true;
      // Le rendu est disponible : on attend les polices et la mise en page avant de mesurer
      try { if (f.contentDocument && f.contentDocument.fonts) await f.contentDocument.fonts.ready; } catch (e) { /* ignoré */ }
      await nextFrames();
      resolve(f);
    };
    f.addEventListener("load", done, { once: true });
    // Sécurité : si le rendu ne répond jamais, on rend la main plutôt que de bloquer la vérification
    setTimeout(done, 4000);
    f.srcdoc = srcdoc;
    document.body.append(f);
  });
}

const makeCtx = (pg, doc, win) => ({
  doc, win, pg,
  $: (s) => doc.querySelector(s),
  $$: (s) => [...doc.querySelectorAll(s)],
  css: (el, prop) => (el ? win.getComputedStyle(el).getPropertyValue(prop) : ""),
  code: pg.code()
});

function initExercise(root) {
  const id = root.dataset.exercise;
  const checks = registry[id];
  const pgEl = root.querySelector("[data-playground]");
  if (!checks || !pgEl || !window.Playground) return;
  const R = window.R102;

  const pg = window.Playground.create(pgEl);

  const list = document.createElement("ul");
  list.className = "exercise__checks";
  list.setAttribute("aria-label", "Critères de réussite");
  const items = checks.map((c) => {
    const li = document.createElement("li");
    // Le résultat est aussi écrit en texte (masqué à l'écran) : il ne repose pas sur la couleur ni sur l'icône
    const state = document.createElement("span");
    state.className = "visually-hidden";
    state.textContent = "Pas encore vérifié : ";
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
  // Compteur silencieux, mis à jour à chaque frappe ; `msg` (role=status) n'annonce que les changements importants
  const count = document.createElement("span");
  count.className = "exercise__count";
  const msg = document.createElement("span");
  msg.className = "exercise__msg";
  msg.setAttribute("role", "status");
  footer.append(btn, count, msg);
  pgEl.after(list, footer);

  const badge = root.querySelector(".badge-done");
  const syncDone = () => {
    const done = R.progress.isDone(id);
    root.classList.toggle("is-done", done);
    if (badge) badge.textContent = root.classList.contains("is-passing") || !done ? "Réussi" : "Réussi (version précédente)";
  };
  syncDone();
  // Autre onglet : la progression a changé
  document.addEventListener("r102:progress", syncDone);

  let live = pg.edited;
  let lastAllPassed = null;
  // État observable (utilisé par les tests) : idle = résultats à jour ; pending = code modifié, vérification à venir ; running = en cours
  root.dataset.state = "idle";

  async function run(announce) {
    // L'aperçu est rendu à la demande (voir playground.js) : on l'attend avant de lire son DOM
    await pg.ensureRendered();
    const doc = pg.doc;
    if (!doc || !doc.body) {
      if (announce) msg.textContent = "L'aperçu n'est pas encore prêt, réessaie dans un instant.";
      return;
    }
    const current = ++run.id;
    root.classList.remove("is-stale");
    root.dataset.state = "running";
    // Sans largeur précisée, on valide sur une largeur de bureau fixe : l'aperçu visible
    // peut être étroit (petit écran) et fausser les mesures de mise en page.
    const widths = [...new Set(checks.map((c) => c.width || REF_WIDTH))];
    const frames = {};
    const srcdoc = pg.iframe.srcdoc;
    await Promise.all(widths.map((w) => renderAt(srcdoc, w).then((f) => (frames[w] = f))));
    const cleanup = () => Object.values(frames).forEach((f) => f.remove());
    // Une vérification plus récente a démarré : ce résultat est obsolète
    if (current !== run.id) { cleanup(); return; }
    const fallback = makeCtx(pg, doc, pg.win);
    let passed = 0;
    checks.forEach((c, i) => {
      let ok = false;
      let broken = false;
      const f = frames[c.width || REF_WIDTH];
      try {
        const usable = f && f.contentDocument && f.contentDocument.body;
        ok = !!c.test(usable ? makeCtx(pg, f.contentDocument, f.contentWindow) : fallback);
      } catch (e) {
        ok = false; broken = true;
        // Normal si le code est trop incomplet ; une ReferenceError/SyntaxError révèle un critère mal écrit (voir tests/)
        console.debug(`[R102] critère non évaluable « ${c.label} » :`, e);
      }
      items[i].classList.toggle("pass", ok);
      items[i].classList.toggle("fail", !ok);
      items[i].firstChild.textContent = ok ? "Validé : " : broken ? "Non validé (le code est trop incomplet pour être évalué) : " : "Non validé : ";
      if (ok) passed++;
    });
    cleanup();

    const allPassed = passed === checks.length;
    root.classList.toggle("is-passing", allPassed);
    count.textContent = `${passed} / ${checks.length}`;
    if (allPassed) {
      // Mémorise la première réussite (jamais retirée ensuite)
      R.progress.markDone(id);
      syncDone();
      msg.className = "exercise__msg ok";
      if (announce || lastAllPassed !== true) msg.textContent = "Tous les critères sont validés.";
    } else {
      msg.className = "exercise__msg";
      if (R.progress.isDone(id)) {
        // Déjà réussi une fois, mais la version actuelle ne passe plus
        syncDone();
        if (announce || lastAllPassed === true) msg.textContent = `${passed} / ${checks.length} critères validés : cette version ne valide plus tout. Ta première réussite reste enregistrée.`;
      } else if (announce) {
        msg.textContent = `${passed} / ${checks.length} critères validés.`;
      } else if (lastAllPassed === true) {
        msg.textContent = "";
      }
    }
    lastAllPassed = allPassed;
    root.dataset.state = "idle";
    root.dispatchEvent(new CustomEvent("r102:checked", { bubbles: true, detail: { passed, total: checks.length } }));
  }
  run.id = 0;

  pg.onChange(() => { if (live) { root.classList.add("is-stale"); root.dataset.state = "pending"; } });
  pg.onRender(() => {
    if (!live && pg.edited) live = true;
    if (live) run(false);
  });
  btn.addEventListener("click", () => { live = true; run(true); });
  // Réinitialisation du playground : le résultat courant repart de zéro (la réussite mémorisée reste)
  pg.onReset(() => {
    live = false;
    lastAllPassed = null;
    run.id++;
    root.classList.remove("is-passing", "is-stale");
    root.dataset.state = "idle";
    items.forEach((li) => { li.classList.remove("pass", "fail"); li.firstChild.textContent = "Pas encore vérifié : "; });
    count.textContent = "";
    msg.textContent = "";
    msg.className = "exercise__msg";
    syncDone();
  });
}

/** Indices progressifs : un clic révèle l'indice suivant, jamais tous d'un coup. */
function initHints(box) {
  const items = [...box.querySelectorAll(".hints__list > li")];
  const btn = box.querySelector("[data-hint-next]");
  const left = box.querySelector("[data-hint-left]");
  if (!btn || !left) return;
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

/** Initialise tous les exercices et indices de la page (une seule fois). */
export function initAll() {
  document.querySelectorAll("[data-hints]").forEach((box) => {
    if (box._hints) return;
    box._hints = true;
    initHints(box);
  });
  document.querySelectorAll("[data-exercise]").forEach((root) => {
    if (root._exercise) return;
    root._exercise = true;
    try { initExercise(root); } catch (e) { console.error("[R102] exercice " + root.dataset.exercise, e); }
  });
}

/** Noms des exercices connus (utilisé par les tests). */
export const exerciseNames = () => Object.keys(registry);
