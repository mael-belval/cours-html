/* ==========================================================================
   hero-build.js — accueil : la page qui se construit (components/HeroBuild.astro)
   1. index.html se tape : chaque balise apparaît dans l'aperçu (rendu brut du navigateur)
   2. style.css se tape : chaque déclaration s'applique en direct
   3. la media query est écrite, puis la fenêtre se rétrécit et la mise en page s'adapte
   L'aperçu est une mini-page de largeur « réelle » (--vw) réduite par zoom (--z),
   pour que la media query (simulée par @container) se déclenche au bon seuil.
   ========================================================================== */
const root = document.querySelector("[data-build]");
if (root) init(root);

function init(root) {
  "use strict";
  const $ = (sel) => root.querySelector(sel);
  const data = JSON.parse($("[data-build-script]").textContent);
  const codes = { html: $('[data-code="html"]'), css: $('[data-code="css"]') };
  const tabs = root.querySelectorAll("[data-tab]");
  const viewport = $(".build__viewport");
  const scroller = $("[data-scroll]");
  const page = $("[data-page]");
  const inspect = $("[data-inspect]");
  const inspectLabel = inspect.querySelector("span");
  const log = $("[data-log]");
  const size = $("[data-size]");
  const button = $("[data-replay]");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const steps = data.css.map((l) => l.on).filter(Boolean);
  const STOP = Symbol("stop");
  const NARROW = 360;
  const SPEED = { html: 24, css: 20 }; // ms par groupe de 3 caractères

  const caret = document.createElement("span");
  caret.className = "build__caret";

  const cursors = {};
  root.querySelectorAll("[data-cursor]").forEach((el) => {
    cursors[el.dataset.cursor] = { el, x: 0, y: 0, target: null, on: false, placed: false };
  });

  let run = 0;          // identifiant de la lecture en cours (une nouvelle lecture annule l'ancienne)
  let playing = false;
  let z = 1;            // facteur de zoom de l'aperçu
  let wide = 720;       // largeur « bureau » simulée, en px CSS
  let t0 = 0;
  let inspected = null; // élément entouré par l'inspecteur
  let raf = 0;

  const elOf = (name) => (name === "page" ? page : page.querySelector(`[data-el="${name}"]`));

  // ---- Coloration syntaxique (lignes simples, écrites pour cette démo) ----
  function htmlTokens(line) {
    const out = [];
    const re = /<[\/!]?[a-zA-Z0-9]+|\s[a-z-]+(?==)|=|"[^"]*"|\/?>|[^<>="]+/g;
    for (const [t] of line.matchAll(re)) {
      const cls = t[0] === "<" || t[0] === ">" || t === "/>" ? "tag"
        : t[0] === '"' ? "str"
        : t === "=" ? "p"
        : /^\s[a-z-]+$/.test(t) ? "attr" : "txt";
      out.push([cls, t]);
    }
    return out;
  }
  function cssTokens(line) {
    const out = [];
    const indent = line.match(/^\s*/)[0];
    let rest = line.slice(indent.length);
    if (indent) out.push(["", indent]);
    if (rest.startsWith("@")) {
      const sp = rest.indexOf(" ");
      const br = rest.lastIndexOf("{");
      return [...out, ["at", rest.slice(0, sp)], ["val", rest.slice(sp, br)], ["p", rest.slice(br)]];
    }
    const br = rest.indexOf("{");
    if (br >= 0) {
      out.push(["sel", rest.slice(0, br)], ["p", rest.slice(br, br + 1)]);
      rest = rest.slice(br + 1);
    }
    const re = /(\s*)([a-z-]+)(\s*:\s*)([^;]+)(;)|(\s*\}\s*)|(\s+)/g;
    for (const m of rest.matchAll(re)) {
      if (m[6] || m[7]) out.push(["p", m[6] || m[7]]);
      else out.push(["", m[1]], ["prop", m[2]], ["p", m[3]], ["val", m[4]], ["p", m[5]]);
    }
    return out.filter((t) => t[1]);
  }
  const tokenize = { html: htmlTokens, css: cssTokens };

  function span(cls, text) {
    const s = document.createElement("span");
    if (cls) s.className = "tk-" + cls;
    s.textContent = text;
    return s;
  }
  function writeAll(lang) {
    const pre = codes[lang];
    pre.textContent = "";
    data[lang].forEach((line, i) => {
      if (i) pre.append("\n");
      tokenize[lang](line.t).forEach(([cls, t]) => pre.append(span(cls, t)));
    });
    pre.scrollTop = 0;
  }

  // ---- Onglets, journal, taille ----
  function setTab(lang) {
    tabs.forEach((t) => t.classList.toggle("is-active", t.dataset.tab === lang));
    Object.entries(codes).forEach(([k, pre]) => { pre.hidden = k !== lang; });
  }
  function say(html, ok) {
    const li = document.createElement("li");
    const s = ((performance.now() - t0) / 1000).toFixed(2).replace(".", ",");
    li.innerHTML = `<span class="build__time">${s} s</span> ${html}`;
    if (ok) li.classList.add("is-ok");
    log.append(li);
    while (log.children.length > 4) log.firstElementChild.remove();
  }
  function showSize() {
    size.textContent = Math.round(parseFloat(getComputedStyle(page).width)) + " px";
  }

  // ---- Mise à l'échelle de l'aperçu ----
  function fit() {
    const avail = scroller.clientWidth;
    if (!avail) return;
    wide = Math.round(Math.min(760, Math.max(560, avail / 0.8)));
    z = avail / wide;
    page.style.setProperty("--vw", wide + "px");
    page.style.setProperty("--z", z.toFixed(4));
    showSize();
  }

  // ---- Curseurs et inspecteur : suivent leur cible à chaque image ----
  function rel(el) {
    const v = viewport.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { x: r.left - v.left, y: r.top - v.top, w: r.width, h: r.height };
  }
  function frame() {
    for (const c of Object.values(cursors)) {
      if (!c.on || !c.target) continue;
      let tx, ty;
      if (c.target === "edge") {
        const r = rel(page);
        tx = r.x + r.w - 4;
        ty = Math.min(r.y + r.h, viewport.clientHeight) / 2;
      } else {
        const r = rel(c.target);
        tx = r.x + Math.min(r.w * 0.5, 48);
        ty = r.y + Math.min(r.h * 0.6, 22);
      }
      if (!c.placed) { c.x = tx + 30; c.y = ty + 40; c.placed = true; }
      c.x += (tx - c.x) * 0.16;
      c.y += (ty - c.y) * 0.16;
      c.el.style.transform = `translate(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px)`;
    }
    if (inspected) {
      const r = rel(inspected);
      inspect.style.transform = `translate(${r.x}px, ${r.y}px)`;
      inspect.style.width = r.w + "px";
      inspect.style.height = r.h + "px";
      const cls = inspected === page ? "" : [...inspected.classList].filter((c) => c !== "is-on").map((c) => "." + c).join("");
      const name = inspected === page ? "body" : inspected.tagName.toLowerCase() + cls;
      inspectLabel.textContent = `${name} ${Math.round(r.w / z)} × ${Math.round(r.h / z)}`;
      inspect.classList.toggle("is-inside", r.y < 22);
      // L'étiquette reste dans l'aperçu quand l'élément touche le bord droit
      const over = r.x + inspectLabel.offsetWidth + 4 - viewport.clientWidth;
      inspectLabel.style.translate = over > 0 ? `${-over}px 0` : "";
    }
    if (page.classList.contains("is-moving")) showSize();
    raf = requestAnimationFrame(frame);
  }
  function cursor(name, target, color) {
    for (const [k, c] of Object.entries(cursors)) {
      c.on = k === name;
      c.el.classList.toggle("is-on", c.on);
      if (!c.on) c.placed = false;
    }
    if (name) {
      cursors[name].target = target;
      inspect.style.setProperty("--ic", color);
    }
  }
  function point(el, keepCursor) {
    const c = Object.values(cursors).find((k) => k.on);
    if (c && !keepCursor) c.target = el;
    inspected = el;
    inspect.classList.add("is-on");
    follow(el);
  }
  // Pendant l'animation, la mini-page défile pour garder l'élément en cours visible
  function follow(el) {
    if (!playing || el === page) return;
    const v = scroller.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (r.bottom > v.bottom - 8) scroller.scrollBy({ top: r.bottom - v.bottom + 16, behavior: reduce.matches ? "auto" : "smooth" });
    else if (r.top < v.top) scroller.scrollBy({ top: r.top - v.top - 8, behavior: reduce.matches ? "auto" : "smooth" });
  }

  // ---- FLIP : les éléments déplacés par un changement glissent vers leur nouvelle place ----
  function flip(change) {
    const els = [...page.querySelectorAll("[data-flip]")];
    const before = new Map(els.map((e) => [e, e.getBoundingClientRect()]));
    change();
    if (reduce.matches) return;
    for (const e of els) {
      const a = before.get(e);
      const b = e.getBoundingClientRect();
      if (!a.width || !b.width) continue;
      const dx = (a.left - b.left) / z;
      const dy = (a.top - b.top) / z;
      if (Math.abs(dx) + Math.abs(dy) < 1) continue;
      e.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }],
        { duration: 500, easing: "cubic-bezier(.2, .8, .2, 1)" });
    }
  }

  // ---- États ----
  function reset() {
    codes.html.textContent = "";
    codes.css.textContent = "";
    log.textContent = "";
    scroller.scrollTop = 0;
    page.classList.remove(...steps, "is-narrow");
    page.querySelectorAll("[data-el]").forEach((e) => e.classList.remove("is-on"));
    setTab("html");
  }
  function finish() {
    run++;
    playing = false;
    cancelAnimationFrame(raf);
    cursor(null);
    inspected = null;
    inspect.classList.remove("is-on");
    caret.remove();
    root.classList.remove("is-playing", "is-pending");
    page.classList.remove("is-narrow", "is-moving");
    page.classList.add(...steps);
    writeAll("html");
    writeAll("css");
    setTab("css");
    if (!log.children.length) {
      t0 = performance.now();
      say("GET /index.html <b>200 OK</b>");
      say("GET /style.css <b>200 OK</b>");
      say("Rendu terminé : la page est prête.", true);
    }
    fit();
    button.textContent = reduce.matches && !button.dataset.played ? "Voir la page se construire" : "Rejouer l'animation";
    button.hidden = false;
  }

  async function play() {
    const id = ++run;
    const wait = (ms) => new Promise((res, rej) => setTimeout(() => (id === run ? res() : rej(STOP)), ms));
    playing = true;
    button.dataset.played = "1";
    button.textContent = "Passer l'animation";
    button.hidden = false;
    reset();
    root.classList.add("is-playing");
    root.classList.remove("is-pending");
    fit();
    t0 = performance.now();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);

    async function type(lang, apply) {
      const pre = codes[lang];
      pre.append(caret);
      for (const line of data[lang]) {
        // On suit la frappe, sauf si l'étudiant a fait défiler le code vers le haut
        const stick = pre.scrollHeight - pre.scrollTop - pre.clientHeight < 60;
        if (line.at) point(elOf(line.at));
        if (line.fixed) {
          tokenize[lang](line.t).forEach(([cls, text]) => pre.insertBefore(span(cls, text), caret));
          pre.insertBefore(document.createTextNode("\n"), caret);
          if (stick) pre.scrollTop = pre.scrollHeight;
          continue;
        }
        for (const [cls, text] of tokenize[lang](line.t)) {
          const s = span(cls, "");
          pre.insertBefore(s, caret);
          if (!text.trim()) { s.textContent = text; continue; }
          for (let k = 3; k < text.length + 3; k += 3) {
            s.textContent = text.slice(0, k);
            await wait(SPEED[lang]);
          }
        }
        if (line.on || line.act) await apply(line);
        pre.insertBefore(document.createTextNode("\n"), caret);
        if (stick) pre.scrollTop = pre.scrollHeight;
        await wait(line.on ? 120 : 40);
      }
      caret.remove();
    }

    try {
      await wait(450);
      say("GET /index.html <b>200 OK</b>");
      cursor("html", page, "var(--m2)");
      point(page);
      await wait(350);
      await type("html", async (line) => {
        const el = elOf(line.on);
        flip(() => el.classList.add("is-on"));
        if (!reduce.matches) {
          el.animate([{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "none" }],
            { duration: 350, easing: "ease-out" });
        }
        point(el);
      });
      const n = page.querySelectorAll("*").length + 1;
      say(`DOM construit : ${n} éléments, aucun style`);
      await wait(600);

      setTab("css");
      say("GET /style.css <b>200 OK</b>");
      cursor("css", page, "var(--m3)");
      await type("css", async (line) => {
        if (line.on) {
          flip(() => page.classList.add(line.on));
          return;
        }
        if (line.act === "resize") {
          say("@media enregistrée : la fenêtre fait plus de 540 px, elle ne s'applique pas encore");
          await wait(700);
          cursor("resp", "edge", "var(--m6)");
          point(page, true);
          await wait(600);
          page.classList.add("is-narrow", "is-moving");
          say(`Fenêtre réduite à ${NARROW} px : la media query s'applique`);
          await wait(2400);
          page.classList.remove("is-narrow");
          say("Fenêtre élargie : retour à trois colonnes");
          await wait(1300);
          page.classList.remove("is-moving");
        }
      });
      say("Rendu terminé : la page est prête.", true);
      await wait(400);
      finish();
    } catch (e) {
      if (e !== STOP) throw e;
    }
  }

  button.addEventListener("click", () => (playing ? finish() : play()));
  // Les onglets sont cliquables : choisir un fichier interrompt l'animation et l'affiche en entier
  tabs.forEach((t) => t.addEventListener("click", () => {
    if (playing) finish();
    setTab(t.dataset.tab);
  }));
  new ResizeObserver(fit).observe(scroller);

  if (reduce.matches) finish();
  else play();
}
