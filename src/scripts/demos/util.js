/* Utilitaires partagés par les démos : construction du DOM et contrôles de formulaire. */
export function h(tag, attrs, ...children) {
  const el = document.createElement(tag);
  Object.entries(attrs || {}).forEach(([k, v]) => {
    if (k === "class") el.className = v;
    else if (k === "text") el.textContent = v;
    else if (k === "html") el.innerHTML = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) el.setAttribute(k, v === true ? "" : v);
  });
  children.flat().forEach((c) => c != null && el.append(c));
  return el;
}
let uid = 0; // compteur d'identifiers uniques (module partagé : jamais deux fois le même id)
export const nextId = (p) => `${p}-${++uid}`;

// Contrôle étiqueté : select, range, text, color, number
export function control(label, input, out) {
  const id = input.id || (input.id = nextId("ctl"));
  const wrap = h("div", { class: "control" });
  const lab = h("label", { for: id }, h("span", { text: label }));
  wrap.append(lab, input);
  if (out) wrap.append(out);
  return wrap;
}
export function select(options, value) {
  const s = h("select");
  options.forEach((o) => s.append(h("option", { value: o, text: o })));
  s.value = value ?? options[0];
  return s;
}
export function range(min, max, value, step) {
  return h("input", { type: "range", min, max, value, step: step || 1 });
}
export const escapeHtml = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

