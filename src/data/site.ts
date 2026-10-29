// Registre des pages : source unique pour le menu, les cartes de l'accueil, les pagers et les en-têtes.

export interface PageLink { id: string; hint: string }

export interface PageInfo {
  /** Identifiant = nom du fichier dans src/pages/pages/ */
  id: string;
  /** Titre court (menu, pager, carte) */
  title: string;
  /** Titre h1 de la page */
  h1: string;
  /** Titre de l'onglet */
  headTitle: string;
  /** Classe de couleur du module (mod-1 … mod-8, mod-bonus) */
  cls: string;
  /** Surtitre de l'en-tête de page */
  eyebrow: string;
  /** Entrée du menu mise en évidence sur cette page */
  nav: string;
  /** Clé de progression (data-module-progress) */
  progress?: string;
  pagerLabel: string;
  prev: PageLink;
  next: PageLink;
  /** Carte sur l'accueil (absente = pas de carte) */
  card?: { eyebrow: string; summary: string; tags: string[]; /** Pied de carte quand la page n'a pas d'exercices suivis */ note?: string };
}

export const pages: PageInfo[] = [
  {
    id: "internet-web",
    title: "Internet & Web",
    h1: "Internet & Web",
    headTitle: "Internet & Web — R1.02",
    cls: "mod-1",
    eyebrow: "Module 1",
    nav: "modules",
    pagerLabel: "Modules",
    prev: { id: "index", hint: "← Retour" },
    next: { id: "html", hint: "Module suivant →" },
    card: { eyebrow: "Module 1 · Amphi 1", summary: "Histoire, Internet ≠ Web, protocoles, le dialogue HTTP entre client et serveur, les métiers du web.", tags: ["HTTP", "W3C", "client/serveur"], note: "Cours et quiz" },
  },
  {
    id: "html",
    title: "HTML & DOM",
    h1: "HTML & DOM",
    headTitle: "HTML & DOM — R1.02",
    cls: "mod-2",
    eyebrow: "Module 2",
    nav: "modules",
    progress: "html",
    pagerLabel: "Modules",
    prev: { id: "internet-web", hint: "← Module précédent" },
    next: { id: "css-bases", hint: "Module suivant →" },
    card: { eyebrow: "Module 2 · Amphi 1 + TD2", summary: "Balises, structure d'une page, sémantique, arbre DOM et bonnes pratiques.", tags: ["balises", "sémantique", "DOM"] },
  },
  {
    id: "css-bases",
    title: "CSS : sélecteurs & apparence",
    h1: "CSS : sélecteurs & apparence",
    headTitle: "CSS : sélecteurs & apparence — R1.02",
    cls: "mod-3",
    eyebrow: "Module 3",
    nav: "modules",
    progress: "css",
    pagerLabel: "Modules",
    prev: { id: "html", hint: "← Module précédent" },
    next: { id: "mise-en-page", hint: "Module suivant →" },
    card: { eyebrow: "Module 3 · Amphi 2 + TD3", summary: "Lier une feuille de styles, sélecteurs, cascade, couleurs, texte, fonds, ombres.", tags: ["sélecteurs", "couleurs", "pseudo-classes"] },
  },
  {
    id: "mise-en-page",
    title: "Mise en page",
    h1: "Mise en page",
    headTitle: "Mise en page : box model, Flexbox, Grid — R1.02",
    cls: "mod-4",
    eyebrow: "Module 4",
    nav: "modules",
    progress: "layout",
    pagerLabel: "Modules",
    prev: { id: "css-bases", hint: "← Module précédent" },
    next: { id: "bootstrap", hint: "Module suivant →" },
    card: { eyebrow: "Module 4 · Amphi 3 + TD3", summary: "Box model, flux, position, float, puis les gestionnaires modernes : Flexbox et Grid.", tags: ["box model", "flexbox", "grid"] },
  },
  {
    id: "bootstrap",
    title: "Bootstrap",
    h1: "Bootstrap",
    headTitle: "Bootstrap — R1.02",
    cls: "mod-5",
    eyebrow: "Module 5",
    nav: "modules",
    progress: "bootstrap",
    pagerLabel: "Modules",
    prev: { id: "mise-en-page", hint: "← Module précédent" },
    next: { id: "responsive", hint: "Module suivant →" },
    card: { eyebrow: "Module 5 · Amphi 3", summary: "Un framework CSS : containers, grille à 12 colonnes, breakpoints et composants.", tags: ["framework", "grille", "composants"] },
  },
  {
    id: "responsive",
    title: "Responsive",
    h1: "Responsive design",
    headTitle: "Responsive design — R1.02",
    cls: "mod-6",
    eyebrow: "Module 6",
    nav: "modules",
    progress: "responsive",
    pagerLabel: "Modules",
    prev: { id: "bootstrap", hint: "← Module précédent" },
    next: { id: "accessibilite", hint: "Module suivant →" },
    card: { eyebrow: "Module 6 · Amphi 4", summary: "Mobile-first, viewport, media queries et unités relatives.", tags: ["@media", "rem / em", "viewport"] },
  },
  {
    id: "accessibilite",
    title: "Accessibilité",
    h1: "Accessibilité numérique",
    headTitle: "Accessibilité numérique — R1.02",
    cls: "mod-7",
    eyebrow: "Module 7",
    nav: "modules",
    progress: "a11y",
    pagerLabel: "Modules",
    prev: { id: "responsive", hint: "← Module précédent" },
    next: { id: "seo", hint: "Module suivant →" },
    card: { eyebrow: "Module 7 · Amphi 4", summary: "Pourquoi et comment rendre un site utilisable par tous : loi, RGAA, contrastes, clavier, ARIA.", tags: ["RGAA", "contraste", "ARIA"] },
  },
  {
    id: "seo",
    title: "SEO",
    h1: "SEO : le référencement naturel",
    headTitle: "SEO : référencement naturel — R1.02",
    cls: "mod-8",
    eyebrow: "Module 8",
    nav: "modules",
    progress: "seo",
    pagerLabel: "Modules",
    prev: { id: "accessibilite", hint: "← Module précédent" },
    next: { id: "projet", hint: "Et maintenant →" },
    card: { eyebrow: "Module 8 · Amphi 4", summary: "Être trouvé par les moteurs de recherche : sémantique, balises meta, sitemap, robots.txt.", tags: ["meta", "sitemap", "PageSpeed"] },
  },
  {
    id: "exos-bonus",
    title: "Exercices bonus",
    h1: "Exercices bonus",
    headTitle: "Exercices bonus — R1.02",
    cls: "mod-bonus",
    eyebrow: "Entraînement",
    nav: "exos-bonus",
    progress: "bonus",
    pagerLabel: "Navigation",
    prev: { id: "index", hint: "← Retour" },
    next: { id: "projet", hint: "Suite →" },
    card: { eyebrow: "Entraînement", summary: "Formulaires, chemins, DevTools, Flexbox, Grid, Bootstrap, responsive : des exercices où tu cherches par toi-même.", tags: ["formulaire", "DevTools", "synthèse"] },
  },
  {
    id: "bonnes-pratiques",
    title: "Bonnes pratiques",
    h1: "Bonnes pratiques",
    headTitle: "Bonnes pratiques — R1.02",
    cls: "mod-bonus",
    eyebrow: "Transversal",
    nav: "bonnes-pratiques",
    pagerLabel: "Navigation",
    prev: { id: "td", hint: "← Précédent" },
    next: { id: "projet", hint: "Suite →" },
    card: { eyebrow: "Transversal", summary: "Fichiers, HTML, CSS, accessibilité, performance et outils : les habitudes à prendre pour un code propre et maintenable.", tags: ["code propre", "nommage", "performance"], note: "Fiche et quiz" },
  },
  {
    id: "projet",
    title: "Le projet",
    h1: "Le projet web",
    headTitle: "Projet web — consignes et checklist — R1.02",
    cls: "",
    eyebrow: "Projet",
    nav: "projet",
    pagerLabel: "Navigation",
    prev: { id: "td", hint: "← Précédent" },
    next: { id: "ressources", hint: "Suivant →" },
  },
  {
    id: "ressources",
    title: "Ressources",
    h1: "Ressources",
    headTitle: "Ressources, mémos et glossaire — R1.02",
    cls: "",
    eyebrow: "Boîte à outils",
    nav: "ressources",
    pagerLabel: "Navigation",
    prev: { id: "projet", hint: "← Précédent" },
    next: { id: "index", hint: "Retour →" },
  },
  {
    id: "td",
    title: "Les TD",
    h1: "Les TD pas à pas",
    headTitle: "Les TD pas à pas — R1.02",
    cls: "",
    eyebrow: "Travaux dirigés",
    nav: "td",
    pagerLabel: "Navigation",
    prev: { id: "index", hint: "← Retour" },
    next: { id: "projet", hint: "Suite →" },
  },
];

/** Menu principal : « Modules » ouvre la liste des 8 modules (le logo mène à l'accueil) */
export const nav = [
  { key: "modules", label: "Modules", href: "/#modules" },
  { key: "exos-bonus", label: "Exos bonus", href: "/pages/exos-bonus.html" },
  { key: "td", label: "TD", href: "/pages/td.html" },
  { key: "bonnes-pratiques", label: "Bonnes pratiques", href: "/pages/bonnes-pratiques.html" },
  { key: "projet", label: "Projet", href: "/pages/projet.html" },
  { key: "ressources", label: "Ressources", href: "/pages/ressources.html" },
];

/** Les 8 modules du cours, dans l'ordre, pour le menu déroulant (numéro = suffixe de mod-N) */
export const moduleLinks = pages
  .filter((p) => p.nav === "modules")
  .map((p) => ({ id: p.id, title: p.title, cls: p.cls, num: p.cls.replace("mod-", "") }));

export const urlOf = (id: string) => (id === "index" ? "/" : `/pages/${id}.html`);
export const pageById = (id: string) => {
  const p = pages.find((p) => p.id === id);
  if (!p) throw new Error(`Page inconnue : ${id}`);
  return p;
};

export const titleOf = (id: string) => (id === "index" ? "Accueil" : pageById(id).title);

/** Nombre d'exercices d'une page, compté dans sa source (alimente les pastilles de progression). */
const sources = import.meta.glob("/src/pages/pages/*.astro", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
export const exerciseCount = (id: string) =>
  (sources[`/src/pages/pages/${id}.astro`]?.match(/<Exercise[\s>]/g) ?? []).length;
