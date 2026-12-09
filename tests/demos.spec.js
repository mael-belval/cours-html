// Démonstrations : construites sans erreur, chargées à la demande, indépendantes les unes des autres.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test, expect } from "@playwright/test";
import { open, offline, pageList } from "./support/site.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pagesDir = path.join(root, "src/pages/pages");

/** Démos déclarées dans chaque page : { page: [noms] }. */
function demosByPage() {
  const out = {};
  for (const f of fs.readdirSync(pagesDir).filter((x) => x.endsWith(".astro"))) {
    const src = fs.readFileSync(path.join(pagesDir, f), "utf8");
    const names = [...src.matchAll(/<Demo\s+name="([^"]+)"/g)].map((m) => m[1]);
    if (names.length) out[f.replace(/\.astro$/, "")] = names;
  }
  return out;
}
const byPage = demosByPage();

test("toutes les démos déclarées dans les pages sont connues du chargeur", async ({ page }) => {
  await open(page, "http" in byPage ? "http" : Object.keys(byPage)[0]);
  const known = await page.evaluate(() => window.R102.demos.names());
  const used = [...new Set(Object.values(byPage).flat())];
  expect(used.filter((n) => !known.includes(n)), "démos sans fonction").toEqual([]);
  expect(known.filter((n) => !used.includes(n)), "démos jamais utilisées").toEqual([]);
});

for (const [name, demos] of Object.entries(byPage)) {
  test(`démos de ${name} : construites, sans erreur JavaScript`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|net::ERR|Blocked script execution/.test(m.text())) errors.push(m.text()); });
    await open(page, name);
    for (const d of demos) {
      const el = page.locator(`[data-demo="${d}"]`).first();
      await expect(el, `démo ${d}`).not.toBeEmpty();
      await expect.poll(() => el.evaluate((e) => e.children.length), { message: `démo ${d} vide` }).toBeGreaterThan(0);
    }
    expect(errors).toEqual([]);
  });
}

test("chargement à la demande : une page sans démo ne télécharge aucun code de démo", async ({ page }) => {
  const without = pageList().find((p) => !(p in byPage) && p !== "competences");
  const scripts = [];
  page.on("request", (r) => { if (r.url().includes("/_astro/") && r.url().endsWith(".js")) scripts.push(path.basename(new URL(r.url()).pathname)); });
  await offline(page);
  await page.goto(`/pages/${without}.html`);
  await page.waitForLoadState("networkidle");
  expect(scripts.filter((s) => /^(http|html|forms|css|layout|responsive|bootstrap|accessibility|seo|common|util)\./.test(s)), `${without}`).toEqual([]);
});

test("chargement à la demande : une page n'embarque que les modules de ses démos", async ({ page }) => {
  const scripts = [];
  page.on("request", (r) => { if (r.url().includes("/_astro/") && r.url().endsWith(".js")) scripts.push(path.basename(new URL(r.url()).pathname)); });
  await open(page, "seo");
  await page.waitForLoadState("networkidle");
  expect(scripts.some((s) => /^seo\./.test(s))).toBe(true);
  expect(scripts.filter((s) => /^(layout|responsive|forms|accessibility|bootstrap)\./.test(s))).toEqual([]);
});

test("une démo n'est jamais initialisée deux fois sur le même élément", async ({ page }) => {
  await open(page, "seo");
  // La démo se construit après un import dynamique : attendre qu'elle existe avant de mesurer
  await page.locator('[data-demo="serp"] .counter').first().waitFor();
  const before = await page.locator('[data-demo="serp"]').first().evaluate((e) => e.innerHTML.length);
  await page.evaluate(() => document.dispatchEvent(new Event("DOMContentLoaded")));
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const after = await page.locator('[data-demo="serp"]').first().evaluate((e) => e.innerHTML.length);
  expect(after).toBe(before);
});
