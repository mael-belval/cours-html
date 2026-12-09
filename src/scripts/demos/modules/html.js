/* Démos — M2 — HTML et DOM */
import { h, nextId } from "../util.js";

export const DEMOS = {};

/* ===================== M2 — Arbre DOM ===================== */
DEMOS["dom-tree"] = (root) => {
  const start = root.querySelector("script[type='text/plain']");
  const initial = start ? start.textContent.trim() : "<body>\n  <h1>Titre</h1>\n  <p>Un <a href=\"#\">lien</a></p>\n</body>";
  if (start) start.remove();
  const ta = h("textarea", { class: "code", rows: 8, spellcheck: "false", "aria-label": "Code HTML à analyser" });
  ta.value = initial;
  const showText = h("input", { type: "checkbox", checked: true, id: nextId("cb") });
  const out = h("div", { class: "stage", "aria-live": "polite" });
  root.append(
    ta,
    h("p", {}, h("label", { for: showText.id }, showText, " Afficher les nœuds texte et les commentaires")),
    out
  );

  function nodeLi(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      const t = node.textContent.replace(/\s+/g, " ").trim();
      if (!t || !showText.checked) return null;
      return h("li", {}, h("span", { class: "dom-node dom-node--text", text: `"${t.length > 40 ? t.slice(0, 40) + "…" : t}"` }));
    }
    if (node.nodeType === Node.COMMENT_NODE) {
      if (!showText.checked) return null;
      const c = node.textContent.trim();
      return h("li", {}, h("span", { class: "dom-node dom-node--comment", text: `<!-- ${c.length > 36 ? c.slice(0, 36) + "…" : c} -->` }));
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return null;
    const label = h("span", { class: "dom-node dom-node--el" }, node.tagName.toLowerCase());
    [...node.attributes].forEach((a) => label.append(h("span", { class: "attr", text: ` ${a.name}="${a.value}"` })));
    const li = h("li", {}, label);
    const kids = [...node.childNodes].map(nodeLi).filter(Boolean);
    if (kids.length) li.append(h("ul", {}, kids));
    return li;
  }
  function render() {
    const doc = new DOMParser().parseFromString(ta.value, "text/html");
    out.textContent = "";
    out.append(h("ul", { class: "dom-tree" }, nodeLi(doc.documentElement)));
  }
  ta.addEventListener("input", render);
  showText.addEventListener("change", render);
  render();
};
