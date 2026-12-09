/* Validateurs génériques sur le DOM et sur le code source d'un exercice. */

/** Texte d'un élément, espaces normalisés (chaîne vide si l'élément est absent). */
export const text = (el) => (el ? el.textContent.replace(/\s+/g, " ").trim() : "");

/** Texte d'un fragment HTML (balises retirées). */
export const textOf = (html) => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

/**
 * Vrai seulement si la liste n'est PAS vide et que tous ses éléments passent le test.
 * `Array.prototype.every` renvoie vrai sur une liste vide : un étudiant qui supprimerait
 * les éléments contrôlés validerait alors le critère à tort.
 */
export const all = (els, fn) => els.length > 0 && els.every(fn);

/** Élément réellement affiché : boîte non vide, ni display:none ni visibility:hidden. */
export function visible(el) {
  if (!el) return false;
  const win = el.ownerDocument.defaultView;
  const s = win.getComputedStyle(el);
  const r = el.getBoundingClientRect();
  return s.display !== "none" && s.visibility !== "hidden" && r.width > 0 && r.height > 0;
}

/** Nombre de colonnes visibles : positions gauches distinctes. */
export const columns = (els) => new Set(els.map((e) => Math.round(e.getBoundingClientRect().left))).size;

/** Pas de défilement horizontal de la page. */
export const noOverflow = (doc, win) => doc.documentElement.scrollWidth <= win.innerWidth + 1;

/** Les éléments sont alignés sur une même ligne (même position haute, à `tol` px près). */
export const sameRow = (els, tol = 3) => els.length > 0 && els.every((e) => Math.abs(e.getBoundingClientRect().top - els[0].getBoundingClientRect().top) < tol);

/** Les éléments sont empilés : chacun commence sous la fin du précédent. */
export const stacked = (els) => els.length > 1 && els.every((e, i) => i === 0 || e.getBoundingClientRect().top >= els[i - 1].getBoundingClientRect().bottom - 1);

// ---- Chemins ----
/** Chemin relatif : ni absolu (/…) ni avec protocole (http:, mailto:…). */
export const isRelative = (v) => !!v && !/^(\/|[a-z][a-z0-9+.-]*:)/i.test(v.trim());

/** Résout un chemin comme le ferait le navigateur depuis `base`. */
export const resolveFrom = (base) => (v) => { try { return new URL(v, base).pathname; } catch (e) { return ""; } };

// ---- Code source ----
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);

/**
 * Compte les erreurs d'imbrication dans le SOURCE (le navigateur « répare » le DOM, pas le code).
 * Renvoie 0 si toutes les balises sont refermées dans le bon ordre.
 */
export function nestingErrors(src) {
  const errors = [];
  const stack = [];
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*?(\/?)>/g;
  let m;
  while ((m = re.exec(src))) {
    if (m[0].startsWith("<!--")) continue;
    const closing = !!m[1], name = m[2].toLowerCase();
    if (VOID.has(name) || m[3]) continue;
    if (!closing) { stack.push(name); continue; }
    if (stack[stack.length - 1] === name) stack.pop();
    else errors.push(name);
  }
  return errors.length + stack.length;
}

/** Même code HTML, aux espaces près (critère « le HTML n'a pas été modifié »). */
export const sameHtml = (a, b) => a.replace(/\s+/g, "") === b.replace(/\s+/g, "");
