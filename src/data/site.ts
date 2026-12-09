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
  /** Numéro du module (1 à 9), affiché à côté du titre et dans le sommaire */
  module?: number;
  /** Page de complément : rangée sous « En complément » sur l'accueil */
  complement?: boolean;
  /** Page de révision : rangée sous « Réviser » sur l'accueil */
  revision?: boolean;
  /** Entrée du menu mise en évidence sur cette page */
  nav: string;
  /** Clé de progression (data-module-progress) */
  progress?: string;
  pagerLabel: string;
  prev: PageLink;
  next: PageLink;
  /** Ligne du sommaire de l'accueil (absente = page hors sommaire) */
  card?: { summary: string; /** Mention affichée quand la page n'a pas d'exercices suivis */ note?: string };
}

const modulePager = { pagerLabel: "Modules", nav: "modules" } as const;

export const pages: PageInfo[] = [
  {
    id: "internet-web",
    title: "Internet & Web",
    h1: "Internet & Web",
    headTitle: "Internet & Web — R1.02",
    module: 1,
    ...modulePager,
    prev: { id: "index", hint: "← Retour" },
    next: { id: "html", hint: "Module suivant →" },
    card: { summary: "Histoire, Internet ≠ Web, protocoles, le dialogue HTTP entre client et serveur, le cache, les métiers du web.", note: "Cours et quiz" },
  },
  {
    id: "html",
    title: "HTML & DOM",
    h1: "HTML & DOM",
    headTitle: "HTML & DOM — R1.02",
    module: 2,
    ...modulePager,
    progress: "html",
    prev: { id: "internet-web", hint: "← Module précédent" },
    next: { id: "formulaires", hint: "Module suivant →" },
    card: { summary: "Balises, structure d'une page, sémantique, arbre DOM, différence entre source et DOM." },
  },
  {
    id: "formulaires",
    title: "Formulaires HTML",
    h1: "Formulaires HTML",
    headTitle: "Formulaires HTML — R1.02",
    module: 3,
    ...modulePager,
    progress: "forms",
    prev: { id: "html", hint: "← Module précédent" },
    next: { id: "css-bases", hint: "Module suivant →" },
    card: { summary: "Champs, labels, GET et POST, validation native : recueillir des données de façon accessible." },
  },
  {
    id: "css-bases",
    title: "CSS : sélecteurs & apparence",
    h1: "CSS : sélecteurs & apparence",
    headTitle: "CSS : sélecteurs & apparence — R1.02",
    module: 4,
    ...modulePager,
    progress: "css",
    prev: { id: "formulaires", hint: "← Module précédent" },
    next: { id: "mise-en-page", hint: "Module suivant →" },
    card: { summary: "Lier une feuille de styles, sélecteurs, cascade, spécificité, héritage, couleurs, texte, fonds, ombres." },
  },
  {
    id: "mise-en-page",
    title: "Mise en page",
    h1: "Mise en page",
    headTitle: "Mise en page : box model, Flexbox, Grid — R1.02",
    module: 5,
    ...modulePager,
    progress: "layout",
    prev: { id: "css-bases", hint: "← Module précédent" },
    next: { id: "responsive", hint: "Module suivant →" },
    card: { summary: "Box model, flux, position, float, puis les gestionnaires modernes : Flexbox et Grid." },
  },
  {
    id: "responsive",
    title: "Responsive",
    h1: "Responsive design",
    headTitle: "Responsive design — R1.02",
    module: 6,
    ...modulePager,
    progress: "responsive",
    prev: { id: "mise-en-page", hint: "← Module précédent" },
    next: { id: "bootstrap", hint: "Module suivant →" },
    card: { summary: "Mobile-first, viewport, media queries, breakpoints guidés par le contenu et unités relatives." },
  },
  {
    id: "bootstrap",
    title: "Bootstrap",
    h1: "Bootstrap",
    headTitle: "Bootstrap — R1.02",
    module: 7,
    ...modulePager,
    progress: "bootstrap",
    prev: { id: "responsive", hint: "← Module précédent" },
    next: { id: "accessibilite", hint: "Module suivant →" },
    card: { summary: "Un framework CSS : rôle, containers, grille à 12 colonnes, breakpoints, composants, limites." },
  },
  {
    id: "accessibilite",
    title: "Accessibilité",
    h1: "Accessibilité numérique",
    headTitle: "Accessibilité numérique — R1.02",
    module: 8,
    ...modulePager,
    progress: "a11y",
    prev: { id: "bootstrap", hint: "← Module précédent" },
    next: { id: "seo", hint: "Module suivant →" },
    card: { summary: "Pourquoi et comment rendre un site utilisable par tous : loi, RGAA, contrastes, clavier, ARIA." },
  },
  {
    id: "seo",
    title: "SEO",
    h1: "SEO : le référencement naturel",
    headTitle: "SEO : référencement naturel — R1.02",
    module: 9,
    ...modulePager,
    progress: "seo",
    prev: { id: "accessibilite", hint: "← Module précédent" },
    next: { id: "td", hint: "Et maintenant →" },
    card: { summary: "Être trouvé par les moteurs de recherche : exploration, indexation, positionnement, balises meta, sitemap, robots.txt." },
  },
  {
    id: "exos-bonus",
    title: "Exercices bonus",
    h1: "Exercices bonus",
    headTitle: "Exercices bonus — R1.02",
    complement: true,
    nav: "complements",
    progress: "bonus",
    pagerLabel: "Navigation",
    prev: { id: "index", hint: "← Retour" },
    next: { id: "debogage", hint: "Suite →" },
    card: { summary: "Chemins, DevTools, Flexbox, Grid, Bootstrap, responsive : des exercices autonomes où tu cherches par toi-même." },
  },
  {
    id: "debogage",
    title: "Débogage et DevTools",
    h1: "Débogage et outils de développement",
    headTitle: "Débogage et DevTools — R1.02",
    complement: true,
    nav: "complements",
    progress: "debug",
    pagerLabel: "Navigation",
    prev: { id: "exos-bonus", hint: "← Précédent" },
    next: { id: "conception", hint: "Suite →" },
    card: { summary: "Source ou DOM, onglets Elements et Network, simulation mobile, validateurs W3C : trouver et corriger une erreur." },
  },
  {
    id: "conception",
    title: "Concevoir une interface",
    h1: "Concevoir une interface centrée utilisateur",
    headTitle: "Conception d'interfaces — R1.02",
    complement: true,
    nav: "complements",
    progress: "ux",
    pagerLabel: "Navigation",
    prev: { id: "debogage", hint: "← Précédent" },
    next: { id: "atelier-local", hint: "Suite →" },
    card: { summary: "Besoins, personas, parcours, wireframe, maquette, prototype, hiérarchie visuelle et test utilisateur." },
  },
  {
    id: "atelier-local",
    title: "Atelier en local",
    h1: "Atelier : un site dans un éditeur local",
    headTitle: "Atelier en local — R1.02",
    complement: true,
    nav: "complements",
    pagerLabel: "Navigation",
    prev: { id: "conception", hint: "← Précédent" },
    next: { id: "bonnes-pratiques", hint: "Suite →" },
    card: { summary: "Un exercice transversal à réaliser dans VS Code, sans éditeur intégré ni correction automatique.", note: "Sans correction automatique" },
  },
  {
    id: "bonnes-pratiques",
    title: "Bonnes pratiques",
    h1: "Bonnes pratiques",
    headTitle: "Bonnes pratiques — R1.02",
    complement: true,
    nav: "complements",
    pagerLabel: "Navigation",
    prev: { id: "atelier-local", hint: "← Précédent" },
    next: { id: "td", hint: "Suite →" },
    card: { summary: "Fichiers, HTML, CSS, accessibilité, performance et outils : les habitudes à prendre pour un code propre et maintenable.", note: "Fiche et quiz" },
  },
  {
    id: "td",
    title: "Les TD",
    h1: "Les TD pas à pas",
    headTitle: "Les TD pas à pas — R1.02",
    nav: "td",
    pagerLabel: "Navigation",
    prev: { id: "index", hint: "← Retour" },
    next: { id: "projet", hint: "Suite →" },
  },
  {
    id: "projet",
    title: "Le projet",
    h1: "Le projet web",
    headTitle: "Projet web — consignes et checklist — R1.02",
    nav: "projet",
    pagerLabel: "Navigation",
    prev: { id: "td", hint: "← Précédent" },
    next: { id: "fiches", hint: "Suivant →" },
  },
  {
    id: "fiches",
    title: "Fiches de révision",
    h1: "Fiches de révision",
    headTitle: "Fiches de révision — R1.02",
    revision: true,
    nav: "reviser",
    pagerLabel: "Réviser",
    prev: { id: "projet", hint: "← Précédent" },
    next: { id: "glossaire", hint: "Suivant →" },
    card: { summary: "Une fiche par module : objectifs, notions essentielles, références. Imprimable.", note: "Imprimable" },
  },
  {
    id: "glossaire",
    title: "Glossaire",
    h1: "Glossaire",
    headTitle: "Glossaire — R1.02",
    revision: true,
    nav: "reviser",
    pagerLabel: "Réviser",
    prev: { id: "fiches", hint: "← Précédent" },
    next: { id: "competences", hint: "Suivant →" },
    card: { summary: "Les termes techniques du cours, définis une fois pour toutes, avec le module qui les enseigne.", note: "Référence" },
  },
  {
    id: "competences",
    title: "Auto-évaluation",
    h1: "Grille d'auto-évaluation",
    headTitle: "Auto-évaluation des compétences — R1.02",
    revision: true,
    nav: "reviser",
    pagerLabel: "Réviser",
    prev: { id: "glossaire", hint: "← Précédent" },
    next: { id: "ressources", hint: "Suivant →" },
    card: { summary: "Évalue chaque compétence du parcours et retrouve les modules et exercices pour la travailler.", note: "Grille personnelle" },
  },
  {
    id: "ressources",
    title: "Ressources",
    h1: "Ressources",
    headTitle: "Ressources et mémos — R1.02",
    nav: "ressources",
    pagerLabel: "Navigation",
    prev: { id: "competences", hint: "← Précédent" },
    next: { id: "index", hint: "Retour →" },
  },
];

/** Menu principal : « Modules » ouvre la liste des 9 modules (le logo mène à l'accueil) */
export const nav = [
  { key: "modules", label: "Modules", href: "/#modules" },
  { key: "complements", label: "Compléments", href: "/#complements" },
  { key: "td", label: "TD", href: "/pages/td.html" },
  { key: "projet", label: "Projet", href: "/pages/projet.html" },
  { key: "reviser", label: "Réviser", href: "/pages/fiches.html" },
  { key: "ressources", label: "Ressources", href: "/pages/ressources.html" },
];

/** Les 9 modules du cours, dans l'ordre, pour le menu déroulant */
export const moduleLinks = pages
  .filter((p) => p.nav === "modules")
  .map((p) => ({ id: p.id, title: p.title, num: p.module }));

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
