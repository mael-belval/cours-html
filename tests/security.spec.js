// P0 — Isolation des aperçus : le code saisi par l'étudiant ne doit jamais bénéficier des droits du site.
import { test, expect } from "@playwright/test";
import { open, offline, pageList, previewsMounted, fillPreview } from "./support/site.js";

// Code « hostile » : tente de lire le stockage, de modifier ou de rediriger la page principale.
const HOSTILE = `<h1 id="t">Aperçu</h1>
<script>
  try { window.parent.__pwned = "script"; window.top.location = "/pages/td.html"; localStorage.setItem("r102:pwned", "1"); } catch (e) {}
</script>
<img src="x" onerror="try{parent.__pwned='onerror';top.location='/pages/td.html'}catch(e){}">
<a id="top" href="/pages/td.html" target="_top">haut</a>
<a id="blank" href="https://example.org/" target="_blank">nouvel onglet</a>
<form id="f" action="/pages/td.html" method="post"><button id="send">Envoyer</button></form>
<meta http-equiv="refresh" content="0;url=/pages/td.html">`;

test("toutes les iframes de toutes les pages sont en bac à sable, sans scripts", async ({ page }) => {
  for (const name of pageList()) {
    await open(page, name);
    await previewsMounted(page);
    const frames = await page.locator("iframe").evaluateAll((fs) => fs.map((f) => ({ sandbox: f.getAttribute("sandbox"), title: f.title })));
    for (const f of frames) {
      expect(f.sandbox, `iframe sans sandbox sur ${name}`).not.toBeNull();
      const flags = f.sandbox.split(/\s+/);
      expect(flags, `${name} : allow-scripts interdit`).not.toContain("allow-scripts");
      expect(flags, `${name} : navigation de la page principale interdite`).not.toContain("allow-top-navigation");
      expect(flags.filter((x) => x.startsWith("allow-top-navigation")), name).toEqual([]);
      expect(flags, `${name} : pas de soumission de formulaire`).not.toContain("allow-forms");
      expect(flags, `${name} : pas de pointer lock`).not.toContain("allow-pointer-lock");
    }
  }
});

test("le code de l'aperçu intégré n'exécute aucun script et n'atteint ni la page ni le stockage", async ({ page }) => {
  await open(page, "html");
  const root = page.locator('[data-exercise="html/td2-exo1"]');
  await fillPreview(root, HOSTILE);
  expect(await page.evaluate(() => window.__pwned)).toBeUndefined();
  expect(await page.evaluate(() => localStorage.getItem("r102:pwned"))).toBeNull();
  expect(new URL(page.url()).pathname).toBe("/pages/html.html");
});

test("liens, formulaires et redirections de l'aperçu ne font pas naviguer la page principale", async ({ page, context }) => {
  await open(page, "html");
  const root = page.locator('[data-exercise="html/td2-exo1"]');
  // Sans la redirection <meta refresh> (déjà couverte ailleurs) : elle ferait disparaître le contenu avant les clics
  await root.locator("textarea").first().fill(HOSTILE.replace(/<meta[^>]*>/, ""));
  // iframe en chargement paresseux : WebKit ne la charge que si elle est dans la fenêtre
  await root.locator("iframe").scrollIntoViewIfNeeded();
  const frame = page.frameLocator('[data-exercise="html/td2-exo1"] iframe[title^="Aperçu"]');
  await frame.locator("#t").waitFor();
  await frame.locator("#top").click();
  await frame.locator("#send").click();
  // Navigation éventuelle : on laisse la page se stabiliser sur un état observable (chargement terminé)
  await page.waitForLoadState("load");
  expect(new URL(page.url()).pathname).toBe("/pages/html.html");
  // Un lien target=_blank s'ouvre dans un onglet sans relation avec la page (noopener)
  const popup = context.waitForEvent("page", { timeout: 3000 }).catch(() => null);
  await frame.locator("#blank").click();
  const p = await popup;
  if (p) {
    expect(await p.evaluate(() => window.opener)).toBeNull();
    await p.close();
  }
});

for (const mode of ["intégré", "onglet"]) {
  test(`une fenêtre ouverte depuis l'aperçu ${mode} hérite du bac à sable : aucun script du site n'y tourne`, async ({ page, context, browserName }) => {
    await open(page, "html");
    const root = page.locator('[data-exercise="html/td2-exo1"]');
    await fillPreview(root, '<a id="p" href="/pages/td.html" target="_blank">popup</a>');
    let tab = null;
    let frame = page.frameLocator('[data-exercise="html/td2-exo1"] iframe[title^="Aperçu"]');
    if (mode === "onglet") {
      [tab] = await Promise.all([context.waitForEvent("page"), root.getByRole("button", { name: /Ouvrir/ }).click()]);
      await tab.waitForLoadState();
      frame = tab.frameLocator("iframe");
    }
    const opened = context.waitForEvent("page", { timeout: 15_000 }).catch(() => null);
    await frame.locator("#p").click();
    const popup = await opened;
    // Firefox n'ouvre pas de fenêtre depuis l'iframe à origine opaque de l'onglet : c'est plus restrictif, donc sans risque
    if (!popup && browserName === "firefox" && mode === "onglet") { if (tab) await tab.close(); return; }
    expect(popup, "la fenêtre devait s'ouvrir").not.toBeNull();
    await popup.waitForLoadState();
    // Sans `allow-popups-to-escape-sandbox`, la fenêtre garde les restrictions : les scripts du site sont bloqués
    expect(await popup.evaluate(() => typeof window.R102), "scripts du site exécutés dans la fenêtre").toBe("undefined");
    // Onglet : origine opaque héritée ; intégré : même origine mais sans script, donc rien ne peut lire le stockage
    if (mode === "onglet") expect(await popup.evaluate(() => { try { localStorage.getItem("x"); return "accessible"; } catch (e) { return e.name; } })).toBe("SecurityError");
    await popup.close();
    if (tab) await tab.close();
  });
}

test("aucune iframe d'aperçu ne porte allow-popups-to-escape-sandbox", async ({ page }) => {
  await open(page, "html");
  const flags = await page.locator("iframe").evaluateAll((fs) => fs.map((f) => f.getAttribute("sandbox") || ""));
  for (const f of flags) expect(f.split(/\s+/)).not.toContain("allow-popups-to-escape-sandbox");
});

test("« Ouvrir » : l'onglet reçoit une enveloppe de confiance + iframe à origine opaque, sans scripts", async ({ page, context }) => {
  await open(page, "html");
  const root = page.locator('[data-exercise="html/td2-exo1"]');
  await fillPreview(root, HOSTILE);
  const [tab] = await Promise.all([context.waitForEvent("page"), root.getByRole("button", { name: /Ouvrir/ }).click()]);
  await tab.waitForLoadState();
  expect(tab.url()).toMatch(/^blob:/);
  const frame = tab.locator("iframe");
  await expect(frame).toHaveCount(1);
  const sandbox = (await frame.getAttribute("sandbox")).split(/\s+/);
  expect(sandbox).not.toContain("allow-same-origin");
  expect(sandbox).not.toContain("allow-scripts");
  expect(sandbox.some((f) => f.startsWith("allow-top-navigation"))).toBe(false);
  // L'enveloppe elle-même interdit les scripts (CSP) : le code saisi n'y est jamais écrit directement
  expect(await tab.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute("content")).toContain("script-src 'none'");
  expect(await tab.locator("body > :not(iframe)").count()).toBe(0);
  // Contenu de l'aperçu : origine opaque, pas d'accès au stockage du site, aucun script exécuté
  const inner = tab.frames().find((f) => f !== tab.mainFrame());
  expect(inner, "iframe interne").toBeTruthy();
  expect(await inner.evaluate(() => window.origin)).toBe("null");
  expect(await inner.evaluate(() => { try { localStorage.getItem("r102:done"); return "accessible"; } catch (e) { return e.name; } })).toBe("SecurityError");
  expect(await inner.evaluate(() => window.__pwned)).toBeUndefined();
  // La page principale n'a pas été modifiée
  expect(await page.evaluate(() => window.__pwned)).toBeUndefined();
  expect(await page.evaluate(() => localStorage.getItem("r102:pwned"))).toBeNull();
  await tab.close();
});

test("« Ouvrir » ne donne pas plus de droits que l'aperçu intégré, même sans le code hostile", async ({ page, context }) => {
  await open(page, "html");
  const root = page.locator('[data-exercise="html/td2-exo1"]');
  const [tab] = await Promise.all([context.waitForEvent("page"), root.getByRole("button", { name: /Ouvrir/ }).click()]);
  await tab.waitForLoadState();
  const inner = tab.frames().find((f) => f !== tab.mainFrame());
  expect(await inner.evaluate(() => window.origin)).toBe("null");
  await tab.close();
});

test("exception documentée : le script de la démo « source ou DOM » s'exécute seulement en origine opaque", async ({ page, context }) => {
  await open(page, "debogage");
  const pg = page.locator("[data-playground][data-tab-scripts]");
  await expect(pg).toHaveCount(1);
  // Aperçu intégré : toujours sans script (le paragraphe ajouté par le script n'apparaît pas)
  await expect(pg.locator("iframe").first()).toHaveAttribute("sandbox", /^((?!allow-scripts).)*$/);
  const [tab] = await Promise.all([context.waitForEvent("page"), pg.getByRole("button", { name: /Ouvrir/ }).click()]);
  await tab.waitForLoadState();
  const frame = tab.locator("iframe");
  const sandbox = (await frame.getAttribute("sandbox")).split(/\s+/);
  expect(sandbox).toContain("allow-scripts");
  expect(sandbox).not.toContain("allow-same-origin");
  const inner = tab.frames().find((f) => f !== tab.mainFrame());
  await expect.poll(() => inner.evaluate(() => document.querySelectorAll("p").length)).toBe(2);
  expect(await inner.evaluate(() => window.origin)).toBe("null");
  expect(await inner.evaluate(() => { try { return String(window.parent.document.title); } catch (e) { return e.name; } })).toBe("SecurityError");
  expect(await inner.evaluate(() => { try { localStorage.getItem("x"); return "accessible"; } catch (e) { return e.name; } })).toBe("SecurityError");
  await tab.close();
});

test("les adresses Blob sont libérées (revokeObjectURL) après usage", async ({ page, context }) => {
  await page.clock.install();
  await open(page, "html");
  const root = page.locator('[data-exercise="html/td2-exo1"]');
  const urls = [];
  for (let i = 0; i < 3; i++) {
    const [tab] = await Promise.all([context.waitForEvent("page"), root.getByRole("button", { name: /Ouvrir/ }).click()]);
    urls.push(tab.url());
    await tab.close();
  }
  // Tant que le délai n'est pas écoulé, l'adresse est lisible depuis la page
  expect(await page.evaluate((u) => fetch(u).then(() => "ok", () => "revoked"), urls[0])).toBe("ok");
  await page.clock.fastForward(61_000);
  for (const u of urls) {
    expect(await page.evaluate((x) => fetch(x).then(() => "ok", () => "revoked"), u)).toBe("revoked");
  }
});

test("vérifications répétées : aucune iframe de rendu masquée ne s'accumule", async ({ page }) => {
  await open(page, "responsive");
  const name = "responsive/media-query";
  const btn = page.locator(`[data-exercise="${name}"]`).getByRole("button", { name: "Vérifier" });
  const count = () => page.locator("iframe").count();
  const before = await count();
  for (let i = 0; i < 8; i++) {
    await btn.click();
    await page.locator(`[data-exercise="${name}"][data-state="idle"]`).waitFor();
  }
  expect(await count()).toBe(before);
  expect(await page.locator('iframe[title^="Rendu de vérification"]').count()).toBe(0);
});

test("l'aperçu ne peut pas modifier la page principale : thème, titre et DOM restent intacts", async ({ page }) => {
  await open(page, "css-bases");
  const root = page.locator('[data-exercise="css/td3-exo1"]');
  const title = await page.title();
  await fillPreview(root, '<style>html,body{display:none}</style><script>document.title="pwn";parent.document.body.innerHTML=""</script><p>x</p>');
  expect(await page.title()).toBe(title);
  await expect(page.locator("main h1, #contenu h1").first()).toBeVisible();
});
