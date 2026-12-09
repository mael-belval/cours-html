// Contenu pédagogique transverse de chaque module : prérequis, objectifs mesurables, synthèse, références.
// Source unique : la page de module (Page.astro) et les fiches de révision l'affichent toutes les deux.
// Les textes peuvent contenir du HTML (<code>, <em>, liens).

export interface ModuleInfo {
  /** Modules ou notions à maîtriser avant de commencer */
  prereqs: string[];
  /** 3 à 5 compétences observables, formulées « Être capable de… » */
  objectives: string[];
  /** Notions essentielles à retenir */
  summary: string[];
  /** Références officielles : MDN et standards */
  refs: { label: string; href: string }[];
}

const MDN = "https://developer.mozilla.org/fr/docs/Web";
const LEARN = "https://developer.mozilla.org/fr/docs/Learn_web_development";

export const moduleInfo: Record<string, ModuleInfo> = {
  "internet-web": {
    prereqs: ["Aucun : ce module est le point de départ du parcours."],
    objectives: [
      "Être capable de distinguer Internet (le réseau) du Web (un service qui l'utilise) en citant au moins deux autres services d'Internet.",
      "Être capable de décrire le dialogue entre un navigateur et un serveur : requête, réponse, code d'état.",
      "Être capable de choisir entre <code>GET</code> et <code>POST</code> pour une action donnée.",
      "Être capable d'expliquer pourquoi une ressource peut être servie sans nouvelle requête (cache) et ce que signifie un code <code>304</code>.",
      "Être capable d'attribuer HTML, CSS, JavaScript, un langage serveur et un SGBD à leur rôle dans une application web."
    ],
    summary: [
      "<strong>Internet</strong> est le réseau mondial ; le <strong>Web</strong> est un service parmi d'autres (messagerie, transfert de fichiers…) qui l'utilise grâce au protocole <strong>HTTP</strong>.",
      "Un échange HTTP = une <strong>requête</strong> du client (méthode, URL, en-têtes) et une <strong>réponse</strong> du serveur (code d'état, en-têtes, corps).",
      "<code>GET</code> demande une ressource sans effet de bord et place les paramètres dans l'URL ; <code>POST</code> envoie des données dans le corps de la requête.",
      "Une page demande en général plusieurs ressources, mais le <strong>cache</strong> du navigateur évite certaines requêtes. Un <code>304 Not Modified</code> signifie « ta copie est encore valable ».",
      "HTML structure, CSS présente, JavaScript anime ; un langage serveur (PHP…) génère les pages ; <strong>SQL</strong> est un langage de requêtes que comprennent des SGBD comme MySQL ou PostgreSQL."
    ],
    refs: [
      { label: "MDN — Comment fonctionne le Web", href: `${LEARN}/Getting_started/Web_standards/How_the_Web_works` },
      { label: "MDN — Présentation de HTTP", href: `${MDN}/HTTP/Overview` },
      { label: "MDN — Les codes de réponse HTTP", href: `${MDN}/HTTP/Status` },
      { label: "MDN — Le cache HTTP", href: `${MDN}/HTTP/Caching` }
    ]
  },
  html: {
    prereqs: ["Module 1 : savoir ce qu'est une requête HTTP et une page web."],
    objectives: [
      "Être capable d'écrire le squelette valide d'une page (<code>doctype</code>, <code>html</code>, <code>head</code>, <code>body</code>) et d'y imbriquer correctement des balises.",
      "Être capable de choisir, pour un contenu donné, la balise dont le sens correspond (<code>strong</code> ou <code>b</code>, <code>section</code> ou <code>div</code>…).",
      "Être capable de dessiner l'arbre DOM d'un extrait de HTML en distinguant éléments, nœuds texte et commentaires.",
      "Être capable d'expliquer pourquoi le DOM affiché par le navigateur peut différer du code source.",
      "Être capable d'écrire un lien, une image et un tableau accessibles (<code>alt</code>, <code>caption</code>, <code>th</code>)."
    ],
    summary: [
      "Une page HTML est un <strong>texte</strong> ; le navigateur le lit et construit en mémoire le <strong>DOM</strong>, un arbre de nœuds (éléments, texte, commentaires).",
      "Le <strong>code source</strong> est ce que le serveur envoie ; le <strong>DOM</strong> est ce que le navigateur en fait (balises corrigées, contenu modifié par JavaScript).",
      "Choisir la balise selon le <strong>sens</strong> : <code>strong</code> (importance), <code>em</code> (emphase), <code>b</code> et <code>i</code> (mise en forme à valeur particulière, sans importance ajoutée).",
      "Un seul <code>h1</code> par page est une <strong>recommandation</strong> de structuration, pas une obligation du standard.",
      "Les images portent un <code>alt</code>, les tableaux un <code>caption</code> et des <code>th</code> ; les chemins relatifs se calculent depuis le fichier courant."
    ],
    refs: [
      { label: "MDN — Les bases de HTML", href: `${MDN}/HTML` },
      { label: "MDN — Référence des éléments HTML", href: `${MDN}/HTML/Element` },
      { label: "MDN — Introduction au DOM", href: `${MDN}/API/Document_Object_Model/Introduction` },
      { label: "Standard HTML (WHATWG)", href: "https://html.spec.whatwg.org/multipage/" }
    ]
  },
  formulaires: {
    prereqs: ["Module 2 : maîtriser les balises de base, les attributs et l'imbrication.", "Notion de requête HTTP (module 1) pour comprendre <code>GET</code> et <code>POST</code>."],
    objectives: [
      "Être capable de construire un formulaire dont chaque champ possède un <code>label</code> associé.",
      "Être capable de choisir le <code>type</code> de champ adapté à une donnée (e-mail, nombre, date, choix unique, choix multiple).",
      "Être capable de prédire l'URL ou le corps de la requête envoyée selon <code>method</code>, <code>action</code> et les attributs <code>name</code>.",
      "Être capable de poser les contraintes de validation native adaptées (<code>required</code>, <code>min</code>, <code>pattern</code>…).",
      "Être capable d'expliquer pourquoi la validation côté client ne suffit pas, et la différence entre validation syntaxique et validation métier."
    ],
    summary: [
      "<code>&lt;form&gt;</code> regroupe des champs ; <code>action</code> donne l'URL cible, <code>method</code> la méthode (<code>get</code> par défaut).",
      "Seuls les champs ayant un attribut <strong><code>name</code></strong> sont envoyés, sous la forme <code>name=value</code>.",
      "<code>&lt;label for&gt;</code> ou un label englobant relie le texte au champ : zone cliquable plus grande et champ annoncé par les lecteurs d'écran. Le <code>placeholder</code> ne remplace pas le label.",
      "<code>fieldset</code> + <code>legend</code> regroupent des champs liés (boutons radio, cases à cocher).",
      "La validation native (<code>required</code>, <code>type</code>, <code>min</code>, <code>max</code>, <code>pattern</code>…) aide l'utilisateur mais <strong>ne remplace pas</strong> la validation côté serveur, qui reste indispensable (forme des données, puis règles métier)."
    ],
    refs: [
      { label: "MDN — Guide des formulaires web", href: `${LEARN}/Extensions/Forms` },
      { label: "MDN — L'élément input", href: `${MDN}/HTML/Element/input` },
      { label: "MDN — Validation des données côté client", href: `${LEARN}/Extensions/Forms/Form_validation` },
      { label: "Standard HTML — Forms (WHATWG)", href: "https://html.spec.whatwg.org/multipage/forms.html" }
    ]
  },
  "css-bases": {
    prereqs: ["Module 2 : connaître les balises, les attributs <code>class</code> et <code>id</code> et l'arbre DOM."],
    objectives: [
      "Être capable de relier une feuille de styles externe à une page et d'y écrire une règle correcte.",
      "Être capable de déterminer quelle déclaration CSS sera appliquée quand plusieurs sélecteurs visent le même élément.",
      "Être capable de distinguer, sur trois exemples, ce qui relève de la cascade, de la spécificité ou de l'héritage.",
      "Être capable d'écrire le sélecteur qui désigne un ensemble précis d'éléments (descendants, enfants, attributs, pseudo-classes).",
      "Être capable de choisir une unité et un format de couleur adaptés à un besoin."
    ],
    summary: [
      "Une règle CSS = <strong>sélecteur</strong> + <strong>déclarations</strong> (<code>propriété: valeur;</code>).",
      "Quand plusieurs règles visent un élément, la <strong>cascade</strong> tranche : importance, puis <strong>spécificité</strong>, puis ordre d'écriture.",
      "L'<strong>héritage</strong> transmet certaines propriétés (couleur, police) aux descendants ; un style posé directement sur l'élément l'emporte sur l'héritage.",
      "<code>!important</code> complexifie la cascade et rend le débogage plus difficile : à éviter, mais les conflits restent résolubles.",
      "Utiliser les identifiants dans les sélecteurs est valide, mais les classes sont préférées par convention (réutilisables, spécificité plus faible)."
    ],
    refs: [
      { label: "MDN — Les bases de CSS", href: `${MDN}/CSS` },
      { label: "MDN — Cascade, spécificité et héritage", href: `${MDN}/CSS/Guides/Cascade` },
      { label: "MDN — Les sélecteurs CSS", href: `${MDN}/CSS/Guides/Selectors` },
      { label: "Spécification CSS Cascade (W3C)", href: "https://www.w3.org/TR/css-cascade-4/" }
    ]
  },
  "mise-en-page": {
    prereqs: ["Module 4 : écrire des règles CSS et utiliser des sélecteurs de classe."],
    objectives: [
      "Être capable de calculer la largeur réelle d'un élément à partir de son contenu, de son padding, de sa bordure et de <code>box-sizing</code>.",
      "Être capable de choisir entre flux normal, <code>position</code>, Flexbox et Grid pour une mise en page donnée.",
      "Être capable d'aligner et de répartir des éléments avec Flexbox sur l'axe principal et l'axe secondaire.",
      "Être capable de construire une grille de colonnes avec CSS Grid.",
      "Être capable de repérer les limites d'une mise en page à dimensions fixes."
    ],
    summary: [
      "Chaque élément est une <strong>boîte</strong> : contenu, <code>padding</code>, <code>border</code>, <code>margin</code>. Avec <code>box-sizing: border-box</code>, la largeur inclut le padding et la bordure.",
      "Le <strong>flux normal</strong> empile les éléments de bloc et aligne les éléments en ligne ; <code>position</code> et <code>float</code> en sortent (usages ciblés).",
      "<strong>Flexbox</strong> organise sur <em>un</em> axe (<code>justify-content</code> sur l'axe principal, <code>align-items</code> sur l'axe secondaire).",
      "<strong>Grid</strong> organise sur <em>deux</em> axes (lignes et colonnes).",
      "Des dimensions fixes en pixels cassent sur les écrans plus petits : préférer des mises en page <strong>flexibles</strong>."
    ],
    refs: [
      { label: "MDN — Le modèle de boîte", href: `${MDN}/CSS/Guides/Box_model/Introduction` },
      { label: "MDN — Flexbox", href: `${MDN}/CSS/Guides/Flexible_box_layout` },
      { label: "MDN — CSS Grid", href: `${MDN}/CSS/Guides/Grid_layout` },
      { label: "Spécification Flexbox (W3C)", href: "https://www.w3.org/TR/css-flexbox-1/" }
    ]
  },
  responsive: {
    prereqs: ["Module 5 : maîtriser le box model et Flexbox.", "Module 4 : écrire des règles CSS."],
    objectives: [
      "Être capable de réécrire une page à dimensions fixes pour qu'elle s'adapte à toutes les largeurs.",
      "Être capable d'écrire une media query <code>min-width</code> dans une approche mobile-first.",
      "Être capable de justifier le choix d'un breakpoint par le contenu plutôt que par un modèle d'appareil.",
      "Être capable de choisir entre <code>px</code>, <code>rem</code>, <code>em</code>, <code>%</code> et <code>vw</code> pour un besoin donné.",
      "Être capable de transformer la disposition d'un menu sur mobile sans le rendre inaccessible."
    ],
    summary: [
      "Sans <code>&lt;meta name=\"viewport\"&gt;</code>, un mobile affiche la page comme sur un grand écran, réduite.",
      "<strong>Mobile-first</strong> : le CSS de base vise le petit écran ; les media queries <code>min-width</code> ajoutent les règles des grands écrans.",
      "Un <strong>breakpoint</strong> se place là où <em>le contenu</em> se dégrade (ligne trop longue, colonnes trop étroites), pas à la largeur d'un appareil précis.",
      "<code>rem</code> suit la taille de police racine. <code>em</code> est relatif à la taille de police du <em>parent</em> quand on l'emploie pour <code>font-size</code>, et à celle de l'<em>élément lui-même</em> pour les autres propriétés. <code>%</code> dépend de la propriété et du contexte.",
      "Une mise en page à dimensions fixes provoque défilement horizontal et zones illisibles sur petit écran."
    ],
    refs: [
      { label: "MDN — Le responsive design", href: `${MDN}/CSS/Guides/Media_queries/Using` },
      { label: "MDN — Les unités CSS", href: `${MDN}/CSS/Guides/Values_and_units` },
      { label: "MDN — La balise meta viewport", href: `${MDN}/HTML/Reference/Elements/meta/name/viewport` },
      { label: "Media Queries Level 4 (W3C)", href: "https://www.w3.org/TR/mediaqueries-4/" }
    ]
  },
  bootstrap: {
    prereqs: ["Module 5 : Flexbox et box model.", "Module 6 : media queries, breakpoints, mobile-first."],
    objectives: [
      "Être capable d'expliquer le rôle d'un framework CSS et d'en citer un avantage et une limite.",
      "Être capable de traduire plusieurs classes Bootstrap en propriétés CSS équivalentes.",
      "Être capable de construire une page responsive avec <code>container</code>, <code>row</code> et <code>col-*</code>.",
      "Être capable de reproduire une même interface en CSS natif puis avec Bootstrap, et de comparer les deux.",
      "Être capable de retrouver dans la documentation officielle de la version utilisée la classe qui répond à un besoin."
    ],
    summary: [
      "Un <strong>framework CSS</strong> fournit des classes prêtes à l'emploi pour gagner du temps et uniformiser le rendu.",
      "Le site utilise <strong>Bootstrap 5.3</strong> : la documentation à consulter est celle de cette version.",
      "La grille Bootstrap repose sur <strong>Flexbox</strong> : 12 colonnes, les préfixes <code>col-sm-</code>, <code>col-md-</code>… sont des breakpoints <code>min-width</code>.",
      "Les classes utilitaires (<code>d-flex</code>, <code>p-3</code>, <code>text-center</code>) sont des raccourcis vers des déclarations CSS précises.",
      "Limites : poids, rendu reconnaissable, dépendance aux conventions du framework, nécessité de comprendre le CSS pour le personnaliser."
    ],
    refs: [
      { label: "Bootstrap 5.3 — Documentation", href: "https://getbootstrap.com/docs/5.3/getting-started/introduction/" },
      { label: "Bootstrap 5.3 — Système de grille", href: "https://getbootstrap.com/docs/5.3/layout/grid/" },
      { label: "Bootstrap 5.3 — Utilitaires", href: "https://getbootstrap.com/docs/5.3/utilities/api/" },
      { label: "Bootstrap 5.3 — Breakpoints", href: "https://getbootstrap.com/docs/5.3/layout/breakpoints/" }
    ]
  },
  accessibilite: {
    prereqs: ["Module 2 : structure sémantique HTML.", "Module 3 : labels de formulaire.", "Module 4 : couleurs et contrastes en CSS."],
    objectives: [
      "Être capable de nommer les quatre principes des WCAG et de les illustrer par un exemple.",
      "Être capable de mesurer un contraste texte/fond et de dire s'il respecte le niveau AA.",
      "Être capable de parcourir une page uniquement au clavier et d'identifier ce qui bloque.",
      "Être capable de fournir une alternative textuelle adaptée à une image (informative ou décorative).",
      "Être capable de repérer un usage de la couleur seule pour transmettre une information."
    ],
    summary: [
      "Les <strong>WCAG</strong> reposent sur quatre principes : perceptible, utilisable, compréhensible, robuste. Le <strong>RGAA</strong> est le référentiel français.",
      "Niveau <strong>AA</strong> : contraste d'au moins 4,5:1 pour le texte courant, 3:1 pour le grand texte et les composants d'interface.",
      "Tout doit être utilisable <strong>au clavier</strong>, avec un indicateur de focus visible.",
      "Une image informative a un <code>alt</code> descriptif ; une image décorative a un <code>alt=\"\"</code>.",
      "La couleur ne doit jamais être le <strong>seul</strong> moyen de transmettre une information."
    ],
    refs: [
      { label: "MDN — Accessibilité", href: `${MDN}/Accessibility` },
      { label: "WCAG 2.2 (W3C)", href: "https://www.w3.org/TR/WCAG22/" },
      { label: "RGAA (référentiel officiel)", href: "https://accessibilite.numerique.gouv.fr/" },
      { label: "WAI-ARIA Authoring Practices", href: "https://www.w3.org/WAI/ARIA/apg/" }
    ]
  },
  seo: {
    prereqs: ["Module 2 : structure sémantique HTML.", "Module 1 : notion de requête et de serveur."],
    objectives: [
      "Être capable de distinguer exploration, indexation et positionnement, et de citer un levier pour chacun.",
      "Être capable de rédiger un <code>title</code> et une <code>meta description</code> adaptés à une page.",
      "Être capable d'écrire un <code>robots.txt</code> et un <code>sitemap.xml</code> simples.",
      "Être capable de dire ce que l'optimisation technique garantit (être exploré, compris) et ce qu'elle ne garantit pas (une position).",
      "Être capable d'auditer une page avec Lighthouse et d'en tirer des corrections."
    ],
    summary: [
      "<strong>Exploration</strong> : un robot découvre et télécharge les pages. <strong>Indexation</strong> : le moteur les analyse et les stocke. <strong>Positionnement</strong> : il les classe pour une requête.",
      "Un <code>sitemap.xml</code> recense principalement les <strong>URL</strong> d'un site et quelques métadonnées (date de modification…) ; il aide à la découverte mais ne garantit rien.",
      "<code>robots.txt</code> indique ce que les robots peuvent explorer ; il ne protège pas une page et n'empêche pas à lui seul l'indexation d'une URL.",
      "Une bonne optimisation technique rend un site <em>exploitable</em> par les moteurs ; elle <strong>ne garantit pas</strong> un bon positionnement.",
      "<code>title</code>, <code>meta description</code>, titres hiérarchisés et contenus de qualité restent les bases."
    ],
    refs: [
      { label: "MDN — Le SEO", href: "https://developer.mozilla.org/fr/docs/Glossary/SEO" },
      { label: "Google — Bases du référencement", href: "https://developers.google.com/search/docs/fundamentals/seo-starter-guide?hl=fr" },
      { label: "Protocole Sitemaps", href: "https://www.sitemaps.org/fr/protocol.html" },
      { label: "RFC 9309 — Robots Exclusion Protocol", href: "https://www.rfc-editor.org/rfc/rfc9309" }
    ]
  }
};

/** Compétences de la grille d'auto-évaluation : chaque ligne renvoie aux modules et exercices qui la travaillent. */
export interface Competence {
  label: string;
  /** Liens « module#ancre » : [page, ancre, libellé] */
  links: [string, string, string][];
}

export const competences: Competence[] = [
  { label: "Expliquer le dialogue client-serveur (requête, réponse, cache)", links: [["internet-web", "http", "Module 1"], ["exos-bonus", "lire-requete", "Exercice : lire une requête"]] },
  { label: "Structurer une page avec un HTML valide et sémantique", links: [["html", "", "Module 2"], ["html", "exo-imbrication", "Exercices HTML"]] },
  { label: "Expliquer la différence entre code source et DOM", links: [["html", "dom", "Module 2 : DOM"], ["debogage", "source-dom", "Débogage : source ou DOM"]] },
  { label: "Construire un formulaire accessible et validé nativement", links: [["formulaires", "", "Module 3"], ["formulaires", "exo-inscription", "Exercice : formulaire accessible"]] },
  { label: "Déterminer quelle déclaration CSS s'applique", links: [["css-bases", "conflits", "Module 4 : conflits"], ["debogage", "exo-specificite", "Débogage : conflit de spécificité"]] },
  { label: "Écrire des sélecteurs précis et lier une feuille de styles", links: [["css-bases", "", "Module 4"], ["css-bases", "exo-selecteurs", "Exercices CSS"]] },
  { label: "Mettre en page avec le box model, Flexbox et Grid", links: [["mise-en-page", "", "Module 5"], ["exos-bonus", "mise-en-page", "Exercices bonus : mise en page"]] },
  { label: "Adapter une page à toutes les largeurs", links: [["responsive", "", "Module 6"], ["debogage", "exo-debordement", "Débogage : débordement mobile"]] },
  { label: "Utiliser un framework CSS en comprenant ce qu'il génère", links: [["bootstrap", "", "Module 7"], ["bootstrap", "exo-comparaison-natif", "Exercice : CSS natif et Bootstrap"]] },
  { label: "Auditer l'accessibilité d'une interface", links: [["accessibilite", "", "Module 8"], ["conception", "exo-conformite", "Conception : conformité"]] },
  { label: "Optimiser la découvrabilité d'un site (SEO)", links: [["seo", "", "Module 9"]] },
  { label: "Diagnostiquer une erreur avec les DevTools et les validateurs", links: [["debogage", "", "Débogage et DevTools"], ["debogage", "exo-404", "Exercice : erreur 404"]] },
  { label: "Passer d'un besoin utilisateur à une maquette", links: [["conception", "", "Conception d'interfaces"], ["conception", "exo-besoin", "Exercice : du besoin à la maquette"]] },
  { label: "Travailler en autonomie dans un environnement local", links: [["atelier-local", "", "Atelier en local"], ["projet", "", "Projet"]] }
];
