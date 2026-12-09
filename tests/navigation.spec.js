// Navigation : toutes les pages du parcours, menu, précédent/suivant, erreurs JavaScript.
import { test, expect } from "@playwright/test";
import { pageList, offline } from "./support/site.js";

const pages = pageList();

for (const name of pages) {
  test(`page ${name} : chargée sans erreur JavaScript, un seul h1, repères de navigation`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    // « Blocked script execution… » (ligne 0, colonne 0) : scripts d'instrumentation du pilote de test refusés par le bac à sable
    // des aperçus (sans allow-scripts). Ce message n'apparaît pas dans un navigateur ordinaire : voir AUDIT.md.
    page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|net::ERR|Blocked script execution/.test(m.text())) errors.push(m.text()); });
    await offline(page);
    const res = await page.goto(`/pages/${name}.html`);
    expect(res.status()).toBe(200);
    await page.waitForLoadState("networkidle");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("main")).toHaveCount(1);
    await expect(page.getByRole("navigation", { name: "Navigation principale" })).toHaveCount(1);
    // Les liens du pager mènent à des pages qui existent
    const hrefs = await page.locator(".pager a").evaluateAll((a) => a.map((x) => x.getAttribute("href")));
    for (const h of hrefs) {
      const r = await page.request.get(h);
      expect(r.status(), `${name} → ${h}`).toBe(200);
    }
    expect(errors).toEqual([]);
  });
}

test("accueil : chargé sans erreur, tous les liens internes répondent", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await offline(page);
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const hrefs = await page.locator("a[href^='/']").evaluateAll((a) => [...new Set(a.map((x) => x.getAttribute("href").split("#")[0]))]);
  expect(hrefs.length).toBeGreaterThan(15);
  for (const h of hrefs) expect((await page.request.get(h)).status(), h).toBe(200);
  expect(errors).toEqual([]);
});

test("toutes les pages du parcours sont accessibles depuis l'accueil", async ({ page }) => {
  await offline(page);
  await page.goto("/");
  const hrefs = await page.locator("a[href^='/pages/']").evaluateAll((a) => a.map((x) => x.getAttribute("href")));
  const linked = new Set(hrefs.map((h) => h.replace(/^\/pages\//, "").replace(/\.html.*$/, "")));
  const missing = pages.filter((p) => !linked.has(p));
  expect(missing).toEqual([]);
});

test("menu « Modules » : liste dépliable, liens vers chaque module, Échap referme et rend le focus", async ({ page }) => {
  await offline(page);
  await page.goto("/pages/html.html");
  const btn = page.locator(".nav-modules__btn");
  await expect(btn).toHaveAttribute("aria-expanded", "false");
  await btn.click();
  await expect(btn).toHaveAttribute("aria-expanded", "true");
  const links = page.locator("#menu-modules a");
  expect(await links.count()).toBeGreaterThanOrEqual(9);
  await expect(page.locator('#menu-modules a[aria-current="page"]')).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(btn).toHaveAttribute("aria-expanded", "false");
  await expect(btn).toBeFocused();
});

test("précédent / suivant : la chaîne des modules est parcourue sans boucle ni impasse", async ({ page }) => {
  await offline(page);
  await page.goto("/pages/internet-web.html");
  const seen = [];
  for (let i = 0; i < 30; i++) {
    seen.push(new URL(page.url()).pathname);
    const next = page.locator(".pager a[rel='next'], .pager a:has-text('suivant')").last();
    if (!(await next.count())) break;
    const href = await next.getAttribute("href");
    if (!href || seen.includes(href)) break;
    await page.goto(href);
  }
  expect(seen.length).toBeGreaterThanOrEqual(9);
  expect(new Set(seen).size).toBe(seen.length);
  // Retour : le lien « précédent » de la 2e page ramène à la 1re
  await page.goto(seen[1]);
  const prev = page.locator(".pager a").first();
  await prev.click();
  await expect(page).toHaveURL(new RegExp(seen[0].replace(/[.]/g, "\\.") + "$"));
});

test("sommaire d'une page : chaque entrée mène à une ancre existante", async ({ page }) => {
  await offline(page);
  await page.goto("/pages/css-bases.html");
  const hashes = await page.locator("[data-toc] a").evaluateAll((a) => a.map((x) => x.getAttribute("href")));
  expect(hashes.length).toBeGreaterThan(3);
  for (const h of hashes) expect(await page.locator(h).count(), h).toBe(1);
});
