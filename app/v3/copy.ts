import type { Language } from "../content";

/** Months since January 2025: the experience seismograph's time scale. */
export const month = (year: number, m: number) => (year - 2025) * 12 + m - 1;
/** The right edge of the seismograph: early December 2026. */
export const TIMELINE_END = month(2026, 12) + 0.25;

export type PlateId = "manar" | "migration" | "badges" | "portal";

/** A proof point or tool chip. Its key names the part of the plate it points at (see sketches.ts). */
export interface Tag {
  label: string;
  key?: string;
}

export interface Plate {
  id: PlateId;
  /** Case study slug, when the project has one. */
  slug?: string;
  name: string;
  org: string;
  description: string;
  proof: Tag[];
  tools: Tag[];
  caption: string;
}

/** The p5 sketch that prints each plate (see sketches.ts). */
export const plateSketch = { manar: "orderBook", migration: "migration", badges: "access", portal: "lifecycle" } as const;

/** The anchor of a plate on the homepage (case studies link back to it). */
export const plateAnchor = (plate: Pick<Plate, "id" | "slug">) => `project-${plate.slug ?? plate.id}`;

export interface Role {
  role: string;
  org: string;
  dates: string;
  text: string;
  /** Company name printed above its part of the seismograph. */
  short: string;
  start: number;
  end: number;
  current?: boolean;
  /** The plate that shows this role's work. */
  plate: PlateId;
}

export type SectionId = "projects" | "experience" | "stack" | "about" | "writing" | "contact";
/** Homepage sections in page order; the header links to each and marks the one in view. */
export const sectionIds: SectionId[] = ["projects", "experience", "stack", "about", "writing", "contact"];

export interface V3Copy {
  header: {
    skip: string;
    home: string;
    sections: Record<SectionId, string>;
    menu: string;
    close: string;
    langShort: string;
    langLabel: string;
    cv: string;
    cvLabel: string;
  };
  hero: { line: string; now: string; viewWork: string; contact: string };
  work: { title: string; lead: string; caseStudy: string };
  plates: Plate[];
  experience: { title: string; lead: string; months: string[]; toPlate: string };
  roles: Role[];
  stack: { title: string; lead: string; tool: string; usedIn: string; also: string };
  about: { title: string; text: string; facts: [string, string][] };
  writing: { title: string; meta: string; read: string };
  contact: { title: string; lead: string; copy: string; copied: string; cvJava: string; cvConsulting: string; cvFormat: string };
  study: { back: string; facts: string; screens: string; note: string; next: string; more: string; source: string };
}

const tag = (label: string, key?: string): Tag => ({ label, key });
const tools = {
  manar: [tag("Oracle", "book"), tag("PL/SQL", "sql"), tag("SQL", "sql")],
  migration: [tag("Spring Boot", "api"), tag("React", "ui"), tag("TypeScript", "ui"), tag("Oracle", "oracle"), tag("Keycloak", "auth"), tag("JUnit 5", "tests")],
  badges: [tag("Spring Boot", "api"), tag("React", "ui"), tag("TypeScript", "ui"), tag("Keycloak", "roles"), tag("PostgreSQL", "data")],
  portal: [tag("Spring Boot", "api"), tag("React", "ui"), tag("TypeScript", "ui"), tag("JWT", "jwt"), tag("PostgreSQL", "data")],
};

/** Stack table: rows of tools, a 1 where the project in that column used it (Manar, Maaloumati, Badges, Portal). */
export const ledger: [string, number[]][] = [
  ["Java · Spring Boot", [0, 1, 1, 1]],
  ["React · TypeScript", [0, 1, 1, 1]],
  ["Oracle SQL · PL/SQL", [1, 1, 0, 0]],
  ["PostgreSQL", [0, 0, 1, 1]],
  ["Keycloak", [0, 1, 1, 0]],
  ["JWT", [0, 0, 0, 1]],
  ["JUnit 5 · Mockito", [0, 1, 1, 0]],
  ["Prometheus · Grafana", [0, 1, 0, 0]],
];
export const ledgerColumns = ["Manar", "Maaloumati", "Badges", "Portal"];

const en: V3Copy = {
  header: {
    skip: "Skip to content",
    home: "Hamza Lazaar, home",
    sections: { projects: "Work", experience: "Experience", stack: "Stack", about: "About", writing: "Writing", contact: "Contact" },
    menu: "Menu",
    close: "Close",
    langShort: "FR",
    langLabel: "Lire en français",
    cv: "CV",
    cvLabel: "Download my resume (PDF)",
  },
  hero: {
    line: "Software engineer and techno-functional consultant in Casablanca. Java, Oracle SQL and capital markets software.",
    now: "Now: integrating Manar at Perenity Software",
    viewWork: "View work",
    contact: "Get in touch",
  },
  work: {
    title: "Selected work.",
    lead: "Each plate is generated from the work it describes, printed in two inks: grey for the context, red for my part. Point at a line or a tool to find it in the plate.",
    caseStudy: "Read case study",
  },
  plates: [
    {
      id: "manar",
      name: "Manar integration",
      org: "Perenity Software · current role",
      description: "Integrating Manar, a capital markets software suite, for each client’s needs: gathering requirements, then settings, reports and SQL and PL/SQL on Oracle.",
      proof: [tag("Oracle SQL and PL/SQL every day", "sql"), tag("Capital markets clients", "report")],
      tools: tools.manar,
      caption: "The market in grey: an order book, asks above and bids below. My part in red: a PL/SQL pass reads the book row by row and prints a report, torn off when the page is full.",
    },
    {
      id: "migration",
      slug: "hr-migration",
      name: "Maaloumati employee portal",
      org: "VOID Agency · for Barid Al-Maghrib · 2026",
      description: "Maaloumati is Barid Al-Maghrib’s portal for managing its employees, a large Java EE application. I rebuilt two of its workflows end to end, overtime and travel allowances: from the business rules buried in the old code to Spring Boot services and React screens, on the same Oracle database.",
      proof: [tag("2 workflows rebuilt end to end", "workflows"), tag(">80% backend test coverage", "tests")],
      tools: tools.migration,
      caption: "The portal’s Java EE code tangles on the left, its other modules in grey. My two workflows, in red, leave it with their recovered rules and run end to end through Spring Boot and React, down to the Oracle database the whole portal shares.",
    },
    {
      id: "badges",
      slug: "airport-badges",
      name: "Airport badges & access",
      org: "Royal Air Maroc · 2025",
      description: "One portal for badge requests across RAM and its subsidiaries, with Keycloak roles and time-limited airport access.",
      proof: [tag("Role-based access with Keycloak", "roles"), tag("Live demo available")],
      tools: tools.badges,
      caption: "Badge holders orbit their access zones; approved requests move inward, and red temporary passes fade out when their time runs out.",
    },
    {
      id: "portal",
      slug: "ralydev",
      name: "Client portal & back office",
      org: "Ralydev Technology · 2025",
      description: "Clients sign in with JWT, submit requests and follow their status, while administrators process them and manage the site’s content.",
      proof: [tag("Client and admin spaces", "spaces"), tag("JWT-secured accounts", "jwt")],
      tools: tools.portal,
      caption: "Each request passes the red token check, then moves from submitted to in review to done.",
    },
  ],
  experience: {
    title: "Experience.",
    lead: "A seismograph of my work to date, at true time scale. Point at a stretch to find its role, and click it to open its plate.",
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    toPlate: "See the plate",
  },
  roles: [
    { role: "Techno-functional consultant", org: "Perenity Software · Casablanca", dates: "Oct 2026 – present", text: "Integrating Manar, a capital markets software suite, for clients.", short: "Perenity", start: month(2026, 10), end: TIMELINE_END, current: true, plate: "manar" },
    { role: "Full-stack developer, final-year internship", org: "VOID Agency · Casablanca", dates: "Feb – Jul 2026", text: "Rebuilt two workflows of Barid Al-Maghrib’s employee portal end to end: overtime and travel allowances.", short: "VOID", start: month(2026, 2), end: month(2026, 8), plate: "migration" },
    { role: "Full-stack developer intern", org: "Royal Air Maroc · Casablanca", dates: "Jul – Aug 2025", text: "Airport badge and access portal for RAM and its subsidiaries.", short: "RAM", start: month(2025, 7), end: month(2025, 9), plate: "badges" },
    { role: "Full-stack developer, academic project", org: "Ralydev Technology · Agadir", dates: "Feb – May 2025", text: "JWT-secured client requests and status tracking, with an admin back office.", short: "Ralydev", start: month(2025, 2), end: month(2025, 6), plate: "portal" },
  ],
  stack: {
    title: "Stack.",
    lead: "Projects and tools as a live schema. Point at a project to light its tools here and in the table, and click it to open its plate.",
    tool: "Tool",
    usedIn: "used in",
    also: "Also: Git, Docker, Linux, Next.js, p5.js.",
  },
  about: {
    title: "About.",
    text: "I’m a software engineer who builds Java and React applications. At Perenity Software I’m a techno-functional consultant: I integrate Manar, a capital markets software suite, for clients, from gathering their needs to settings, reports and PL/SQL.",
    facts: [
      ["Education", "State Engineering Degree in Computer Engineering, with honors. ENSA Agadir, 2026."],
      ["Languages", "Arabic (native), French (C2), English (advanced)."],
      ["Based in", "Casablanca, Morocco."],
    ],
  },
  writing: { title: "Writing.", meta: "VOID · July 2, 2026 · 13 min read · in French", read: "Read on VOID" },
  contact: {
    title: "Get in touch.",
    lead: "For Java and React roles or capital markets software, email me.",
    copy: "Copy",
    copied: "Copied",
    cvJava: "Software engineering / Java",
    cvConsulting: "Techno-functional consulting",
    cvFormat: "Resume · PDF · English",
  },
  study: {
    back: "Back to work",
    facts: "At a glance",
    screens: "Screens",
    note: "Note",
    next: "Next case study",
    more: "More case studies",
    source: "Source code",
  },
};

const fr: V3Copy = {
  header: {
    skip: "Aller au contenu",
    home: "Hamza Lazaar, accueil",
    sections: { projects: "Projets", experience: "Expérience", stack: "Stack", about: "À propos", writing: "Publication", contact: "Contact" },
    menu: "Menu",
    close: "Fermer",
    langShort: "EN",
    langLabel: "Read in English",
    cv: "CV",
    cvLabel: "Télécharger mon CV (PDF)",
  },
  hero: {
    line: "Ingénieur logiciel et consultant technico-fonctionnel à Casablanca. Java, Oracle SQL et logiciels des marchés financiers.",
    now: "En ce moment : intégration de Manar chez Perenity Software",
    viewWork: "Voir mes projets",
    contact: "Me contacter",
  },
  work: {
    title: "Projets.",
    lead: "Chaque planche est générée à partir du projet qu’elle décrit, imprimée en deux encres : le gris pour le contexte, le rouge pour ma part. Pointez une ligne ou un outil pour le retrouver dans la planche.",
    caseStudy: "Lire l’étude de cas",
  },
  plates: [
    {
      id: "manar",
      name: "Intégration de Manar",
      org: "Perenity Software · poste actuel",
      description: "Intégration de Manar, suite logicielle pour les marchés financiers, selon les besoins de chaque client : recueil des besoins, paramétrage, rapports, SQL et PL/SQL sous Oracle.",
      proof: [tag("Oracle SQL et PL/SQL au quotidien", "sql"), tag("Clients des marchés financiers", "report")],
      tools: tools.manar,
      caption: "Le marché en gris : un carnet d’ordres, offres en haut, demandes en bas. Ma part en rouge : une passe PL/SQL lit le carnet ligne par ligne et imprime un rapport, détaché quand la page est pleine.",
    },
    {
      id: "migration",
      slug: "hr-migration",
      name: "Portail RH Maaloumati",
      org: "VOID Agency · pour Barid Al-Maghrib · 2026",
      description: "Maaloumati est le portail de gestion du personnel de Barid Al-Maghrib, une vaste application Java EE. J’en ai refait deux processus de bout en bout, les heures supplémentaires et les indemnités de déplacement : des règles métier enfouies dans l’ancien code jusqu’aux services Spring Boot et aux écrans React, sur la même base Oracle.",
      proof: [tag("2 processus refaits de bout en bout", "workflows"), tag("Plus de 80 % de couverture backend", "tests")],
      tools: tools.migration,
      caption: "Le code Java EE du portail s’enchevêtre à gauche, ses autres modules en gris. Mes deux processus, en rouge, en sortent avec leurs règles reconstituées et vont de bout en bout, par Spring Boot et React, jusqu’à la base Oracle que partage tout le portail.",
    },
    {
      id: "badges",
      slug: "airport-badges",
      name: "Badges et accès aéroportuaires",
      org: "Royal Air Maroc · 2025",
      description: "Un portail unique pour les demandes de badges de RAM et de ses filiales, avec rôles Keycloak et accès aéroportuaires limités dans le temps.",
      proof: [tag("Accès par rôles avec Keycloak", "roles"), tag("Démo en ligne disponible")],
      tools: tools.badges,
      caption: "Les titulaires de badges tournent dans leurs zones d’accès ; les demandes approuvées avancent vers le centre, et les accès temporaires, en rouge, s’effacent à expiration.",
    },
    {
      id: "portal",
      slug: "ralydev",
      name: "Portail client et back-office",
      org: "Ralydev Technology · 2025",
      description: "Les clients se connectent avec JWT, soumettent leurs demandes et suivent leur statut ; les administrateurs les traitent et gèrent le contenu du site.",
      proof: [tag("Espaces client et administrateur", "spaces"), tag("Comptes sécurisés par JWT", "jwt")],
      tools: tools.portal,
      caption: "Chaque demande passe le contrôle du jeton, en rouge, puis va de « soumise » à « en revue » puis « traitée ».",
    },
  ],
  experience: {
    title: "Expérience.",
    lead: "Un sismographe de mon parcours, à l’échelle réelle du temps. Pointez une période pour retrouver le poste, cliquez pour ouvrir sa planche.",
    months: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."],
    toPlate: "Voir la planche",
  },
  roles: [
    { role: "Consultant technico-fonctionnel", org: "Perenity Software · Casablanca", dates: "Oct. 2026 – aujourd’hui", text: "Intégration de Manar, suite logicielle pour les marchés financiers, chez des clients.", short: "Perenity", start: month(2026, 10), end: TIMELINE_END, current: true, plate: "manar" },
    { role: "Développeur full-stack, stage de fin d’études", org: "VOID Agency · Casablanca", dates: "Févr. – juil. 2026", text: "Refonte de bout en bout de deux processus du portail RH de Barid Al-Maghrib : heures supplémentaires et indemnités de déplacement.", short: "VOID", start: month(2026, 2), end: month(2026, 8), plate: "migration" },
    { role: "Développeur full-stack, stage", org: "Royal Air Maroc · Casablanca", dates: "Juil. – août 2025", text: "Portail de badges et d’accès aéroportuaires pour RAM et ses filiales.", short: "RAM", start: month(2025, 7), end: month(2025, 9), plate: "badges" },
    { role: "Développeur full-stack, projet de fin d’année", org: "Ralydev Technology · Agadir", dates: "Févr. – mai 2025", text: "Suivi des demandes clients sécurisé par JWT, avec back-office d’administration.", short: "Ralydev", start: month(2025, 2), end: month(2025, 6), plate: "portal" },
  ],
  stack: {
    title: "Stack.",
    lead: "Projets et outils sous forme de schéma vivant. Pointez un projet pour éclairer ses outils, ici et dans le tableau, et cliquez pour ouvrir sa planche.",
    tool: "Outil",
    usedIn: "utilisé dans",
    also: "Aussi : Git, Docker, Linux, Next.js, p5.js.",
  },
  about: {
    title: "À propos.",
    text: "Ingénieur logiciel, je développe des applications Java et React. Chez Perenity Software, je suis consultant technico-fonctionnel : j’intègre Manar, suite logicielle pour les marchés financiers, chez des clients, du recueil des besoins au paramétrage, aux rapports et au PL/SQL.",
    facts: [
      ["Formation", "Diplôme d’Ingénieur d’État en Génie Informatique, mention Bien. ENSA Agadir, 2026."],
      ["Langues", "Arabe (maternelle), français (C2), anglais (avancé)."],
      ["Basé à", "Casablanca, Maroc."],
    ],
  },
  writing: { title: "Publication.", meta: "VOID · 2 juillet 2026 · 13 min de lecture", read: "Lire sur VOID" },
  contact: {
    title: "Me contacter.",
    lead: "Pour un poste Java et React ou les logiciels des marchés financiers, écrivez-moi.",
    copy: "Copier",
    copied: "Copié",
    cvJava: "Développement / Java",
    cvConsulting: "Conseil technico-fonctionnel",
    cvFormat: "CV · PDF · français",
  },
  study: {
    back: "Retour aux projets",
    facts: "En bref",
    screens: "Écrans",
    note: "À noter",
    next: "Étude de cas suivante",
    more: "Autres études de cas",
    source: "Code source",
  },
};

export const v3Copy: Record<Language, V3Copy> = { en, fr };
