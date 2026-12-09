/* Validateurs d'accessibilité : alternatives textuelles, libellés, contraste, hiérarchie. */
import { text } from "./dom.js";
import { textContrast } from "./css.js";

/** L'image porte une alternative non vide (image informative). */
export const hasAlt = (img, min = 4) => (img.getAttribute("alt") || "").trim().length >= min;

/** Libellé de lien trop vague (« cliquez ici », « ici », « lien »…). */
export const isVagueLink = (a) => { const t = text(a); return t.length <= 3 || /^(cliquez|clique)? ?ici\.?$|^(lien|en savoir plus|lire la suite)\.?$/i.test(t); };

/** Contraste AA atteint par le texte de l'élément. */
export const meetsAA = (win, el, ratio = 4.5) => !!el && textContrast(win, el) >= ratio;

/** La hiérarchie des titres ne saute aucun niveau. */
export function headingsInOrder($$) {
  let prev = 0;
  return $$("h1,h2,h3,h4,h5,h6").every((h) => { const n = +h.tagName[1]; const ok = n <= prev + 1; prev = n; return ok; });
}
