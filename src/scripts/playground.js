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
     data-height   → hauteur minimale, au moins 24rem (ex : "30rem")
   ========================================================================== */
(function () {
  "use strict";

  const BASE_CSS =
    "body{font-family:system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;line-height:1.5;margin:1rem;color:#1d1d1f;background:#fff}";

  let counter = 0;

  // Retire l'indentation commune (le code est indenté dans le fichier HTML de la page)
  function dedent(text) {
    const lines = text.replace(/^\n+|\s+$/g, "").split("\n");
    const indents = lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length);
    const min = indents.length ? Math.min(...indents) : 0;
    return lines.map((l) => l.slice(min)).join("\n");
  }

  function buildDoc(html, css, head) {
    // Ressources du site (ex : /vendor/…) : adresse absolue, pour qu'elles se chargent aussi depuis un blob
    const absHead = (head || "").replace(/(href|src)="\//g, `$1="${location.origin}/`);
    const style = `<style>${BASE_CSS}</style>${absHead}<style>${css}</style>`;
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
    // allow-same-origin : nécessaire pour que les exercices puissent inspecter l'aperçu.
    // Pas de allow-scripts : le code de l'aperçu n'exécute pas de JavaScript.
    iframe.setAttribute("sandbox", "allow-same-origin allow-popups allow-popups-to-escape-sandbox");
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
    function code() {
      const out = {};
      Object.keys(textareas).forEach((l) => (out[l] = textareas[l].value));
      return out;
    }
    function render() {
      const c = code();
      iframe.srcdoc = buildDoc(c.html || "", c.css || "", root.dataset.head);
    }
    iframe.addEventListener("load", () => {
      // Les liens de l'aperçu ne doivent pas faire naviguer l'iframe hors de l'exercice
      const doc = iframe.contentDocument;
      if (doc) {
        doc.addEventListener("click", (e) => {
          const a = e.target.closest && e.target.closest("a[href]");
          if (a && a.target !== "_blank") e.preventDefault();
          if (e.target.closest && e.target.closest("form button, input[type=submit]")) e.preventDefault();
        });
        doc.addEventListener("submit", (e) => e.preventDefault());
      }
      listeners.forEach((fn) => fn(api));
    });

    let timer = null;
    let userEdited = !!saved && Object.keys(saved).length > 0;
    Object.values(textareas).forEach((ta) => {
      ta.addEventListener("input", () => {
        userEdited = true;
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
      render();
    });

    openBtn.addEventListener("click", () => {
      const c = code();
      const blob = new Blob([buildDoc(c.html || "", c.css || "", root.dataset.head)], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener");
      // L'onglet a eu le temps de charger : on libère la mémoire
      setTimeout(() => URL.revokeObjectURL(url), 60000);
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
      render,
      setCode(lang, value) {
        if (textareas[lang]) {
          textareas[lang].value = value;
          render();
        }
      }
    };
    root._pg = api;
    render();
    return api;
  }

  window.Playground = { create };

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-playground]").forEach(create);
  });
})();
