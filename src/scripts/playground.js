/* ==========================================================================
   playground.js — éditeur HTML/CSS avec aperçu en direct
   Utilisation :
     <div class="playground" data-playground data-id="unique-id">
       <script type="text/plain" data-lang="html"> ...code HTML... </script>
       <script type="text/plain" data-lang="css">  ...code CSS...  </script>
     </div>
   Options (attributs data-*) :
     data-id       → sauvegarde le brouillon dans le navigateur
     data-head     → HTML injecté dans le <head> de l'aperçu (ex : lien Bootstrap)
     data-stacked  → éditeur au-dessus de l'aperçu
     data-tab-scripts → autorise les scripts dans l'onglet « Ouvrir » seulement (origine opaque)
     data-height   → hauteur minimale, au moins 24rem (ex : "30rem")
   ========================================================================== */
(function () {
  "use strict";

  const BASE_CSS =
    "body{font-family:system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;line-height:1.5;margin:1rem;color:#1d1d1f;background:#fff}";

  let counter = 0;

  // Politique d'isolation commune à tous les aperçus (intégré, hors écran, nouvel onglet) :
  // le code saisi ne s'exécute jamais avec les droits du site.
  //  - SANDBOX_EMBED : aperçu intégré. `allow-same-origin` est nécessaire pour que les exercices
  //    lisent le DOM de l'aperçu ; il est sûr ici car `allow-scripts` est absent (aucun script
  //    ne peut tourner, donc aucun accès à localStorage ni à window.parent).
  //  - SANDBOX_TAB : aperçu ouvert dans un nouvel onglet. L'iframe est SANS `allow-same-origin` :
  //    origine opaque, aucun accès au stockage du site, et SANS `allow-scripts`.
  //  - `allow-popups` seul (sans `allow-popups-to-escape-sandbox`) : un lien target="_blank" de
  //    l'aperçu s'ouvre dans une fenêtre qui HÉRITE du bac à sable (pas de script, origine
  //    opaque en onglet). Sans `escape`, la page ouverte ne retrouve jamais les droits du site.
  //  - CSP_META : défense en profondeur, interdit scripts, objets et envois de formulaire.
  const SANDBOX_EMBED = "allow-same-origin allow-popups";
  const SANDBOX_TAB = "allow-popups";
  //  - Exception documentée : `data-tab-scripts` (une seule démo, « source ou DOM ») autorise
  //    les scripts UNIQUEMENT dans l'onglet, en origine opaque (SANDBOX_TAB_SCRIPTS) : ils ne
  //    voient ni le stockage ni la page du site. L'aperçu intégré reste sans script.
  const SANDBOX_TAB_SCRIPTS = "allow-scripts allow-popups";
  const CSP_META = `<meta http-equiv="Content-Security-Policy" content="script-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'; connect-src 'none'; frame-src 'none'">`;

  function escapeAttr(text) {
    return text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  // Adresses Blob ouvertes dans un onglet : libérées après usage ou au départ de la page
  const blobUrls = new Set();
  function releaseBlob(url) {
    if (blobUrls.delete(url)) URL.revokeObjectURL(url);
  }
  window.addEventListener("pagehide", () => [...blobUrls].forEach(releaseBlob));

  // Page-enveloppe d'un nouvel onglet : elle ne contient que du code du site (aucun script) et
  // affiche l'aperçu dans une iframe à origine opaque. L'adresse blob: de l'onglet hérite de
  // l'origine du site ; c'est pourquoi le code saisi ne doit jamais y être écrit directement.
  // Le CSP de l'enveloppe est hérité par l'iframe srcdoc : deuxième barrière contre les scripts.
  function tabWrapper(doc, title, scripts) {
    return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">${scripts ? "" : CSP_META}<title>${escapeAttr(title)}</title>` +
      `<style>html,body{height:100%;margin:0}iframe{display:block;width:100%;height:100%;border:0}</style></head>` +
      `<body><iframe title="${escapeAttr(title)}" sandbox="${scripts ? SANDBOX_TAB_SCRIPTS : SANDBOX_TAB}" srcdoc="${escapeAttr(doc)}"></iframe></body></html>`;
  }

  // Retire l'indentation commune (le code est indenté dans le fichier HTML de la page)
  function dedent(text) {
    const lines = text.replace(/^\n+|\s+$/g, "").split("\n");
    const indents = lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length);
    const min = indents.length ? Math.min(...indents) : 0;
    return lines.map((l) => l.slice(min)).join("\n");
  }

  function buildDoc(html, css, head, scripts) {
    // Ressources du site (ex : /vendor/…) : adresse absolue, pour qu'elles se chargent aussi depuis un blob
    const absHead = (head || "").replace(/(href|src)="\//g, `$1="${location.origin}/`);
    const style = `${scripts ? "" : CSP_META}<style>${BASE_CSS}</style>${absHead}<style>${css}</style>`;
    if (/<html[\s>]/i.test(html)) {
      // Document complet écrit par l'étudiant : on injecte les styles dans son <head>
      if (/<\/head>/i.test(html)) return html.replace(/<\/head>/i, style + "</head>");
      return html.replace(/<html([^>]*)>/i, `<html$1><head>${style}</head>`);
    }
    return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">${style}</head><body>${html}</body></html>`;
  }

  function create(root) {
    if (root._pg) return root._pg;

    const id = root.dataset.id || null;
    const sources = {};
    root.querySelectorAll('script[type="text/plain"][data-lang]').forEach((s) => {
      // Un « </script » dans le code est écrit « <\/script » dans la page pour ne pas fermer la balise
      sources[s.dataset.lang] = dedent(s.textContent.replace(/<\\\/script/gi, "</script"));
      s.remove();
    });
    const langs = Object.keys(sources);
    if (!langs.length) sources.html = "";
    const initial = { ...sources };
    // Un brouillon n'est repris que s'il a la forme attendue (langue connue → chaîne)
    const raw = id && window.R102 ? window.R102.store.get("pg:" + id, null) : null;
    const saved = raw && typeof raw === "object" && !Array.isArray(raw) ? {} : null;
    if (saved) Object.keys(initial).forEach((l) => { if (typeof raw[l] === "string") saved[l] = raw[l]; });
    const values = { ...initial, ...(saved || {}) };

    const uid = "pg" + ++counter;
    root.classList.toggle("playground--stacked", root.hasAttribute("data-stacked"));

    // --- Barre d'onglets ---
    const bar = document.createElement("div");
    bar.className = "playground__bar";
    const tablist = document.createElement("div");
    tablist.setAttribute("role", "tablist");
    tablist.setAttribute("aria-label", "Fichiers");
    bar.append(tablist);

    const editors = document.createElement("div");
    editors.className = "playground__editors";

    const textareas = {};
    const tabs = {};
    Object.keys(values).forEach((lang, i) => {
      const tab = document.createElement("button");
      tab.type = "button";
      tab.className = "playground__tab";
      tab.id = `${uid}-tab-${lang}`;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", `${uid}-panel-${lang}`);
      tab.setAttribute("aria-selected", String(i === 0));
      tab.tabIndex = i === 0 ? 0 : -1;
      tab.textContent = lang === "html" ? "index.html" : lang === "css" ? "styles.css" : lang;
      tablist.append(tab);
      tabs[lang] = tab;

      const ta = document.createElement("textarea");
      ta.className = "code";
      ta.setAttribute("aria-labelledby", tab.id);
      const panel = document.createElement("div");
      panel.id = `${uid}-panel-${lang}`;
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tab.id);
      panel.hidden = i !== 0;
      ta.spellcheck = false;
      ta.autocapitalize = "off";
      ta.setAttribute("autocomplete", "off");
      ta.value = values[lang];
      if (root.dataset.height) ta.style.minHeight = `max(24rem, ${root.dataset.height})`;
      panel.append(ta);
      editors.append(panel);
      textareas[lang] = ta;

      tab.addEventListener("click", () => select(lang));
    });

    // Aide au clavier : visible, et lue avec chaque éditeur (pas de piège au clavier)
    const kbdHint = document.createElement("p");
    kbdHint.className = "playground__hint";
    kbdHint.id = `${uid}-hint`;
    kbdHint.textContent = "Clavier : Tab insère une indentation ; Échap puis Tab (ou Maj + Tab) quitte l'éditeur.";
    editors.append(kbdHint);
    Object.values(textareas).forEach((t) => t.setAttribute("aria-describedby", kbdHint.id));

    function select(lang) {
      Object.keys(tabs).forEach((l) => {
        const on = l === lang;
        tabs[l].setAttribute("aria-selected", String(on));
        tabs[l].tabIndex = on ? 0 : -1;
        textareas[l].parentElement.hidden = !on;
      });
    }

    // Flèches gauche/droite entre onglets (motif ARIA « tabs »)
    tablist.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const list = Object.keys(tabs);
      const cur = list.findIndex((l) => tabs[l].getAttribute("aria-selected") === "true");
      const next = list[(cur + (e.key === "ArrowRight" ? 1 : list.length - 1)) % list.length];
      select(next);
      tabs[next].focus();
    });

    // --- Actions ---
    const actions = document.createElement("div");
    actions.className = "playground__actions";
    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "btn btn--sm";
    resetBtn.textContent = "Réinitialiser";
    const openBtn = document.createElement("button");
    openBtn.type = "button";
    openBtn.className = "btn btn--sm";
    openBtn.textContent = "Ouvrir ↗";
    openBtn.title = "Ouvrir l'aperçu dans un nouvel onglet";
    actions.append(resetBtn, openBtn);
    // data-hide-preview : le résultat reste masqué tant que l'étudiant ne l'a pas demandé
    let revealBtn = null;
    if (root.hasAttribute("data-hide-preview")) {
      revealBtn = document.createElement("button");
      revealBtn.type = "button";
      revealBtn.className = "btn btn--sm";
      revealBtn.setAttribute("aria-expanded", "false");
      revealBtn.textContent = "Afficher le résultat";
      actions.prepend(revealBtn);
    }
    bar.append(actions);

    // --- Aperçu ---
    const preview = document.createElement("div");
    preview.className = "playground__preview";
    const label = document.createElement("div");
    label.className = "playground__label";
    label.textContent = "Aperçu";
    label.setAttribute("aria-hidden", "true");
    const iframe = document.createElement("iframe");
    // Titre distinct par aperçu : celui de l'exercice ou de la section qui le contient
    const owner = root.closest("[data-exercise]")?.querySelector("h3");
    iframe.title = owner ? `Aperçu : ${owner.textContent.replace(/\s+/g, " ").trim()}` : `Aperçu du code ${counter}`;
    iframe.loading = "lazy";
    // Voir SANDBOX_EMBED : pas de allow-scripts, donc le code de l'aperçu n'exécute pas de JavaScript.
    iframe.setAttribute("sandbox", SANDBOX_EMBED);
    if (root.dataset.height) iframe.style.minHeight = `max(24rem, ${root.dataset.height})`;
    preview.append(label, iframe);

    const body = document.createElement("div");
    body.className = "playground__body";
    body.append(editors, preview);

    root.textContent = "";
    root.append(bar, body);

    if (revealBtn) {
      preview.hidden = true;
      root.classList.add("playground--no-preview");
      revealBtn.addEventListener("click", () => {
        const show = preview.hidden;
        preview.hidden = !show;
        root.classList.toggle("playground--no-preview", !show);
        revealBtn.setAttribute("aria-expanded", String(show));
        revealBtn.textContent = show ? "Masquer le résultat" : "Afficher le résultat";
      });
    }

    // --- Rendu ---
    const listeners = [];
    const changeListeners = [];
    const resetListeners = [];
    function code() {
      const out = {};
      Object.keys(textareas).forEach((l) => (out[l] = textareas[l].value));
      return out;
    }
    // Rendu paresseux : un aperçu n'est construit que lorsqu'il approche de l'écran (ou dès qu'on en a besoin :
    // modification du code, « Vérifier », « Ouvrir »). Une page à douze éditeurs ne charge donc pas douze documents
    // (et les feuilles qu'ils référencent, comme Bootstrap) à l'ouverture.
    let rendered = false;
    let markReady;
    const ready = new Promise((resolve) => { markReady = resolve; });
    function render() {
      rendered = true;
      const c = code();
      // Une iframe `loading=lazy` hors écran ne se charge jamais sous WebKit : dès qu'on rend, on la rend « eager »
      // (sinon « Vérifier » ou « Ouvrir » attendraient indéfiniment l'événement load)
      iframe.loading = "eager";
      iframe.srcdoc = buildDoc(c.html || "", c.css || "", root.dataset.head);
    }
    /** Rend l'aperçu s'il ne l'est pas encore ; la promesse se résout quand il est chargé. */
    function ensureRendered() {
      if (!rendered) render();
      return ready;
    }
    iframe.addEventListener("load", () => {
      // Les liens de l'aperçu ne doivent pas faire naviguer l'iframe hors de l'exercice
      const doc = iframe.contentDocument;
      if (doc) {
        doc.addEventListener("click", (e) => {
          const a = e.target.closest && e.target.closest("a[href]");
          if (a && a.target !== "_blank") e.preventDefault();
          if (a && a.target === "_blank") a.rel = "noopener noreferrer";
          if (e.target.closest && e.target.closest("form button, input[type=submit]")) e.preventDefault();
        });
        doc.addEventListener("submit", (e) => e.preventDefault());
      }
      markReady();
      listeners.forEach((fn) => fn(api));
    });

    let timer = null;
    let userEdited = !!saved && Object.keys(saved).length > 0;
    Object.values(textareas).forEach((ta) => {
      ta.addEventListener("input", () => {
        userEdited = true;
        changeListeners.forEach((fn) => fn(api));
        clearTimeout(timer);
        timer = setTimeout(() => {
          render();
          if (id && window.R102) window.R102.store.set("pg:" + id, code());
        }, 300);
      });

      // Tab insère une indentation ; Échap puis Tab permet de sortir de l'éditeur
      let escaped = false;
      ta.addEventListener("focus", () => { escaped = false; });
      ta.addEventListener("keydown", (e) => {
        if (e.key === "Escape") { escaped = true; return; }
        if (e.key === "Tab" && !escaped && !e.shiftKey) {
          e.preventDefault();
          const { selectionStart: s, selectionEnd: end } = ta;
          ta.setRangeText("  ", s, end, "end");
          ta.dispatchEvent(new Event("input"));
        }
        if (e.key !== "Escape") escaped = false;
      });
    });

    resetBtn.addEventListener("click", () => {
      Object.keys(textareas).forEach((l) => (textareas[l].value = initial[l] || ""));
      if (id && window.R102) window.R102.store.remove("pg:" + id);
      userEdited = false;
      clearTimeout(timer);
      resetListeners.forEach((fn) => fn(api));
      render();
    });

    openBtn.addEventListener("click", () => {
      const c = code();
      const title = iframe.title || "Aperçu";
      const tabScripts = root.hasAttribute("data-tab-scripts");
      const blob = new Blob([tabWrapper(buildDoc(c.html || "", c.css || "", root.dataset.head, tabScripts), title, tabScripts)], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      blobUrls.add(url);
      // `noopener` : window.open renvoie alors toujours null, on ne peut pas détecter un pop-up bloqué.
      window.open(url, "_blank", "noopener");
      // L'onglet a eu le temps de charger : on libère la mémoire (et à la fermeture de la page, voir pagehide)
      setTimeout(() => releaseBlob(url), 60000);
    });

    const api = {
      root,
      iframe,
      code,
      initial,
      get doc() { return iframe.contentDocument; },
      get win() { return iframe.contentWindow; },
      get edited() { return userEdited; },
      onRender(fn) { listeners.push(fn); },
      onChange(fn) { changeListeners.push(fn); },
      onReset(fn) { resetListeners.push(fn); },
      render,
      ensureRendered,
      get rendered() { return rendered; },
      setCode(lang, value) {
        if (textareas[lang]) {
          textareas[lang].value = value;
          userEdited = true;
          changeListeners.forEach((fn) => fn(api));
          render();
        }
      }
    };
    root._pg = api;
    // Sans IntersectionObserver, ou si une valeur est déjà enregistrée à reprendre, on rend tout de suite
    if (!("IntersectionObserver" in window)) render();
    else {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) { io.disconnect(); if (!rendered) render(); }
      }, { rootMargin: "400px 0px" });
      io.observe(root);
    }
    return api;
  }

  window.Playground = { create };

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-playground]").forEach(create);
  });
})();
