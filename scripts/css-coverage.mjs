// Mesure statique : quelle part du CSS généré est utilisée sur chaque page, et quelles règles ne le sont sur AUCUNE page.
// Usage : npm run build && node scripts/serve-dist.mjs 4399 &  puis  node scripts/css-coverage.mjs
// Limites : seules les règles actives à l'ouverture sont comptées ; les états dynamiques (survol, :focus, menus ouverts, démos
// manipulées, thème sombre) peuvent donc apparaître « inutilisés » à tort. Ne supprimer une règle qu'après vérification manuelle.
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const base = process.argv[2] || "http://localhost:4399";
const pages = ["index", ...fs.readdirSync(path.join(root, "src/pages/pages")).filter((f) => f.endsWith(".astro")).map((f) => "pages/" + f.replace(".astro", ""))];

const browser = await chromium.launch();
const used = new Map(); // "début-fin" -> utilisé quelque part
let css = "";
for (const p of pages) {
  const page = await browser.newPage();
  await page.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
  await page.coverage.startCSSCoverage();
  await page.goto(`${base}/${p === "index" ? "" : p + ".html"}`);
  await page.waitForTimeout(500);
  const cov = await page.coverage.stopCSSCoverage();
  for (const e of cov.filter((c) => c.url.includes("/_astro/") && c.url.endsWith(".css"))) {
    css = e.text;
    e.ranges.forEach((r) => used.set(`${r.start}-${r.end}`, true));
  }
  await page.close();
}
await browser.close();
const ranges = [...used.keys()].map((k) => k.split("-").map(Number)).sort((a, b) => a[0] - b[0]);
// Union des intervalles (les plages de pages différentes se chevauchent)
let usedChars = 0, end = -1;
for (const [a, b] of ranges) { if (b > end) { usedChars += b - Math.max(a, end); end = b; } }
console.log(`CSS généré : ${css.length} caractères ; utilisés sur au moins une page à l'ouverture : ${usedChars} (${Math.round((100 * usedChars) / css.length)} %)`);
