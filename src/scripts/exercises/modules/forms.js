/* Critères — M3 — Formulaires */
import { all, text } from "../validators/dom.js";
import { actionPath, fields, isConsent, isLabelled, radioGroups, requiredField, submitButton } from "../validators/forms.js";

export default {
  "forms/contact-guide": [
    { label: "Chaque champ (input, textarea) est relié à un label", test: ({ $$ }) => { const f = fields($$); return f.length >= 3 && f.every(isLabelled); } },
    { label: "Chaque champ a un attribut name non vide", test: ({ $$ }) => { const f = fields($$); return f.length >= 3 && f.every((e) => (e.getAttribute("name") || "").trim() !== ""); } },
    { label: "L'adresse e-mail utilise le type de champ adapté", test: ({ $$ }) => $$('input[type="email"]').length >= 1 },
    { label: "Le prénom et l'adresse e-mail sont obligatoires", test: ({ $$ }) => {
        // Les deux champs sont vérifiés séparément : l'e-mail (type email) et le prénom (reconnu à son nom, son id ou son libellé ;
        // à défaut, le premier champ de saisie qui n'est ni l'e-mail ni le message)
        const mail = $$('input[type="email"]').find((e) => e.required);
        if (!mail) return false;
        const first = fields($$).find((f) => f !== mail && f.tagName === "INPUT");
        return !!requiredField($$, /pr[eé]nom|first|given/i, (f) => f === mail) || (!!first && first.required);
      } },
    { label: "Le formulaire s'envoie en POST", test: ({ $ }) => !!$("form") && $("form").method === "post" },
    { label: "Le formulaire envoie vers /contact", test: ({ $ }) => actionPath($("form")) === "/contact" },
    { label: "Un bouton d'envoi est présent dans le formulaire", test: ({ $ }) => !!submitButton($("form")) }
  ],
  "forms/inscription": [
    { label: "Chaque champ de saisie est relié à un label (for/id ou label englobant)", test: ({ $$ }) => { const f = fields($$); return f.length >= 8 && f.every(isLabelled); } },
    { label: "Chaque champ envoyé a un attribut name", test: ({ $$ }) => { const f = fields($$); return f.length >= 8 && f.every((e) => (e.getAttribute("name") || "").trim() !== ""); } },
    { label: "Un champ e-mail (type email) et un champ date (type date)", test: ({ $ }) => !!$('input[type="email"]') && !!$('input[type="date"]') },
    { label: "Un champ numérique borné de 1 à 5 (min et max)", test: ({ $$ }) => $$('input[type="number"]').some((n) => (n.getAttribute("min") || "").trim() !== "" && (n.getAttribute("max") || "").trim() !== "" && Number(n.min) === 1 && Number(n.max) === 5) },
    { label: "Au moins 3 boutons radio qui partagent un même name", test: ({ $$ }) => Object.values(radioGroups($$)).some((n) => n >= 3) },
    { label: "Les boutons radio sont dans un fieldset avec une legend", test: ({ $$ }) => { const r = $$('input[type="radio"]'); return r.length >= 3 && r.every((e) => { const fs = e.closest("fieldset"); return fs && fs.querySelector("legend") && text(fs.querySelector("legend")).length > 0; }); } },
    { label: "Au moins 2 cases à cocher de centres d'intérêt, plus la case du règlement", test: ({ $$ }) => { const c = $$('input[type="checkbox"]'); return c.filter((x) => !isConsent(x)).length >= 2 && c.some(isConsent); } },
    { label: "L'acceptation du règlement est une case à cocher obligatoire", test: ({ $$ }) => $$('input[type="checkbox"]').some((c) => isConsent(c) && c.required) },
    { label: "Un champ de message (textarea)", test: ({ $ }) => !!$("textarea") },
    { label: "Le formulaire s'envoie en POST avec un bouton d'envoi", test: ({ $ }) => !!$("form") && $("form").method === "post" && !!submitButton($("form")) }
  ]
};
