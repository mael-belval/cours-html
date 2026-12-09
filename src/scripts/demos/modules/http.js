/* Démos — M1 — Internet et HTTP */
import { h, control, select } from "../util.js";

export const DEMOS = {};

/* ===================== M1 — Requête HTTP ===================== */
DEMOS.http = (root) => {
  const routes = {
    "/": { status: "200 OK", type: "text/html; charset=utf-8", body: "<!DOCTYPE html>\n<html lang=\"fr\">\n  <head><title>Accueil</title>…" },
    "/css/styles.css": { status: "200 OK", type: "text/css", body: "body {\n  font-family: sans-serif;\n}…" },
    "/img/logo.png": { status: "200 OK", type: "image/png", body: "‰PNG… (données binaires)" },
    "/page-qui-nexiste-pas": { status: "404 Not Found", type: "text/html", body: "<h1>Page introuvable</h1>" },
    "/admin": { status: "403 Forbidden", type: "text/html", body: "<h1>Accès refusé</h1>" },
    "/ancienne-page": { status: "301 Moved Permanently", type: "—", body: "(pas de corps : le navigateur suit l'en-tête Location)", extra: "Location: /nouvelle-page\n" }
  };
  const pathSel = select(Object.keys(routes));
  const methodSel = select(["GET", "POST"]);
  const sendBtn = h("button", { type: "button", class: "btn btn--primary", text: "Envoyer la requête" });
  const packet = h("span", { class: "http-packet", "aria-hidden": "true" });
  const reqPre = h("pre", { class: "code-out" });
  const resPre = h("pre", { class: "code-out" });
  const live = h("p", { class: "visually-hidden", role: "status" });

  root.append(
    h("div", { class: "controls" }, control("Méthode", methodSel), control("Ressource demandée", pathSel)),
    sendBtn,
    h("div", { class: "http-lanes" },
      h("div", { class: "http-node" }, "Client", h("span", { text: "navigateur" })),
      h("div", { class: "http-wire" }, packet),
      h("div", { class: "http-node" }, "Serveur", h("span", { text: "Apache, nginx…" }))
    ),
    h("div", { class: "http-log" },
      h("div", {}, h("h3", { text: "Requête (client → serveur)" }), reqPre),
      h("div", {}, h("h3", { text: "Réponse (serveur → client)" }), resPre)
    ),
    live
  );

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  sendBtn.addEventListener("click", () => {
    const path = pathSel.value;
    const method = methodSel.value;
    const r = routes[path];
    reqPre.textContent = `${method} ${path} HTTP/2\nHost: www.mon-site.fr\nUser-Agent: Mozilla/5.0 (…)\nAccept: ${r.type === "text/css" ? "text/css" : r.type.startsWith("image") ? "image/*" : "text/html"}${method === "POST" ? "\nContent-Type: application/x-www-form-urlencoded\n\nnom=Ada&message=Bonjour" : ""}`;
    resPre.textContent = "…";
    sendBtn.disabled = true;
    packet.className = "http-packet";
    packet.textContent = method;
    void packet.offsetWidth;
    packet.classList.add("go-right");
    setTimeout(() => {
      packet.className = "http-packet";
      packet.textContent = r.status.split(" ")[0];
      void packet.offsetWidth;
      packet.classList.add("go-left");
      setTimeout(() => {
        resPre.textContent = `HTTP/2 ${r.status}\nContent-Type: ${r.type}\n${r.extra || ""}Date: ${new Date().toUTCString()}\n\n${r.body}`;
        live.textContent = `Réponse reçue : ${r.status}`;
        sendBtn.disabled = false;
      }, reduce ? 0 : 1000);
    }, reduce ? 0 : 1100);
  });
};

/* ===================== M1 — Chargement d'une page ===================== */
DEMOS["page-load"] = (root) => {
  // start/dur en ms (échelle fictive), dep = index de l'étape qui la déclenche
  const steps = [
    { name: "DNS", label: "Résolution DNS", start: 0, dur: 60, cls: "dns", who: "client ⇄ serveur DNS",
      text: "Le navigateur ne connaît que le nom <code>www.mon-site.fr</code>. Il demande au DNS l'adresse IP correspondante.",
      code: "Question : www.mon-site.fr ?\nRéponse  : 93.184.216.34" },
    { name: "TCP + TLS", label: "Connexion (TCP + TLS)", start: 60, dur: 90, cls: "conn", who: "client ⇄ serveur",
      text: "Le navigateur ouvre une connexion avec l'IP trouvée (port 443) et la chiffre (HTTPS).",
      code: "SYN → SYN-ACK → ACK\nTLS : certificat vérifié, clés échangées" },
    { name: "GET /", label: "GET /", start: 150, dur: 110, cls: "html", who: "client → serveur",
      text: "Il demande la page d'accueil. Le serveur renvoie le HTML : c'est le <strong>seul</strong> fichier connu au départ.",
      code: "GET / HTTP/2\nHost: www.mon-site.fr\n\n← 200 OK  text/html (4 Ko)" },
    { name: "Lecture du HTML", label: "Analyse du HTML (parsing)", start: 260, dur: 30, cls: "parse", who: "navigateur",
      text: "Il lit le HTML de haut en bas, construit le DOM et <strong>découvre</strong> les autres fichiers à télécharger : CSS, image, script.",
      code: "<link rel=\"stylesheet\" href=\"css/style.css\">\n<img src=\"img/logo.png\">\n<script src=\"js/main.js\" defer></script>" },
    { name: "GET style.css", label: "GET /css/style.css", start: 290, dur: 80, cls: "css", who: "client → serveur",
      text: "Les fichiers découverts sont demandés <strong>en parallèle</strong>, chacun avec sa propre requête GET.",
      code: "GET /css/style.css HTTP/2\n← 200 OK  text/css (12 Ko)" },
    { name: "GET logo.png", label: "GET /img/logo.png", start: 290, dur: 130, cls: "img", who: "client → serveur",
      text: "L'image est plus lourde : elle arrive plus tard, sans bloquer le reste.",
      code: "GET /img/logo.png HTTP/2\n← 200 OK  image/png (48 Ko)" },
    { name: "GET main.js", label: "GET /js/main.js", start: 290, dur: 100, cls: "js", who: "client → serveur",
      text: "Le script est téléchargé, puis exécuté (avec <code>defer</code>, une fois le HTML analysé).",
      code: "GET /js/main.js HTTP/2\n← 200 OK  text/javascript (20 Ko)" },
    { name: "Affichage", label: "Rendu : CSS appliqué + mise en page + pixels", start: 420, dur: 40, cls: "paint", who: "navigateur",
      text: "Le DOM et le CSSOM sont combinés, le navigateur calcule la mise en page puis peint la page. La page est visible !",
      code: "DOM + CSS → arbre de rendu → layout → paint" }
  ];
  const total = 470;
  let current = -1;
  let timer = null;

  const nextBtn = h("button", { type: "button", class: "btn btn--primary", text: "Étape suivante" });
  const playBtn = h("button", { type: "button", class: "btn", text: "Lecture automatique" });
  const resetBtn = h("button", { type: "button", class: "btn", text: "Recommencer" });
  const info = h("div", { class: "pl-info", "aria-live": "polite" });
  const rows = steps.map((s) => {
    const bar = h("span", { class: `pl-bar pl-bar--${s.cls}`, style: `left:${(s.start / total) * 100}%;width:${(s.dur / total) * 100}%` });
    return h("li", { class: "pl-row" }, h("span", { class: "pl-label", text: s.label }), h("span", { class: "pl-track" }, bar));
  });
  const water = h("ol", { class: "pl-water", "aria-label": "Chronologie du chargement" }, rows);

  root.append(
    h("div", { class: "controls" }, nextBtn, playBtn, resetBtn),
    water,
    info
  );

  function show() {
    rows.forEach((r, i) => {
      r.classList.toggle("is-done", i <= current);
      r.classList.toggle("is-current", i === current);
    });
    info.replaceChildren();
    if (current < 0) {
      info.append(h("p", { text: "Tu tapes www.mon-site.fr dans la barre d'adresse et tu appuies sur Entrée. Clique sur « Étape suivante »." }));
    } else {
      const s = steps[current];
      info.append(
        h("h3", { text: `${current + 1}. ${s.name} — ${s.who}` }),
        h("p", { html: s.text }),
        h("pre", { class: "code-out", text: s.code })
      );
    }
    const end = current >= steps.length - 1;
    nextBtn.disabled = end;
    if (end) stop();
  }
  function advance() { if (current < steps.length - 1) { current++; show(); } }
  function stop() { clearInterval(timer); timer = null; playBtn.textContent = "Lecture automatique"; }
  nextBtn.addEventListener("click", () => { stop(); advance(); });
  playBtn.addEventListener("click", () => {
    if (timer) return stop();
    if (current >= steps.length - 1) current = -1;
    playBtn.textContent = "Pause";
    advance();
    timer = setInterval(advance, 1800);
  });
  resetBtn.addEventListener("click", () => { stop(); current = -1; show(); });
  show();
};
