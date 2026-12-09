// Progression : persistance, onglets multiples, stockage indisponible ou invalide, réinitialisation, thème, auto-évaluation.
import { test, expect } from "@playwright/test";
import { open, offline, readExercise, runWith, failing } from "./support/site.js";

const EX = "html/td2-exo3";

/** Réussit un exercice avec sa correction officielle. */
async function succeed(page, name = EX, pageName = "html") {
  const { solution } = await readExercise(page, name);
  const code = {};
  if (solution.html) code.html = solution.html;
  if (solution.css) code.css = solution.css;
  expect(failing(await runWith(page, name, code))).toEqual([]);
}

const stored = (page, key) => page.evaluate((k) => JSON.parse(localStorage.getItem("r102:" + k)), key);

test("la réussite survit à l'actualisation et se reflète sur l'accueil et la jauge du module", async ({ page }) => {
  await open(page, "html");
  await succeed(page);
  expect(await stored(page, "done")).toContain(EX);
  await page.reload();
  await expect(page.locator(`[data-exercise="${EX}"]`)).toHaveClass(/is-done/);
  // Jauge locale (sidebar du module)
  await expect(page.locator("[data-page-progress-count]")).toHaveText(/^1\/\d+$/);
  // Indicateur global (accueil)
  await page.goto("/");
  await expect(page.locator("[data-resume-count]")).toContainText("1 exercice réussi sur");
  await expect(page.locator('[data-module-progress="html"]')).toContainText(/^1\/\d+ exercices? réussis?$/);
});

test("la réussite survit à la fermeture et à la réouverture du navigateur (contexte persistant)", async ({ browserName }, testInfo) => {
  // Justification : sous Linux, Playwright ferme aussitôt un contexte persistant WebKit (limite de l'outil, pas du site) ; la persistance est vérifiée avec Chromium et Firefox.
  test.skip(browserName === "webkit", "launchPersistentContext non fiable avec WebKit (Playwright)");
  const dir = testInfo.outputPath("profil");
  const playwright = await import("@playwright/test");
  const chromium = playwright[browserName]; // le navigateur du projet en cours (chromium, firefox ou webkit)
  let ctx = await chromium.launchPersistentContext(dir, { baseURL: testInfo.project.use.baseURL });
  let page = await ctx.newPage();
  await open(page, "html");
  await succeed(page);
  await ctx.close();
  ctx = await chromium.launchPersistentContext(dir, { baseURL: testInfo.project.use.baseURL });
  page = await ctx.newPage();
  await open(page, "html");
  await expect(page.locator(`[data-exercise="${EX}"]`)).toHaveClass(/is-done/);
  await ctx.close();
});

test("plusieurs onglets : la progression se propage sans recharger", async ({ context }) => {
  const a = await context.newPage();
  const b = await context.newPage();
  await open(a, "html");
  await open(b, "html");
  await expect(b.locator("[data-page-progress-count]")).toHaveText(/^0\//);
  await succeed(a);
  await expect(b.locator("[data-page-progress-count]")).toHaveText(/^1\//);
  await expect(b.locator(`[data-exercise="${EX}"]`)).toHaveClass(/is-done/);
});

test("première réussite mémorisée : modifier la solution ne retire pas la progression", async ({ page }) => {
  await open(page, "html");
  await succeed(page);
  await runWith(page, EX, { html: "" });
  expect(await stored(page, "done")).toContain(EX);
  await expect(page.locator("[data-page-progress-count]")).toHaveText(/^1\//);
  await expect(page.locator(`[data-exercise="${EX}"]`)).not.toHaveClass(/is-passing/);
});

test("localStorage indisponible : la page fonctionne, sans erreur, avec un stockage en mémoire", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new DOMException("denied", "SecurityError"); } });
  });
  await open(page, "html");
  await succeed(page);
  // Pendant la session, la progression reste cohérente ; rien n'est écrit sur le disque
  await expect(page.locator("[data-page-progress-count]")).toHaveText(/^1\//);
  await expect(page.locator(`[data-exercise="${EX}"]`)).toHaveClass(/is-done/);
  expect(errors).toEqual([]);
});

test("données invalides ou d'une ancienne version : ignorées, sans erreur", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await offline(page);
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.setItem("r102:done", JSON.stringify(["ancien id", 42, null, { a: 1 }, "html/td2-exo3", "html/td2-exo3"]));
    localStorage.setItem("r102:last", "{pas du json");
    localStorage.setItem("r102:quiz", JSON.stringify("pas une liste"));
    localStorage.removeItem("r102:schema");
  });
  await page.reload();
  await page.waitForFunction(() => window.R102);
  expect(await page.evaluate(() => window.R102.progress.all())).toEqual(["html/td2-exo3"]);
  expect(await page.evaluate(() => window.R102.progress.quizzes())).toEqual([]);
  // Les données sont réécrites au format courant
  expect(await stored(page, "done")).toEqual(["html/td2-exo3"]);
  expect(await stored(page, "schema")).toBeGreaterThanOrEqual(2);
  await expect(page.locator("[data-resume-count]")).toContainText("1 exercice réussi");
  expect(errors).toEqual([]);

  // Format entièrement cassé
  await page.evaluate(() => localStorage.setItem("r102:done", "{{{"));
  await page.reload();
  await expect(page.locator("[data-resume-count]")).toBeHidden();
  expect(errors).toEqual([]);
});

test("réinitialisation : demande une confirmation, conserve le thème", async ({ page }) => {
  await open(page, "html");
  await succeed(page);
  await page.getByRole("button", { name: /thème/ }).click();
  const theme = await stored(page, "theme");
  expect(["light", "dark"]).toContain(theme);
  await page.goto("/");
  const reset = page.getByRole("button", { name: "Effacer ma progression" });

  // Refus : rien n'est effacé
  page.once("dialog", (d) => d.dismiss());
  await reset.click();
  expect(await stored(page, "done")).toContain(EX);

  // Acceptation : progression et brouillons effacés, thème conservé
  await page.evaluate(() => localStorage.setItem("r102:pg:test", JSON.stringify({ html: "x" })));
  page.once("dialog", (d) => { expect(d.message()).toMatch(/Effacer/); d.accept(); });
  await Promise.all([page.waitForNavigation(), reset.click()]);
  expect(await stored(page, "done")).toBeNull();
  expect(await stored(page, "pg:test")).toBeNull();
  expect(await stored(page, "theme")).toBe(theme);
  await expect(page.locator("[data-resume-count]")).toBeHidden();
});

test("la mention du caractère local des données est présente sur l'accueil", async ({ page }) => {
  await open(page, "index");
  await page.evaluate(() => window.R102.progress.markDone("html/td2-exo1"));
  await page.reload();
  await expect(page.locator(".resume__note")).toContainText("uniquement dans ce navigateur");
});

test("thème : le choix est conservé après rechargement et sur les autres pages", async ({ page }) => {
  await open(page, "html");
  const before = await page.evaluate(() => document.documentElement.dataset.theme || "auto");
  await page.getByRole("button", { name: /thème/ }).click();
  const chosen = await page.evaluate(() => document.documentElement.dataset.theme);
  expect(chosen).toBeTruthy();
  expect(chosen).not.toBe(before);
  await page.reload();
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe(chosen);
  await page.goto("/pages/css-bases.html");
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe(chosen);
});

test("brouillon : le code modifié est conservé après rechargement, la réinitialisation l'efface", async ({ page }) => {
  await open(page, "html");
  await page.locator(`[data-exercise="${EX}"] textarea`).first().fill("<p>mon brouillon</p>");
  await page.waitForFunction(() => Object.keys(localStorage).some((k) => k.startsWith("r102:pg:")));
  await page.reload();
  await expect(page.locator(`[data-exercise="${EX}"] textarea`).first()).toHaveValue("<p>mon brouillon</p>");
  await page.locator(`[data-exercise="${EX}"]`).getByRole("button", { name: "Réinitialiser" }).click();
  expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("r102:pg:")))).toEqual([]);
});

test("brouillon invalide : ignoré sans erreur", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await offline(page);
  await page.goto("/pages/html.html");
  await page.evaluate(() => { localStorage.setItem("r102:pg:html-td2-exo3", JSON.stringify({ html: 12, css: ["x"] })); });
  await page.reload();
  await page.waitForFunction(() => window.Playground);
  await expect(page.locator(`[data-exercise="${EX}"] textarea`).first()).not.toHaveValue("12");
  expect(errors).toEqual([]);
});

test("grille d'auto-évaluation : le choix est conservé et la remise à zéro fonctionne", async ({ page }) => {
  await open(page, "competences");
  const first = page.locator("select[data-skill]").first();
  const options = await first.locator("option").evaluateAll((o) => o.map((x) => x.value));
  const value = options.find((v) => v === "2") || options[1];
  await first.selectOption(value);
  await expect(page.locator("[data-skills-count]")).not.toContainText("0 compétence acquise sur");
  await page.reload();
  await expect(page.locator("select[data-skill]").first()).toHaveValue(value);
  await page.locator("[data-skills-reset]").click();
  await expect(page.locator("select[data-skill]").first()).toHaveValue("");
});
