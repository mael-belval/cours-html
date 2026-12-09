/* ==========================================================================
   main.js — comportements communs à toutes les pages
   - stockage local (progression), thème clair/sombre, menu mobile,
     sommaire de page avec suivi du défilement, progression sur l'accueil
   ========================================================================== */
(function () {
  "use strict";

  // ---- Stockage : localStorage peut être indisponible (navigation privée…) ----
  // Toutes les données sont LOCALES au navigateur et au profil : aucune synchronisation entre appareils.
  // Sans localStorage, un stockage en mémoire prend le relais : la page courante fonctionne, rien ne survit au rechargement.
  const PREFIX = "r102:";
  const SCHEMA = 2; // incrémenter quand le format des données change (voir migrate)
  const memory = new Map();
  let persistent = true;
  const store = {
    get(key, fallback) {
      try {
        const raw = persistent ? localStorage.getItem(PREFIX + key) : memory.get(key) ?? null;
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) {
        // Valeur illisible (JSON invalide) ou stockage inaccessible : on repart de la valeur par défaut
        return fallback;
      }
    },
    set(key, value) {
      const raw = JSON.stringify(value);
      try {
        if (persistent) localStorage.setItem(PREFIX + key, raw);
        else memory.set(key, raw);
      } catch (e) {
        persistent = false; // quota dépassé, accès refusé… : mode mémoire
        memory.set(key, raw);
      }
    },
    remove(key) {
      memory.delete(key);
      try { localStorage.removeItem(PREFIX + key); } catch (e) { /* idem */ }
    },
    // Efface toutes les données du site, sauf le thème
    clear() {
      memory.clear();
      try {
        Object.keys(localStorage)
          .filter((k) => k.startsWith(PREFIX) && k !== PREFIX + "theme")
          .forEach((k) => localStorage.removeItem(k));
      } catch (e) { /* rien */ }
    },
    get persistent() { return persistent; }
  };
  try { localStorage.getItem(PREFIX + "probe"); } catch (e) { persistent = false; }

  // Anciennes versions du site : on garde ce qui est exploitable, on écarte le reste
  const ID_RE = /^[a-z0-9-]+\/[a-z0-9-]+$/;
  function migrate() {
    const version = store.get("schema", 0);
    if (version >= SCHEMA) return;
    const raw = store.get("done", []);
    store.set("done", Array.isArray(raw) ? [...new Set(raw.filter((id) => typeof id === "string" && ID_RE.test(id)))] : []);
    store.set("schema", SCHEMA);
  }
  migrate();

  // ---- Progression ----
  // Deux listes distinctes, toutes deux stables (identifiants figés dans le code des pages) :
  //   - « done »  : identifiants d'EXERCICES (« module/nom », attribut name de <Exercise>) ;
  //   - « quiz »  : identifiants de QUIZ (« page#numéro », voir quiz.js).
  // Règle : on mémorise la PREMIÈRE réussite. Modifier ensuite une solution ne retire rien ;
  // le résultat courant s'affiche sur l'exercice (voir exercises/engine.js).
  const progress = {
    // Le stockage peut avoir été modifié à la main : on ne garde que des identifiants valides
    all() {
      const raw = store.get("done", []);
      return Array.isArray(raw) ? raw.filter((id) => typeof id === "string" && ID_RE.test(id)) : [];
    },
    isDone(id) { return progress.all().includes(id); },
    markDone(id) {
      const done = progress.all();
      if (!done.includes(id)) {
        done.push(id);
        store.set("done", done);
        document.dispatchEvent(new CustomEvent("r102:progress"));
      }
    },
    quizzes() {
      const raw = store.get("quiz", []);
      return Array.isArray(raw) ? raw.filter((id) => typeof id === "string" && /^[\w-]+#\d+$/.test(id)) : [];
    },
    isQuizDone(id) { return progress.quizzes().includes(id); },
    markQuizDone(id) {
      const list = progress.quizzes();
      if (!list.includes(id)) {
        list.push(id);
        store.set("quiz", list);
        document.dispatchEvent(new CustomEvent("r102:progress"));
      }
    },
    // Efface progression ET brouillons (le thème est conservé)
    reset() {
      store.clear();
      store.set("schema", SCHEMA);
    }
  };

  // Autre onglet du même navigateur : la progression a changé, on met à jour jauges et pastilles
  window.addEventListener("storage", (e) => {
    if (e.key === null || e.key === PREFIX + "done" || e.key === PREFIX + "quiz") {
      document.dispatchEvent(new CustomEvent("r102:progress"));
    }
  });

  // ---- Couleurs : utilitaires partagés (exercices, démos d'accessibilité) ----
  const color = {
    // "rgb(12, 34, 56)" / "rgba(…)" / "rgb(12 34 56 / .5)" → {r, g, b, a}
    parse(str) {
      const m = String(str).match(/[\d.]+/g);
      if (!m || m.length < 3) return null;
      return { r: +m[0], g: +m[1], b: +m[2], a: m[3] === undefined ? 1 : +m[3] };
    },
    fromHex(hex) {
      let h = hex.replace("#", "").trim();
      if (h.length === 3) h = h.split("").map((c) => c + c).join("");
      if (!/^[0-9a-f]{6}$/i.test(h)) return null;
      const n = parseInt(h, 16);
      return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: 1 };
    },
    toHex({ r, g, b }) {
      return "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
    },
    // Luminance relative et ratio de contraste (définitions WCAG 2)
    luminance({ r, g, b }) {
      const lin = (v) => {
        v /= 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      };
      return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    },
    contrast(c1, c2) {
      const l1 = color.luminance(c1);
      const l2 = color.luminance(c2);
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    },
    isTransparent(str) {
      const c = color.parse(str);
      return !c || c.a === 0;
    }
  };

  window.R102 = { store, progress, color };

  // ---- Thème ----
  function applyTheme(theme) {
    if (theme === "light" || theme === "dark") {
      document.documentElement.dataset.theme = theme;
    } else {
      delete document.documentElement.dataset.theme;
    }
  }
  applyTheme(store.get("theme", null));

  function currentTheme() {
    const forced = document.documentElement.dataset.theme;
    if (forced) return forced;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function initThemeToggle() {
    const btn = document.querySelector("[data-theme-toggle]");
    if (!btn) return;
    const label = () => {
      const dark = currentTheme() === "dark";
      btn.classList.toggle("is-dark", dark);
      btn.setAttribute("aria-label", dark ? "Passer en thème clair" : "Passer en thème sombre");
    };
    label();
    btn.addEventListener("click", () => {
      const next = currentTheme() === "dark" ? "light" : "dark";
      applyTheme(next);
      store.set("theme", next);
      label();
    });
  }

  // ---- Menu « Modules » : liste dépliable dans la navigation ----
  function initModulesMenu() {
    const btn = document.querySelector(".nav-modules__btn");
    const list = document.getElementById("menu-modules");
    if (!btn || !list) return null;
    const setOpen = (open) => {
      list.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
    };
    btn.addEventListener("click", () => setOpen(list.hidden));
    document.addEventListener("click", (e) => {
      if (!list.hidden && !btn.parentElement.contains(e.target)) setOpen(false);
    });
    // Fermer quand le focus clavier quitte le menu
    btn.parentElement.addEventListener("focusout", (e) => {
      if (!list.hidden && !btn.parentElement.contains(e.relatedTarget)) setOpen(false);
    });
    return { btn, isOpen: () => !list.hidden, close: () => setOpen(false) };
  }

  // ---- Menu mobile ----
  function initNav() {
    const modules = initModulesMenu();
    const toggle = document.querySelector(".nav-toggle");
    const nav = document.getElementById("site-nav");
    if (toggle && nav) {
      toggle.addEventListener("click", () => {
        const open = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(open));
      });
    }
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (modules && modules.isOpen()) {
        modules.close();
        modules.btn.focus();
      } else if (nav && toggle && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  // ---- Sommaire : replié sur petit écran, toujours ouvert à côté du contenu ----
  function initTocDetails() {
    const details = document.querySelector(".toc-details");
    if (!details) return;
    const wide = window.matchMedia("(min-width: 62rem)");
    const sync = () => { details.open = wide.matches; };
    sync();
    wide.addEventListener("change", sync);
    details.addEventListener("toggle", () => { if (wide.matches && !details.open) details.open = true; });
    details.addEventListener("click", (e) => {
      if (!wide.matches && e.target.closest("a")) details.open = false;
    });
  }

  // ---- Sommaire : construit à partir des h2[id] du contenu ----
  function initToc() {
    const list = document.querySelector("[data-toc]");
    const content = document.querySelector(".content");
    if (!list || !content) return;
    const headings = [...content.querySelectorAll("h2[id]")];
    headings.forEach((h) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = "#" + h.id;
      // On ignore les badges (Démo, Exo…) dans le libellé du sommaire
      a.textContent = [...h.childNodes]
        .filter((n) => n.nodeType === Node.TEXT_NODE)
        .map((n) => n.textContent)
        .join("")
        .trim();
      li.append(a);
      list.append(li);
    });

    if (!("IntersectionObserver" in window)) return;
    const links = new Map([...list.querySelectorAll("a")].map((a) => [a.hash.slice(1), a]));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((a) => a.classList.remove("is-active"));
          const link = links.get(entry.target.id);
          if (link) link.classList.add("is-active");
        });
      },
      { rootMargin: "-10% 0px -75% 0px" }
    );
    headings.forEach((h) => observer.observe(h));
  }

  // ---- Dernière page d'exercices visitée, pour « Reprendre » sur l'accueil ----
  function rememberLastPage() {
    const m = location.pathname.match(/\/pages\/([^/]+\.html)$/);
    if (!m || !document.querySelector("[data-exercise]")) return;
    const h1 = document.querySelector("h1");
    if (h1) store.set("last", { file: m[1], title: h1.textContent.trim() });
  }

  // ---- Accueil : bande « Reprendre » et jauge globale ----
  function showResume(doneAll, totalAll) {
    const band = document.querySelector("[data-resume]");
    if (!band || totalAll === 0) return;
    const stored = store.get("last", null);
    const last = stored && typeof stored.file === "string" && typeof stored.title === "string" ? stored : null;
    if (doneAll === 0 && !last) return;
    band.hidden = false;
    const count = band.querySelector("[data-resume-count]");
    const meter = band.querySelector(".meter");
    // Aucun exercice réussi : ni compteur ni jauge, seulement le retour à la dernière page
    count.hidden = meter.hidden = doneAll === 0;
    count.textContent =
      `${doneAll} exercice${doneAll > 1 ? "s" : ""} réussi${doneAll > 1 ? "s" : ""} sur ${totalAll}`;
    const pct = Math.min(100, Math.round((doneAll / totalAll) * 100));
    meter.setAttribute("aria-valuenow", String(pct));
    meter.firstElementChild.style.width = pct + "%";
    const link = band.querySelector("[data-resume-link]");
    if (last && /^[\w-]+\.html$/.test(last.file) && last.title.trim()) {
      link.href = "/pages/" + last.file;
      link.textContent = "Reprendre : " + last.title.trim().slice(0, 120);
      link.hidden = false;
    }
  }

  // ---- Fin de module : bilan des exercices de la page ----
  function initModuleSummary() {
    const pager = document.querySelector(".pager");
    const exercises = [...document.querySelectorAll(".exercise[data-exercise]")];
    if (!pager || exercises.length === 0) return;
    const p = document.createElement("p");
    p.className = "module-summary";
    p.setAttribute("role", "status");
    pager.before(p);
    const update = () => {
      const n = exercises.filter((ex) => progress.isDone(ex.dataset.exercise)).length;
      p.textContent = n === exercises.length
        ? `Exercices de cette page : ${n}/${exercises.length}, tous réussis`
        : `Exercices réussis sur cette page : ${n}/${exercises.length}`;
      p.classList.toggle("is-complete", n === exercises.length);
    };
    update();
    document.addEventListener("r102:progress", update);
  }

  // ---- Sidebar : jauge de progression du module courant ----
  function initPageProgress() {
    const box = document.querySelector("[data-page-progress]");
    if (!box) return;
    const prefix = box.dataset.pageProgress + "/";
    const total = Number(box.dataset.total || 0);
    if (total <= 0) return;
    const count = box.querySelector("[data-page-progress-count]");
    const meter = box.querySelector(".meter");
    const update = () => {
      const n = Math.min(total, progress.all().filter((id) => id.startsWith(prefix)).length);
      const pct = Math.round((n / total) * 100);
      count.textContent = n >= total ? "Terminé" : `${n}/${total}`;
      meter.setAttribute("aria-valuenow", String(pct));
      meter.setAttribute("aria-valuetext", `${n} exercice${n > 1 ? "s" : ""} réussi${n > 1 ? "s" : ""} sur ${total}`);
      meter.firstElementChild.style.width = pct + "%";
      box.classList.toggle("is-complete", n >= total);
    };
    update();
    box.hidden = false;
    document.addEventListener("r102:progress", update);
  }

  // ---- Accueil : progression par module ----
  function initModuleProgress() {
    const done = progress.all();
    let doneAll = 0;
    let totalAll = 0;
    document.querySelectorAll("[data-module-progress]").forEach((el) => {
      const prefix = el.dataset.moduleProgress + "/";
      const total = Number(el.dataset.total || 0);
      const n = done.filter((id) => id.startsWith(prefix)).length;
      if (total > 0) {
        totalAll += total;
        doneAll += Math.min(n, total);
        el.textContent = n > 0 ? `${n}/${total} exercice${total > 1 ? "s" : ""} réussi${total > 1 ? "s" : ""}` : `${total} exercice${total > 1 ? "s" : ""}`;
        if (n >= total) el.textContent = "Module terminé";
        el.classList.toggle("is-started", n > 0);
      }
    });
    showResume(doneAll, totalAll);

    const resetBtn = document.querySelector("[data-reset-progress]");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (window.confirm("Effacer ta progression et tes brouillons sur ce navigateur ? Cette action est définitive.")) {
          progress.reset();
          location.reload();
        }
      });
    }
  }

  // ---- Frises / éléments dépliables simples (bouton aria-expanded) ----
  function initToggles() {
    document.querySelectorAll("[data-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const open = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", String(!open));
      });
      // Confort souris : la date placée juste avant le bouton déplie aussi l'entrée (le bouton reste la cible clavier / lecteur d'écran).
      const date = btn.previousElementSibling;
      if (date && date.matches("time")) date.addEventListener("click", () => btn.click());
    });
  }

  // ---- Zones défilables : accessibles au clavier (WCAG 2.1.1) ----
  // Ces conteneurs ont overflow:auto ; les démos sont construites après le chargement : on observe aussi le DOM.
  const SCROLLERS = "pre, .table-wrap, .stage, .code-out, .vp-frame-wrap";
  function makeScrollersFocusable() {
    document.querySelectorAll(SCROLLERS).forEach((el) => {
      if (el.hasAttribute("tabindex")) return;
      el.tabIndex = 0;
    });
  }
  function initScrollers() {
    let pending = false;
    const run = () => { pending = false; makeScrollersFocusable(); };
    const schedule = () => { if (!pending) { pending = true; setTimeout(run, 50); } };
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("resize", schedule);
    schedule();
  }

  // Chaque initialisation est isolée : une erreur dans l'une ne doit pas casser les autres
  document.addEventListener("DOMContentLoaded", () => {
    [
      initThemeToggle, initNav, initToc, initTocDetails, rememberLastPage,
      initModuleSummary, initPageProgress, initModuleProgress, initToggles, initScrollers
    ].forEach((init) => {
      try { init(); } catch (e) { console.error("[R102] " + init.name, e); }
    });
  });
})();
