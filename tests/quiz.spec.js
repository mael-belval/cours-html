// Quiz : sélection, validation, score, explications, recommencer, progression, clavier.
import { test, expect } from "@playwright/test";
import { open } from "./support/site.js";

const quiz = (page) => page.locator("[data-quiz]").first();

/** Lettres des bonnes réponses, lues dans le DOM (data-answer). */
const answers = (page) => quiz(page).locator("fieldset[data-answer]").evaluateAll((f) => f.map((x) => x.dataset.answer));

async function choose(page, letters) {
  const fs = quiz(page).locator("fieldset[data-answer]");
  for (let i = 0; i < letters.length; i++) {
    await fs.nth(i).locator(`input[value="${letters[i]}"]`).check();
  }
}

/** Une réponse volontairement fausse pour chaque question. */
const wrong = (good) => good.map((l) => (l === "a" ? "b" : "a"));

test.beforeEach(async ({ page }) => { await open(page, "html"); });

test("sélectionner une réponse la coche, une seule par question", async ({ page }) => {
  const fs = quiz(page).locator("fieldset[data-answer]").first();
  const radios = fs.locator("input[type=radio]");
  await radios.nth(0).check();
  await radios.nth(1).check();
  await expect(radios.nth(0)).not.toBeChecked();
  await expect(radios.nth(1)).toBeChecked();
});

test("bonnes réponses : score parfait, marques en texte, explications visibles", async ({ page }) => {
  const good = await answers(page);
  await choose(page, good);
  await quiz(page).getByRole("button", { name: "Valider" }).click();
  await expect(quiz(page).locator(".quiz__score")).toContainText(`Score : ${good.length} / ${good.length}`);
  await expect(quiz(page).locator(".quiz__score")).toContainText("Parfait");
  // Le résultat est écrit en texte, pas seulement en couleur
  await expect(quiz(page).locator(".quiz__mark", { hasText: "Bonne réponse" })).toHaveCount(good.length);
  await expect(quiz(page).locator(".quiz__mark", { hasText: "incorrecte" })).toHaveCount(0);
  const explains = quiz(page).locator(".explain");
  for (let i = 0; i < (await explains.count()); i++) await expect(explains.nth(i)).toBeVisible();
});

test("mauvaises réponses : score à 0, réponse fausse signalée en texte, bonne réponse indiquée", async ({ page }) => {
  const good = await answers(page);
  await choose(page, wrong(good));
  await quiz(page).getByRole("button", { name: "Valider" }).click();
  await expect(quiz(page).locator(".quiz__score")).toContainText(`Score : 0 / ${good.length}`);
  await expect(quiz(page).locator(".quiz__mark", { hasText: "Ta réponse : incorrecte" })).toHaveCount(good.length);
  await expect(quiz(page).locator(".quiz__mark", { hasText: "Bonne réponse" })).toHaveCount(good.length);
});

test("score partiel : une bonne réponse sur deux", async ({ page }) => {
  const good = await answers(page);
  const mixed = good.map((l, i) => (i === 0 ? l : l === "a" ? "b" : "a"));
  await choose(page, mixed);
  await quiz(page).getByRole("button", { name: "Valider" }).click();
  await expect(quiz(page).locator(".quiz__score")).toContainText(`Score : 1 / ${good.length}`);
});

test("question sans réponse : comptée fausse, sans marque « incorrecte »", async ({ page }) => {
  const good = await answers(page);
  await quiz(page).getByRole("button", { name: "Valider" }).click();
  await expect(quiz(page).locator(".quiz__score")).toContainText(`Score : 0 / ${good.length}`);
  await expect(quiz(page).locator(".quiz__mark", { hasText: "Ta réponse" })).toHaveCount(0);
});

test("recommencer efface réponses, marques, explications et score", async ({ page }) => {
  const good = await answers(page);
  await choose(page, wrong(good));
  await quiz(page).getByRole("button", { name: "Valider" }).click();
  await quiz(page).getByRole("button", { name: "Recommencer" }).click();
  await expect(quiz(page).locator(".quiz__mark")).toHaveCount(0);
  await expect(quiz(page).locator("input:checked")).toHaveCount(0);
  await expect(quiz(page).locator(".quiz__score")).toHaveText("");
  const explains = quiz(page).locator(".explain");
  for (let i = 0; i < (await explains.count()); i++) await expect(explains.nth(i)).toBeHidden();
});

test("progression : un score parfait est mémorisé, un score imparfait non", async ({ page }) => {
  const good = await answers(page);
  await choose(page, wrong(good));
  await quiz(page).getByRole("button", { name: "Valider" }).click();
  expect(await page.evaluate(() => localStorage.getItem("r102:quiz"))).toBeNull();
  await quiz(page).getByRole("button", { name: "Recommencer" }).click();
  await choose(page, good);
  await quiz(page).getByRole("button", { name: "Valider" }).click();
  expect(JSON.parse(await page.evaluate(() => localStorage.getItem("r102:quiz")))).toEqual(["html#1"]);
  // L'identifiant est stable après rechargement ; recommencer ne retire pas la réussite
  await page.reload();
  await quiz(page).getByRole("button", { name: "Recommencer" }).click();
  expect(JSON.parse(await page.evaluate(() => localStorage.getItem("r102:quiz")))).toEqual(["html#1"]);
});

test("les identifiants de quiz d'une page sont uniques", async ({ page }) => {
  const names = await page.locator("[data-quiz] input[type=radio]").evaluateAll((r) => r.map((x) => x.name));
  const groups = new Set(names);
  // Chaque question d'un quiz a un groupe de radios distinct sur toute la page
  const perQuestion = await page.locator("[data-quiz] fieldset[data-answer]").count();
  expect(groups.size).toBe(perQuestion);
});

test("utilisable au clavier : flèches entre réponses, Tab entre questions, Entrée valide", async ({ page }) => {
  const good = await answers(page);
  const first = quiz(page).locator("fieldset[data-answer]").first().locator("input[type=radio]");
  await first.nth(0).focus();
  await page.keyboard.press("Space");
  await expect(first.nth(0)).toBeChecked();
  await page.keyboard.press("ArrowDown");
  await expect(first.nth(1)).toBeChecked();
  await page.keyboard.press("Tab");
  // Le focus a quitté le premier groupe pour la question suivante
  expect(await page.evaluate(() => document.activeElement.name)).not.toBe(await first.nth(0).getAttribute("name"));
  await quiz(page).getByRole("button", { name: "Valider" }).focus();
  await page.keyboard.press("Enter");
  await expect(quiz(page).locator(".quiz__score")).toContainText(`/ ${good.length}`);
});

test("le résultat est annoncé : la zone de score est une région de statut", async ({ page }) => {
  await expect(quiz(page).locator(".quiz__score")).toHaveAttribute("role", "status");
});
