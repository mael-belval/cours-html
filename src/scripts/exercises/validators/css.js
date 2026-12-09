/* Validateurs sur les styles : valeurs calculées, règles CSS, couleurs, contraste. */

export const C = () => window.R102.color;

export const px = (v) => parseFloat(v) || 0;
export const rgb = (str) => C().parse(str) || { r: 0, g: 0, b: 0, a: 0 };
export const isTransparent = (str) => C().isTransparent(str);
export const luminance = (str) => C().luminance(rgb(str));
export const contrast = (c1, c2) => C().contrast(c1, c2);
export const isBluish = (str) => { const c = rgb(str); return c.b > 100 && c.b > c.r + 40 && c.b > c.g + 20; };
export const isGreenish = (str) => { const c = rgb(str); return c.a > 0 && c.g > 120 && c.g >= c.r && c.g > c.b; };
export const isReddish = (str, { rMin = 150, gMax = 100, bMax = 100 } = {}) => { const c = rgb(str); return c.a > 0 && c.r > rMin && c.g < gMax && c.b < bMax; };
export const DEFAULT_LINK = ["rgb(0, 0, 238)", "rgb(85, 26, 139)"];

/**
 * Parcourt les règles CSS de l'aperçu (pour tester :hover, @media…).
 * Renvoie [{ sel, style, media }]. `parent` gère le CSS imbriqué (`button { &:hover {} }` → `button:hover`).
 */
export function rules(doc) {
  const out = [];
  const walk = (list, media, parent) => {
    [...list].forEach((r) => {
      if (r.cssRules && r.media) walk(r.cssRules, r.media.mediaText, parent);
      else if (r.selectorText) {
        let sel = r.selectorText;
        if (parent) sel = sel.includes("&") ? sel.replace(/&/g, parent) : parent + " " + sel;
        out.push({ sel, style: r.style, media });
        if (r.cssRules && r.cssRules.length) walk(r.cssRules, media, sel);
      } else if (r.style && parent) {
        // déclarations nues dans un @media imbriqué : elles s'appliquent au parent
        out.push({ sel: parent, style: r.style, media });
      }
    });
  };
  [...doc.styleSheets].forEach((s) => { try { walk(s.cssRules, null, ""); } catch (e) { /* feuille externe */ } });
  return out;
}

/**
 * Déclarations appliquées à `el` au survol : règles dont un sélecteur contient `:hover`
 * ET qui, une fois `:hover` retiré, désignent bien cet élément.
 * (Un `:hover` sur un autre élément de la page ne compte pas.)
 */
export function hoverStyles(doc, el) {
  if (!el) return [];
  const out = [];
  rules(doc).forEach((r) => {
    r.sel.split(",").forEach((part) => {
      if (!/:hover/.test(part)) return;
      const base = part.replace(/:hover/g, "").trim() || "*";
      try { if (el.matches(base)) out.push(r.style); } catch (e) { /* sélecteur non évaluable */ }
    });
  });
  return out;
}

/** Convertit une valeur CSS quelconque (nom, hexa…) en rgb() calculé. */
export function probe(doc, value) {
  const el = doc.createElement("span");
  el.style.color = value;
  el.style.display = "none";
  doc.body.append(el);
  const out = doc.defaultView.getComputedStyle(el).color;
  el.remove();
  return out;
}

/** Fond effectif d'un texte : on remonte jusqu'au premier fond opaque (blanc par défaut). */
export function effectiveBg(win, el) {
  for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
    const bg = win.getComputedStyle(n).backgroundColor;
    if (!isTransparent(bg)) return rgb(bg);
  }
  return { r: 255, g: 255, b: 255, a: 1 };
}

/** Rapport de contraste de la couleur du texte de `el` sur son fond effectif. */
export function textContrast(win, el) {
  return contrast(rgb(win.getComputedStyle(el).color), effectiveBg(win, el));
}

/** Aucun style écrit dans le HTML (attribut style). */
export const noInlineStyle = (doc) => !doc.querySelector("body [style]");
