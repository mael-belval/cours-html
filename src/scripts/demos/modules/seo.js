/* Démos — M9 — SEO */
import { h, control, escapeHtml } from "../util.js";

export const DEMOS = {};

/* ===================== M9 — Aperçu dans Google ===================== */
DEMOS.serp = (root) => {
  const url = h("input", { type: "text", value: "https://www.ma-boulangerie-amiens.fr/produits", spellcheck: "false" });
  const title = h("input", { type: "text", value: "Pains & viennoiseries artisanales à Amiens | La Mie Câline", spellcheck: "true" });
  const desc = h("textarea", { rows: 3 });
  desc.value = "Boulangerie artisanale au cœur d'Amiens : pains au levain, viennoiseries pur beurre et pâtisseries maison. Commandez en ligne, retirez en boutique.";
  const tc = h("span", { class: "counter" });
  const dc = h("span", { class: "counter" });
  const sUrl = h("div", { class: "serp__url" });
  const sTitle = h("div", { class: "serp__title" });
  const sDesc = h("div", { class: "serp__desc" });
  const code = h("pre", { class: "code-out" });
  root.append(
    control("URL de la page", url),
    control("<title>", title, tc),
    control('<meta name="description">', desc, dc),
    h("p", { html: "<strong>Aperçu approximatif dans un moteur de recherche :</strong>" }),
    h("div", { class: "serp", "aria-live": "polite" }, sUrl, sTitle, sDesc),
    h("p"), code
  );
  const cut = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);
  function run() {
    let u;
    try { u = new URL(url.value); } catch (e) { u = null; }
    sUrl.innerHTML = u ? `${escapeHtml(u.hostname)} <span>› ${escapeHtml(u.pathname.split("/").filter(Boolean).join(" › "))}</span>` : "URL invalide";
    sTitle.textContent = cut(title.value, 60);
    sDesc.textContent = cut(desc.value, 160);
    tc.textContent = `${title.value.length} / 60 caractères conseillés`;
    tc.classList.toggle("over", title.value.length > 60 || title.value.length < 10);
    dc.textContent = `${desc.value.length} / 160 caractères conseillés`;
    dc.classList.toggle("over", desc.value.length > 160 || desc.value.length < 50);
    code.textContent = `<title>${title.value}</title>\n<meta name="description" content="${desc.value.replace(/"/g, "&quot;")}">`;
  }
  [url, title, desc].forEach((el) => el.addEventListener("input", run));
  run();
};

/* ===================== M9 — robots.txt & sitemap ===================== */
DEMOS.robots = (root) => {
  const domain = h("input", { type: "text", value: "https://www.mon-site.fr", spellcheck: "false" });
  const pages = h("textarea", { rows: 5, spellcheck: "false" });
  pages.value = "/\n/a-propos.html\n/produits.html\n/contact.html\n/mentions-legales.html";
  const blocked = h("input", { type: "text", value: "/admin/, /panier.html", spellcheck: "false" });
  const robots = h("pre", { class: "code-out" });
  const sitemap = h("pre", { class: "code-out" });
  root.append(
    h("div", { class: "controls" }, control("Domaine", domain), control("Pages à interdire (séparées par des virgules)", blocked)),
    control("Pages du site (une par ligne)", pages),
    h("div", { class: "two-col", style: "margin-top:1rem" },
      h("div", {}, h("h3", { text: "robots.txt" }), robots),
      h("div", {}, h("h3", { text: "sitemap.xml" }), sitemap))
  );
  function run() {
    const d = domain.value.replace(/\/+$/, "");
    const dis = blocked.value.split(",").map((s) => s.trim()).filter(Boolean);
    robots.textContent = `User-agent: *\n${dis.map((p) => `Disallow: ${p}`).join("\n") || "Disallow:"}\n\nSitemap: ${d}/sitemap.xml`;
    const today = new Date().toISOString().slice(0, 10);
    const urls = pages.value.split("\n").map((s) => s.trim()).filter(Boolean);
    sitemap.textContent = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((p) => `  <url>\n    <loc>${d}${p.startsWith("/") ? p : "/" + p}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`).join("\n")}\n</urlset>`;
  }
  [domain, pages, blocked].forEach((el) => el.addEventListener("input", run));
  run();
};
