/* Démos — M3 — Formulaires */
import { h, control, select } from "../util.js";

export const DEMOS = {};

/* ===================== M3 — Requête envoyée par un formulaire ===================== */
DEMOS["form-request"] = (root) => {
  const form = h("form", { class: "form-demo" });
  const prenom = h("input", { type: "text", name: "prenom", value: "Ana" });
  const ville = h("select", { name: "ville" }, [["amiens", "Amiens"], ["lille", "Lille"], ["paris", "Paris"]].map(([v, t]) => h("option", { value: v, text: t })));
  const news = h("input", { type: "checkbox", name: "newsletter", value: "oui" });
  const anonyme = h("input", { type: "text", value: "Un champ sans attribut name" });
  const method = select(["GET", "POST"], "GET");
  const out = h("pre", { class: "request", "aria-live": "polite" });
  form.append(
    control("Prénom (name=\"prenom\")", prenom),
    control("Ville (name=\"ville\")", ville),
    h("p", {}, h("label", {}, news, " Newsletter (name=\"newsletter\" value=\"oui\")")),
    control("Champ sans attribut name", anonyme)
  );
  const methodCtl = control("method du formulaire", method);
  root.append(form, methodCtl, h("p", { class: "visually-hidden", id: "fr-note" }, "La requête ci-dessous se met à jour à chaque modification."), out);

  function render() {
    const qs = new URLSearchParams(new FormData(form)).toString();
    if (method.value === "GET") {
      out.textContent = `GET /inscription${qs ? "?" + qs : ""} HTTP/1.1
Host: www.exemple.fr`;
    } else {
      out.textContent = `POST /inscription HTTP/1.1
Host: www.exemple.fr
Content-Type: application/x-www-form-urlencoded

${qs}`;
    }
  }
  form.addEventListener("input", render);
  form.addEventListener("change", render);
  form.addEventListener("submit", (e) => e.preventDefault());
  method.addEventListener("change", render);
  render();
};

/* ===================== M3 — Validation native et validation serveur ===================== */
DEMOS["form-validation"] = (root) => {
  const form = h("form", { class: "form-demo" });
  const email = h("input", { type: "email", name: "email", required: true, placeholder: "ana@exemple.fr" });
  const age = h("input", { type: "number", name: "age", required: true, min: 18, max: 120, value: "17" });
  const cp = h("input", { type: "text", name: "cp", pattern: "[0-9]{5}", title: "5 chiffres", inputmode: "numeric" });
  const off = h("input", { type: "checkbox" });
  const out = h("div", { class: "stage", role: "status" });
  const cmd = h("pre", { class: "request", hidden: true });
  const bypass = h("button", { type: "button", class: "btn btn--sm" }, "Envoyer sans passer par le formulaire");
  form.append(
    control("E-mail (type=\"email\", required)", email),
    control("Âge (min=\"18\", max=\"120\", required)", age),
    control("Code postal (pattern=\"[0-9]{5}\")", cp),
    h("p", {}, h("label", {}, off, " Désactiver la validation du navigateur (attribut novalidate)")),
    h("div", { class: "quiz__actions" }, h("button", { type: "submit", class: "btn btn--primary" }, "Envoyer"), bypass)
  );
  root.append(form, out, cmd);
  off.addEventListener("change", () => { form.noValidate = off.checked; });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new URLSearchParams(new FormData(form)).toString();
    const invalid = [email, age, cp].filter((f) => !f.checkValidity()).length;
    out.textContent = invalid
      ? `Envoyé tel quel : ${data}. Le navigateur n'a rien bloqué, mais ${invalid} champ(s) ne respectent pas les contraintes : au serveur de les refuser.`
      : `Contraintes respectées. Données envoyées : ${data}.`;
  });
  bypass.addEventListener("click", () => {
    out.textContent = "Un programme peut envoyer une requête directement : aucune validation du navigateur n'intervient.";
    cmd.hidden = false;
    cmd.textContent = 'curl -X POST https://www.exemple.fr/inscription -d "email=n-importe-quoi&age=-5"';
  });
};
