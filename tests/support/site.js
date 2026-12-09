// Utilitaires communs aux tests : liste des exercices, accès au playground, réseau coupé.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const PAGES_DIR = path.join(root, "src/pages/pages");

/** Tous les exercices déclarés dans les pages : [{ name, page, id, kind }] (lu dans les sources .astro). */
export function exerciseIndex() {
  const out = [];
  for (const file of fs.readdirSync(PAGES_DIR).filter((f) => f.endsWith(".astro"))) {
    const src = fs.readFileSync(path.join(PAGES_DIR, file), "utf8");
    // Les attributs de <Exercise> peuvent être dans n'importe quel ordre : on les lit dans les 600 premiers caractères de la balise
    for (const m of src.matchAll(/<Exercise\b/g)) {
      const head = src.slice(m.index, m.index + 600);
      const name = (head.match(/\bname="([^"]+)"/) || [])[1];
      const id = (head.match(/\bid="([^"]+)"/) || [])[1];
      if (name && id) out.push({ name, id, page: file.replace(/\.astro$/, ""), kind: /\bkind="autonomous"/.test(head) ? "autonomous" : "guided" });
    }
  }
  return out;
}

/** Pages du parcours (une entrée par fichier .astro). */
export const pageList = () => fs.readdirSync(PAGES_DIR).filter((f) => f.endsWith(".astro")).map((f) => f.replace(/\.astro$/, ""));

const PIXEL = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");

/** Coupe le réseau extérieur : les images distantes deviennent un pixel local, le reste est refusé. */
export async function offline(page) {
  await page.route(/^https?:\/\/(?!localhost)/, (route) =>
    route.request().resourceType() === "image"
      ? route.fulfill({ status: 200, contentType: "image/png", body: PIXEL })
      : route.abort());
}

/** Ouvre une page du site (réseau extérieur coupé) et attend que les éditeurs soient montés. */
export async function open(page, name) {
  await offline(page);
  await page.goto(name === "index" ? "/" : `/pages/${name}.html`);
  await page.waitForFunction(() => window.R102 && (!document.querySelector("[data-playground]") || window.Playground));
}

/** Lit un exercice : code de départ et solution(s) fournie(s) dans la page. */
export async function readExercise(page, name) {
  return page.evaluate((n) => {
    const root = document.querySelector(`[data-exercise="${n}"]`);
    const pg = root.querySelector("[data-playground]")._pg;
    const blocks = [...root.querySelectorAll("details pre code")].map((c) => c.textContent);
    const solution = { html: "", css: "" };
    for (const b of blocks) {
      const t = b.trim();
      if (/^(<|$)/.test(t)) solution.html += (solution.html ? "\n" : "") + t;
      else solution.css += (solution.css ? "\n" : "") + t;
    }
    return { initial: pg.initial, solution, hasSolution: blocks.length > 0, langs: Object.keys(pg.initial) };
  }, name);
}

/**
 * Remplace le code d'un exercice puis attend que la vérification soit terminée.
 * Renvoie [{ label, pass }] dans l'ordre des critères.
 */
export async function runWith(page, name, code) {
  const sel = `[data-exercise="${name}"]`;
  await page.evaluate(({ sel, code }) => new Promise((resolve) => {
    const pg = document.querySelector(sel + " [data-playground]")._pg;
    pg.iframe.addEventListener("load", () => resolve(), { once: true });
    Object.keys(code).forEach((l) => pg.setCode(l, code[l]));
  }), { sel, code });
  await page.locator(sel).and(page.locator('[data-state="idle"]')).waitFor();
  return results(page, name);
}

/** Clique sur « Vérifier » et renvoie les résultats. */
export async function verify(page, name) {
  const sel = `[data-exercise="${name}"]`;
  await page.locator(sel).getByRole("button", { name: "Vérifier" }).click();
  await page.locator(sel).and(page.locator('[data-state="idle"]')).waitFor();
  return results(page, name);
}

export const results = (page, name) =>
  page.locator(`[data-exercise="${name}"] .exercise__checks li`).evaluateAll((lis) =>
    lis.map((li) => ({ label: li.textContent.replace(/^(Validé|Non validé|Pas encore vérifié)[^:]*: /, ""), pass: li.classList.contains("pass"), fail: li.classList.contains("fail") })));

/** Critères échoués (libellés), pour un message d'erreur lisible. */
export const failing = (r) => r.filter((c) => !c.pass).map((c) => c.label);

/** Le libellé commence par… ? Retourne l'état du critère correspondant. */
export function criterion(r, startsWith) {
  const c = r.find((x) => x.label.startsWith(startsWith));
  if (!c) throw new Error(`Critère introuvable : « ${startsWith} »\nCritères : ${r.map((x) => x.label).join(" | ")}`);
  return c.pass;
}

/** Attend que les démos aient monté tous leurs éditeurs (une iframe d'aperçu par éditeur). */
export const previewsMounted = (page) =>
  page.waitForFunction(() => [...document.querySelectorAll("[data-playground]")].every((p) => p.querySelector("iframe")));

/** Remplit le premier éditeur d'un exercice puis attend que l'aperçu affiche ce code (au lieu d'une temporisation fixe). */
export async function fillPreview(root, code) {
  await root.locator("textarea").first().fill(code);
  const snippet = code.slice(0, 24);
  await root.locator("iframe").first().evaluate(
    (f, snip) => new Promise((resolve) => {
      const ok = () => f.srcdoc.includes(snip) && f.contentDocument && f.contentDocument.readyState === "complete" && f.contentDocument.body && f.contentDocument.body.innerHTML.length > 0;
      const t = setInterval(() => { if (ok()) { clearInterval(t); resolve(); } }, 25);
    }),
    snippet
  );
}
