/* Validateurs pour les formulaires : champs, labels, contraintes, envoi. */
import { text } from "./dom.js";

/** Champs de saisie d'un formulaire (hors boutons et champs cachés). */
export const FIELD_SEL = "input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=reset]):not([type=image]), textarea, select";
export const fields = ($$) => $$(FIELD_SEL);

/** Texte des <label> réellement associés au champ (for/id ou label englobant). */
export const labelText = (el) => [...(el.labels || [])].map(text).join(" ").trim();
export const isLabelled = (el) => labelText(el).length > 0;

/** Tout ce qui décrit le champ : nom, id, libellé, aria-label (pour reconnaître son rôle). */
export const describe = (el) => `${el.getAttribute("name") || ""} ${el.id} ${labelText(el)} ${el.getAttribute("aria-label") || ""}`;

/** Case à cocher d'acceptation du règlement (reconnue à son nom, son id ou son libellé). */
export const isConsent = (el) => el.type === "checkbox" && /r[eè]gle|conditions|charte|consent|accept/i.test(describe(el));

/** Champ obligatoire dont le rôle correspond à `re` (ex. le prénom). */
export const requiredField = ($$, re, except = () => false) => $$(FIELD_SEL).find((f) => f.required && !except(f) && re.test(describe(f)));

/** Bouton d'envoi situé dans le formulaire. */
export const submitButton = (form) => form && form.querySelector("button[type=submit], button:not([type]), input[type=submit]");

/** Chemin (sans / final) vers lequel le formulaire envoie ses données. */
export function actionPath(form) {
  if (!form) return null;
  try { return new URL(form.getAttribute("action") || "", "https://site.test/").pathname.replace(/\/+$/, "") || "/"; } catch (e) { return null; }
}

/** Groupes de boutons radio par attribut name : { nom: nombre }. */
export function radioGroups($$) {
  const g = {};
  $$('input[type="radio"]').forEach((r) => { if (r.name) g[r.name] = (g[r.name] || 0) + 1; });
  return g;
}
