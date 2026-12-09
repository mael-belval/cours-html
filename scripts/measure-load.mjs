// Mesure de chargement de pages riches en éditeurs : aperçus rendus à l'ouverture, tâches longues (proxy du temps de blocage),
// octets JS/CSS. Usage : (dist/ servi sur le port 4399)  node scripts/measure-load.mjs [page…]
// Conditions : Chromium headless de Playwright, sans limitation CPU ni réseau ; valeurs indicatives, à comparer entre elles.
import { chromium } from "@playwright/test";

const base = process.env.BASE || "http://localhost:4399";
const pages = process.argv.slice(2).length ? process.argv.slice(2) : ["exos-bonus", "css-bases", "html", "mise-en-page"];
const browser = await chromium.launch();
for (const name of pages) {
  const runs = [];
  for (let i = 0; i < 3; i++) {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await page.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
    await page.addInitScript(() => {
      window.__long = 0;
      new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__long += Math.max(0, e.duration - 50)))).observe({ entryTypes: ["longtask"] });
    });
    let bytes = 0;
    page.on("response", async (r) => { const u = r.url(); if (/\.(js|css)$/.test(u)) { try { bytes += (await r.body()).length; } catch (e) { /* ignoré */ } } });
    await page.goto(`${base}/pages/${name}.html`);
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(800);
    const m = await page.evaluate(() => ({
      iframes: document.querySelectorAll("iframe").length,
      rendered: [...document.querySelectorAll("iframe")].filter((f) => { try { return f.contentDocument && f.contentDocument.body && f.contentDocument.body.childNodes.length > 0; } catch (e) { return false; } }).length,
      tbt: Math.round(window.__long)
    }));
    runs.push({ ...m, kb: Math.round(bytes / 1024) });
    await ctx.close();
  }
  const med = (k) => runs.map((r) => r[k]).sort((a, b) => a - b)[1];
  console.log(`${name.padEnd(14)} aperçus ${med("rendered")}/${med("iframes")} rendus à l'ouverture · temps de blocage (tâches > 50 ms) ${med("tbt")} ms · JS+CSS ${med("kb")} Ko`);
}
await browser.close();
