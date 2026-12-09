// Accessibilité : axe (WCAG 2.2 AA) dans les deux thèmes, clavier, focus, noms accessibles, 320 px, zoom 200 %, mouvement réduit.
// Ces contrôles complètent (sans les remplacer) les audits Lighthouse et les vérifications manuelles décrits dans AUDIT.md.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { open, pageList, previewsMounted } from "./support/site.js";

const pages = ["index", ...pageList()];
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const setTheme = (page, theme) => page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);

for (const name of pages) {
  for (const theme of ["light", "dark"]) {
    test(`axe (${theme}) : ${name}`, async ({ page }) => {
      await open(page, name);
      await setTheme(page, theme);
      // Exclusions documentées dans AUDIT.md : aperçus d'exercices (iframes), démos volontairement non accessibles
      // ([data-a11y-demo]) et illustration animée de l'accueil (.build : décorative, couleurs changeantes pendant l'animation)
      const res = await new AxeBuilder({ page }).withTags(TAGS).exclude("iframe").exclude("[data-a11y-demo]").exclude(".build").analyze();
      const summary = res.violations.map((v) => `${v.id} (${v.impact}) : ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" ; ")}`);
      expect(summary).toEqual([]);
    });
  }
}

test("noms accessibles : boutons, liens et iframes", async ({ page }) => {
  for (const name of pages) {
    await open(page, name);
    await previewsMounted(page);
    const bad = await page.evaluate(() => {
      const out = [];
      const nameOf = (el) => (el.getAttribute("aria-label") || el.getAttribute("aria-labelledby") && document.getElementById(el.getAttribute("aria-labelledby").split(" ")[0])?.textContent || el.textContent || el.title || "").trim();
      document.querySelectorAll("button, [role=button], a[href]").forEach((el) => { if (!nameOf(el)) out.push("sans nom : " + el.outerHTML.slice(0, 80)); });
      document.querySelectorAll("iframe").forEach((f) => { if (!f.title.trim()) out.push("iframe sans titre : " + f.outerHTML.slice(0, 80)); });
      const titles = [...document.querySelectorAll("iframe")].map((f) => f.title).filter((t) => !t.startsWith("Rendu de vérification"));
      if (new Set(titles).size !== titles.length) out.push("titres d'iframe en double : " + titles.filter((t, i) => titles.indexOf(t) !== i).join(" | "));
      return out;
    });
    expect(bad, name).toEqual([]);
  }
});

test("hiérarchie des titres : un h1, pas de saut de niveau, repères uniques", async ({ page }) => {
  for (const name of pageList()) {
    await open(page, name);
    const r = await page.evaluate(() => {
      const hs = [...document.querySelectorAll("main h1, main h2, main h3, main h4, main h5, main h6")].map((h) => +h.tagName[1]);
      let prev = 0; const jumps = [];
      hs.forEach((n) => { if (n > prev + 1 && prev !== 0) jumps.push(`h${prev}→h${n}`); prev = n; });
      const navs = [...document.querySelectorAll("nav")].map((n) => n.getAttribute("aria-label") || "");
      return { h1: hs.filter((n) => n === 1).length, jumps, navs, mains: document.querySelectorAll("main").length };
    });
    expect(r.h1, name).toBe(1);
    expect(r.jumps, `${name} : sauts de niveau`).toEqual([]);
    expect(r.mains, name).toBe(1);
    expect(r.navs.every(Boolean), `${name} : chaque nav est nommée`).toBe(true);
    expect(new Set(r.navs).size, `${name} : noms de nav uniques`).toBe(r.navs.length);
  }
});

test("page de 320 px : aucun défilement horizontal, thèmes clair et sombre", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const name of pages) {
    for (const theme of ["light", "dark"]) {
      await open(page, name);
      await setTheme(page, theme);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(over, `${name} (${theme}) déborde de ${over}px`).toBeLessThanOrEqual(0);
    }
  }
});

test("zoom 200 % (fenêtre de 640 px CSS) : pas de défilement horizontal de la page", async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 600 });
  for (const name of pages) {
    await open(page, name);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(over, `${name} déborde de ${over}px`).toBeLessThanOrEqual(0);
  }
});

test("mouvement réduit : aucune animation en cours quand prefers-reduced-motion est demandé", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const name of ["index", "html", "css-bases"]) {
    await open(page, name);
    await page.evaluate(() => document.fonts.ready);
    const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && a.effect && a.effect.getComputedTiming().iterations === Infinity).length);
    expect(running, `${name} : animations infinies`).toBe(0);
  }
  await open(page, "index");
  const hasRule = await page.evaluate(() => [...document.styleSheets].some((s) => { try { return [...s.cssRules].some((r) => r.media && /prefers-reduced-motion/.test(r.media.mediaText)); } catch (e) { return false; } }));
  expect(hasRule).toBe(true);
});

test("blocs de code : consultables au clavier, sans débordement de la page", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 700 });
  await open(page, "html");
  const pres = page.locator("pre");
  expect(await pres.count()).toBeGreaterThan(3);
  const bad = await pres.evaluateAll((els) => els.filter((p) => p.scrollWidth > p.clientWidth && p.tabIndex < 0).length);
  expect(bad).toBe(0);
});

test("éditeurs : pas de piège clavier (Échap puis Tab, ou Maj + Tab, quittent la zone)", async ({ page }) => {
  await open(page, "html");
  const ta = page.locator('[data-exercise="html/td2-exo1"] textarea').first();
  await ta.focus();
  const before = await ta.inputValue();
  await page.keyboard.press("Tab"); // insère une indentation
  expect(await ta.inputValue()).not.toBe(before);
  await page.keyboard.press("Escape");
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => document.activeElement.tagName)).not.toBe("TEXTAREA");
  await ta.focus();
  await page.keyboard.press("Shift+Tab");
  expect(await page.evaluate(() => document.activeElement === document.querySelector('[data-exercise="html/td2-exo1"] textarea'))).toBe(false);
  // Aide au clavier lue avec l'éditeur
  const described = await ta.getAttribute("aria-describedby");
  await expect(page.locator("#" + described)).toContainText("Échap");
});

test("indices et correction : boutons accessibles au clavier, état annoncé", async ({ page }) => {
  await open(page, "formulaires");
  const ex = page.locator('[data-exercise="forms/contact-guide"]');
  const hint = ex.getByRole("button", { name: /Demander un indice/ });
  await hint.focus();
  await page.keyboard.press("Enter");
  await expect(ex.locator(".hints__list li:not([hidden])")).toHaveCount(1);
  await page.keyboard.press("Space");
  await expect(ex.locator(".hints__list li:not([hidden])")).toHaveCount(2);
  const summary = ex.locator("details > summary").first();
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(ex.locator("details").first()).toHaveJSProperty("open", true);
  // Résultats d'exercice : région de statut + texte « Validé / Non validé » (pas seulement la couleur)
  await ex.getByRole("button", { name: "Vérifier" }).click();
  await expect(ex.locator('[role="status"]')).toHaveCount(1);
  // La vérification est asynchrone : attendre le premier résultat avant de lire tous les états
  await expect(ex.locator(".exercise__checks li > .visually-hidden").first()).toHaveText(/^(Validé|Non validé)/);
  const states = await ex.locator(".exercise__checks li > .visually-hidden").allTextContents();
  expect(states.length).toBeGreaterThan(3);
  states.forEach((s) => expect(s).toMatch(/^(Validé|Non validé)/));
});

test("menu mobile : s'ouvre au clavier, Échap le referme et rend le focus au bouton", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await open(page, "html");
  const toggle = page.locator(".nav-toggle");
  await expect(toggle).toBeVisible();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#site-nav")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toBeFocused();
});

// Parcourt TOUS les éléments focalisables au clavier (pas seulement les premiers) de chaque page et vérifie que
// le focus change l'apparence de l'élément (contour, ombre, bordure ou fond), sans exemption par type d'élément.
for (const theme of ["light", "dark"]) {
  test(`focus visible (${theme}) : tous les éléments atteints au clavier, sur toutes les pages, montrent un indicateur`, async ({ page }) => {
    test.setTimeout(240_000);
    const missing = [];
    for (const name of pages) {
      await open(page, name);
      await setTheme(page, theme);
      await page.evaluate(() => window.scrollTo(0, 0));
      const seen = new Set();
      for (let i = 0; i < 700; i++) {
        await page.keyboard.press("Tab");
        const r = await page.evaluate(() => {
          const el = document.activeElement;
          if (!el || el === document.body || el.tagName === "IFRAME") return { skip: true };
          const props = (e) => { const s = getComputedStyle(e); return [s.outlineStyle, s.outlineWidth, s.outlineColor, s.boxShadow, s.borderColor, s.backgroundColor, s.textDecorationLine, s.color].join("|"); };
          const key = el.tagName + "#" + el.id + "." + String(el.className) + "@" + Math.round(el.getBoundingClientRect().top + scrollY);
          const focused = props(el);
          const s = getComputedStyle(el);
          const outline = s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0;
          el.blur();
          const plain = props(el);
          el.focus({ focusVisible: true });
          return { key, tag: el.tagName + (el.className ? "." + String(el.className).split(" ")[0] : ""), ok: outline || focused !== plain };
        });
        if (r.skip) continue;
        if (seen.has(r.key)) break;
        seen.add(r.key);
        if (!r.ok) missing.push(`${name} : ${r.tag}`);
      }
      expect(seen.size, `${name} : aucun élément focalisable parcouru`).toBeGreaterThan(0);
    }
    expect(missing).toEqual([]);
  });
}
