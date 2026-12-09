// Cycle de vie de CHAQUE exercice auto-corrigé :
//  initial incomplet → échec ; correction officielle → tout validé ; modification → résultats actualisés ;
//  réinitialisation → état initial ; code invalide → interface non bloquée.
import { test, expect } from "@playwright/test";
import { exerciseIndex, open, readExercise, runWith, verify, failing, results } from "./support/site.js";

const exercises = exerciseIndex();

test("chaque exercice des pages a ses critères, et chaque catalogue a son exercice", async ({ page }) => {
  expect(exercises.length).toBeGreaterThanOrEqual(30);
  const names = exercises.map((e) => e.name);
  expect(new Set(names).size, "noms d'exercices uniques").toBe(names.length);
  const ids = exercises.map((e) => e.id);
  expect(new Set(ids).size, "ancres d'exercices uniques").toBe(ids.length);
  names.forEach((n) => expect(n, "identifiant stable : minuscules, chiffres, tirets").toMatch(/^[a-z0-9-]+\/[a-z0-9-]+$/));
  await open(page, "html");
  const registry = await page.evaluate(() => window.R102.exercises.names());
  expect(names.filter((n) => !registry.includes(n)), "exercices sans critères").toEqual([]);
  expect(registry.filter((n) => !names.includes(n)), "critères sans exercice").toEqual([]);
});

for (const ex of exercises) {
  test.describe(`${ex.name} (${ex.page})`, () => {
    test("code initial : critères non satisfaits, aucun critère illisible", async ({ page }) => {
      const debug = [];
      page.on("console", (m) => { if (m.type() === "debug") debug.push(m.text()); });
      await open(page, ex.page);
      const r = await verify(page, ex.name);
      expect(r.length).toBeGreaterThan(0);
      expect(failing(r).length, "le code de départ ne doit pas tout valider").toBeGreaterThan(0);
      expect(debug.filter((t) => /ReferenceError|TypeError: .* is not a function/.test(t)), "critères mal écrits").toEqual([]);
    });

    test("correction officielle : tous les critères sont validés", async ({ page }) => {
      const errors = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      const debug = [];
      page.on("console", (m) => { if (m.type() === "debug") debug.push(m.text()); });
      await open(page, ex.page);
      const { solution, hasSolution } = await readExercise(page, ex.name);
      test.skip(!hasSolution, "pas de correction fournie dans la page");
      const code = {};
      if (solution.html) code.html = solution.html;
      if (solution.css) code.css = solution.css;
      const r = await runWith(page, ex.name, code);
      expect(failing(r), "critères non validés par la correction").toEqual([]);
      expect(debug.filter((t) => /ReferenceError|TypeError/.test(t))).toEqual([]);
      expect(errors).toEqual([]);
      // La réussite est mémorisée, le résultat courant est affiché
      await expect(page.locator(`[data-exercise="${ex.name}"]`)).toHaveClass(/is-done/);
      await expect(page.locator(`[data-exercise="${ex.name}"]`)).toHaveClass(/is-passing/);
    });

    test("modification d'une solution correcte : résultats actualisés, réussite mémorisée", async ({ page }) => {
      await open(page, ex.page);
      const { solution, hasSolution } = await readExercise(page, ex.name);
      test.skip(!hasSolution, "pas de correction fournie dans la page");
      const code = {};
      if (solution.html) code.html = solution.html;
      if (solution.css) code.css = solution.css;
      expect(failing(await runWith(page, ex.name, code))).toEqual([]);
      // On vide le code : plus rien ne doit être validé « en entier »
      const broken = await runWith(page, ex.name, Object.fromEntries(Object.keys(code).map((l) => [l, ""])));
      expect(failing(broken).length).toBeGreaterThan(0);
      const root = page.locator(`[data-exercise="${ex.name}"]`);
      await expect(root).not.toHaveClass(/is-passing/);
      // Le statut historique est conservé, avec une mention explicite
      await expect(root).toHaveClass(/is-done/);
      await expect(root.locator(".badge-done")).toContainText("version précédente");
      // Elle repasse en réussite quand on remet la correction
      expect(failing(await runWith(page, ex.name, code))).toEqual([]);
      await expect(root).toHaveClass(/is-passing/);
      await expect(root.locator(".badge-done")).toHaveText("Réussi");
    });

    test("réinitialisation : l'éditeur et les résultats reviennent à l'état initial", async ({ page }) => {
      await open(page, ex.page);
      const { initial, solution, hasSolution } = await readExercise(page, ex.name);
      test.skip(!hasSolution, "pas de correction fournie dans la page");
      await runWith(page, ex.name, { html: solution.html || "<p>x</p>" });
      const root = page.locator(`[data-exercise="${ex.name}"]`);
      await root.getByRole("button", { name: "Réinitialiser" }).click();
      for (const [lang, value] of Object.entries(initial)) {
        await expect(root.locator(`textarea[aria-labelledby$="-tab-${lang}"]`)).toHaveValue(value);
      }
      await expect(root.locator(".exercise__checks li.pass, .exercise__checks li.fail")).toHaveCount(0);
      await expect(root).not.toHaveClass(/is-passing/);
    });

    test("HTML ou CSS invalide : l'interface reste utilisable", async ({ page }) => {
      const errors = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      await open(page, ex.page);
      const { langs } = await readExercise(page, ex.name);
      const bad = {};
      if (langs.includes("html")) bad.html = "<div><p>non fermé <b><span></div></p> <img src=";
      if (langs.includes("css")) bad.css = "{{ color: ; } @media ( ; p { ";
      const r = await runWith(page, ex.name, bad);
      expect(r.length).toBeGreaterThan(0);
      // Le bouton répond encore et la page ne plante pas
      await verify(page, ex.name);
      await expect(page.locator(`[data-exercise="${ex.name}"]`).getByRole("button", { name: "Vérifier" })).toBeEnabled();
      expect(errors).toEqual([]);
    });
  });
}
