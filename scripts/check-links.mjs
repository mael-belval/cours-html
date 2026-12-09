// Vérifie les liens internes du site généré (dist/) : fichiers cibles existants, ancres (#id) présentes dans la page visée,
// ressources (css, js, images, polices) présentes. Les liens externes (http…) ne sont pas testés.
// Usage : npm run build && npm run check:links
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../dist");
const pages = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith(".html")) pages.push(p);
  }
})(dist);

const idsCache = new Map();
const idsOf = (file) => {
  if (!idsCache.has(file)) {
    const html = fs.readFileSync(file, "utf8");
    idsCache.set(file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  }
  return idsCache.get(file);
};

let errors = 0;
let checked = 0;
const fail = (page, msg) => { errors++; console.error(`${path.relative(dist, page)} : ${msg}`); };

for (const page of pages) {
  // Les exemples de code affichés (pre, code, textarea, script, style) ne sont pas de vrais liens du site.
  const html = fs.readFileSync(page, "utf8").replace(/<(pre|code|textarea|script|style)\b[\s\S]*?<\/\1>/g, "");
  for (const m of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
    const url = m[1];
    if (!url || /^(https?:|mailto:|tel:|data:|blob:|javascript:)/.test(url)) continue;
    // Maquette décorative de l'accueil (HeroBuild, aria-hidden) : ses ancres fictives ne mènent nulle part.
    if (page === path.join(dist, "index.html") && /^#(projets|contact)$/.test(url)) continue;
    checked++;
    const [rawPath, hash] = url.split("#");
    const clean = rawPath.split("?")[0];
    let target;
    if (!clean) target = page;
    else if (clean.startsWith("/")) target = path.join(dist, clean);
    else target = path.resolve(path.dirname(page), clean);
    if (fs.existsSync(target) && fs.statSync(target).isDirectory()) target = path.join(target, "index.html");
    if (!fs.existsSync(target)) { fail(page, `cible introuvable : ${url}`); continue; }
    if (hash && target.endsWith(".html") && !idsOf(target).has(decodeURIComponent(hash))) {
      fail(page, `ancre absente : ${url}`);
    }
  }
}
console.log(`${pages.length} pages, ${checked} liens internes vérifiés, ${errors} erreur(s).`);
process.exit(errors ? 1 : 0);
