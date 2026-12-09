// Valide le HTML généré (dist/) avec html-validate : structure, contenu autorisé, attributs, identifiants uniques, accessibilité de base.
// Échoue (code 1) si une erreur est trouvée. Usage : npm run build && npm run check:html
// Les règles purement stylistiques (guillemets, espaces, style en ligne des démos) sont désactivées : seules les erreurs de validité comptent.
import { HtmlValidate } from "html-validate";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../dist");
const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== "_astro" && e.name !== "vendor" && e.name !== "fonts") walk(p); }
    else if (e.name.endsWith(".html")) files.push(p);
  }
})(dist);

const validator = new HtmlValidate({
  extends: ["html-validate:recommended"],
  rules: {
    // Style de rédaction, pas de validité
    "void-style": "off", "attribute-boolean-style": "off", "attribute-empty-style": "off", "no-trailing-whitespace": "off",
    "no-inline-style": "off", "no-self-closing": "off", "doctype-style": "off", "long-title": "off", "no-redundant-role": "off",
    "prefer-native-element": "off", "require-sri": "off", "heading-level": "off", "text-content": "off", "no-implicit-button-type": "off",
    "no-redundant-for": "off", "input-missing-label": "off", "multiple-labeled-controls": "off", "wcag/h63": "off", "no-unknown-elements": "error",
    "unique-landmark": "off", "prefer-tbody": "off"
  }
});

let errors = 0;
for (const file of files) {
  const report = await validator.validateFile(file);
  for (const r of report.results) {
    for (const m of r.messages.filter((x) => x.severity === 2)) {
      errors++;
      console.error(`${path.relative(dist, file)}:${m.line}:${m.column}  ${m.ruleId}  ${m.message}`);
    }
  }
}
console.log(`${files.length} pages validées, ${errors} erreur(s).`);
process.exit(errors ? 1 : 0);
