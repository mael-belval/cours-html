// Tests de NON-RÉGRESSION des critères : solutions presque correctes (rejetées), solutions alternatives valides (acceptées).
// Chaque test part de la correction officielle de la page, la modifie, puis lit le verdict d'UN critère.
// Références : liste de l'issue, section 2.1 (faux positifs) et 2.2 (alternatives valides).
import { test, expect } from "@playwright/test";
import { open, readExercise, runWith, criterion, failing } from "./support/site.js";

/** Correction officielle d'un exercice, dans la page (HTML + CSS). */
async function official(page, pageName, name) {
  await open(page, pageName);
  const { solution } = await readExercise(page, name);
  const code = {};
  if (solution.html) code.html = solution.html;
  if (solution.css) code.css = solution.css;
  return code;
}

/** Remplace `from` par `to` dans le code (échoue si `from` n'existe pas : le test ne doit pas passer à vide). */
function swap(code, lang, from, to) {
  expect(code[lang], `la correction doit contenir « ${from} »`).toContain(from);
  return { ...code, [lang]: code[lang].replace(from, to) };
}

test.describe("forms/inscription", () => {
  const NAME = "forms/inscription";
  const NUM = "Un champ numérique borné de 1 à 5";
  const RULES = "L'acceptation du règlement";

  test("la correction valide tout", async ({ page }) => {
    const code = await official(page, "formulaires", NAME);
    expect(failing(await runWith(page, NAME, code))).toEqual([]);
  });

  test("un intervalle de 2 à 4 n'est plus accepté", async ({ page }) => {
    const code = await official(page, "formulaires", NAME);
    const r = await runWith(page, NAME, swap(code, "html", 'min="1" max="5"', 'min="2" max="4"'));
    expect(criterion(r, NUM)).toBe(false);
  });

  test("un intervalle de 0 à 10 ou sans borne haute n'est pas accepté", async ({ page }) => {
    const code = await official(page, "formulaires", NAME);
    expect(criterion(await runWith(page, NAME, swap(code, "html", 'min="1" max="5"', 'min="0" max="10"')), NUM)).toBe(false);
    expect(criterion(await runWith(page, NAME, swap(code, "html", 'min="1" max="5"', 'min="1"')), NUM)).toBe(false);
  });

  test("les attributs min et max dans un autre ordre restent acceptés", async ({ page }) => {
    const code = await official(page, "formulaires", NAME);
    expect(criterion(await runWith(page, NAME, swap(code, "html", 'min="1" max="5"', 'max="5" min="1"')), NUM)).toBe(true);
  });

  test("une autre case obligatoire ne tient pas lieu d'acceptation du règlement", async ({ page }) => {
    const code = await official(page, "formulaires", NAME);
    let c = swap(code, "html", 'name="reglement" value="oui" required', 'name="reglement" value="oui"');
    c = swap(c, "html", 'name="interets" value="html"', 'name="interets" value="html" required');
    const r = await runWith(page, NAME, c);
    expect(criterion(r, RULES)).toBe(false);
  });

  test("une autre formulation du règlement est acceptée (conditions)", async ({ page }) => {
    const code = await official(page, "formulaires", NAME);
    let c = swap(code, "html", "J'accepte le règlement", "J'accepte les conditions");
    c = swap(c, "html", 'name="reglement"', 'name="cgu"');
    const r = await runWith(page, NAME, c);
    expect(criterion(r, RULES)).toBe(true);
  });

  test("un label qui englobe le champ (sans for/id) est accepté", async ({ page }) => {
    const code = await official(page, "formulaires", NAME);
    const c = swap(code, "html", '<label for="nom">Nom</label>\n    <input type="text" id="nom" name="nom" required>', '<label>Nom <input type="text" name="nom" required></label>');
    const r = await runWith(page, NAME, c);
    expect(criterion(r, "Chaque champ de saisie est relié à un label")).toBe(true);
  });

  test("un label qui pointe vers un id inexistant n'associe rien", async ({ page }) => {
    const code = await official(page, "formulaires", NAME);
    const r = await runWith(page, NAME, swap(code, "html", '<label for="nom">', '<label for="autre">'));
    expect(criterion(r, "Chaque champ de saisie est relié à un label")).toBe(false);
  });
});

test.describe("forms/contact-guide", () => {
  const NAME = "forms/contact-guide";
  const REQ = "Le prénom et l'adresse e-mail sont obligatoires";

  test("la correction valide tout", async ({ page }) => {
    const code = await official(page, "formulaires", NAME);
    expect(failing(await runWith(page, NAME, code))).toEqual([]);
  });

  test("deux champs obligatoires ne suffisent pas : il faut le prénom ET l'e-mail", async ({ page }) => {
    const code = await official(page, "formulaires", NAME);
    // e-mail non obligatoire, message obligatoire : toujours deux champs « required »
    let c = swap(code, "html", 'id="email" name="email" required', 'id="email" name="email"');
    c = swap(c, "html", '<textarea id="message" name="message">', '<textarea id="message" name="message" required>');
    expect(criterion(await runWith(page, NAME, c), REQ)).toBe(false);
    // prénom non obligatoire
    const c2 = swap(code, "html", 'id="prenom" name="prenom" required', 'id="prenom" name="prenom"');
    expect(criterion(await runWith(page, NAME, c2), REQ)).toBe(false);
  });

  test("le prénom nommé autrement (first-name) est reconnu", async ({ page }) => {
    const code = await official(page, "formulaires", NAME);
    let c = swap(code, "html", 'name="prenom"', 'name="first-name"');
    c = swap(c, "html", 'id="prenom"', 'id="fn"');
    c = swap(c, "html", 'for="prenom"', 'for="fn"');
    expect(criterion(await runWith(page, NAME, c), REQ)).toBe(true);
  });

  test("method en majuscules et action avec barre finale restent acceptées ; une autre cible est rejetée", async ({ page }) => {
    const code = await official(page, "formulaires", NAME);
    expect(criterion(await runWith(page, NAME, swap(code, "html", 'method="post"', 'method="POST"')), "Le formulaire s'envoie en POST")).toBe(true);
    expect(criterion(await runWith(page, NAME, swap(code, "html", 'action="/contact"', 'action="/autre"')), "Le formulaire envoie vers /contact")).toBe(false);
  });

  test("un bouton en dehors du formulaire ne compte pas", async ({ page }) => {
    const code = await official(page, "formulaires", NAME);
    const c = { html: code.html.replace('<button type="submit">Envoyer</button>\n</form>', '</form>\n<button type="submit">Envoyer</button>') };
    expect(criterion(await runWith(page, NAME, c), "Un bouton d'envoi")).toBe(false);
  });
});

test.describe("css/autonome-carte", () => {
  const NAME = "css/autonome-carte";

  test("la correction valide tout", async ({ page }) => {
    const code = await official(page, "css-bases", NAME);
    expect(failing(await runWith(page, NAME, code))).toEqual([]);
  });

  test("un :hover sur un autre élément que le bouton ne valide pas le critère", async ({ page }) => {
    const code = await official(page, "css-bases", NAME);
    const r = await runWith(page, NAME, swap(code, "css", ".carte button:hover", ".carte h2:hover"));
    expect(criterion(r, "Une règle :hover change le fond du bouton")).toBe(false);
  });

  test("un :hover écrit autrement sur le bouton est accepté", async ({ page }) => {
    const code = await official(page, "css-bases", NAME);
    const r = await runWith(page, NAME, swap(code, "css", ".carte button:hover { background: #1e3a8a; }", "button:hover { background-color: navy; }"));
    expect(criterion(r, "Une règle :hover change le fond du bouton")).toBe(true);
  });

  test("une photo arrondie mais rectangulaire n'est pas ronde", async ({ page }) => {
    const code = await official(page, "css-bases", NAME);
    const r = await runWith(page, NAME, swap(code, "css", "width: 120px; height: 120px;", "width: 120px; height: 80px;"));
    expect(criterion(r, "La photo est ronde")).toBe(false);
  });

  test("une photo carrée avec un rayon en pixels suffisant est ronde", async ({ page }) => {
    const code = await official(page, "css-bases", NAME);
    expect(criterion(await runWith(page, NAME, swap(code, "css", "border-radius: 50%;", "border-radius: 60px;")), "La photo est ronde")).toBe(true);
    expect(criterion(await runWith(page, NAME, swap(code, "css", "border-radius: 50%;", "border-radius: 10px;")), "La photo est ronde")).toBe(false);
  });
});

test.describe("css/td3-exo3 (survol du bouton)", () => {
  const NAME = "css/td3-exo3";

  test("la correction valide tout", async ({ page }) => {
    const code = await official(page, "css-bases", NAME);
    expect(failing(await runWith(page, NAME, code))).toEqual([]);
  });

  test("les règles :hover d'un autre élément ne comptent pas", async ({ page }) => {
    await open(page, "css-bases");
    const { solution } = await readExercise(page, NAME);
    const css = solution.css.replace(/button(\s*):hover/g, "h1$1:hover");
    expect(css).not.toBe(solution.css);
    const r = await runWith(page, NAME, { ...(solution.html ? { html: solution.html } : {}), css });
    expect(criterion(r, "Au survol : fond gris foncé")).toBe(false);
    expect(criterion(r, "Au survol : écriture blanche")).toBe(false);
  });
});

test.describe("html/autonome-recette (listes)", () => {
  const NAME = "html/autonome-recette";
  const ING = "Les ingrédients forment une liste non ordonnée";

  test("la correction valide tout", async ({ page }) => {
    const code = await official(page, "html", NAME);
    expect(failing(await runWith(page, NAME, code))).toEqual([]);
  });

  test("quatre enfants qui ne sont pas des <li> ne forment pas une liste d'ingrédients", async ({ page }) => {
    const code = await official(page, "html", NAME);
    let html = code.html;
    for (const item of ["1 kg de pommes de terre", "50 cl de crème", "1 gousse d'ail", "Du sel et du poivre"]) {
      html = html.replace(`<li>${item}</li>`, `<p>${item}</p>`);
    }
    expect(html).not.toBe(code.html);
    const r = await runWith(page, NAME, { html });
    expect(criterion(r, ING)).toBe(false);
  });

  test("seulement trois <li> ne suffisent pas pour quatre ingrédients", async ({ page }) => {
    const code = await official(page, "html", NAME);
    const r = await runWith(page, NAME, swap(code, "html", "      <li>Du sel et du poivre</li>\n", ""));
    expect(criterion(r, ING)).toBe(false);
  });
});

test.describe("critères sur un contenu supprimé (pas de validation à vide)", () => {
  test("a11y/reparer : supprimer les images, liens et champs ne valide rien", async ({ page }) => {
    await open(page, "accessibilite");
    const r = await runWith(page, "a11y/reparer", { html: "<h2>Rien</h2>", css: "" });
    expect(criterion(r, "Toutes les images ont un attribut alt")).toBe(false);
    expect(criterion(r, "Chaque champ a un <label> associé")).toBe(false);
    expect(criterion(r, "Le lien a un libellé explicite")).toBe(false);
  });
});
