import type { StudySlug } from "./work-content";

export type Language = "en" | "fr";

export interface NavLink {
  name: string;
  href: string;
}

export interface HeroStatement {
  action: string;
  object: string;
}

export interface ExperienceItem {
  role: string;
  company: string;
  location: string;
  dates: string;
  headline: string;
  achievements: string[];
  technologies: string[];
}

interface ProjectSpace {
  title: string;
  detail: string;
}

export interface ProjectItem {
  slug: StudySlug;
  name: string;
  company?: string;
  companyLogo?: "void" | "royal-air-maroc" | "ralydev";
  client?: string;
  description: string;
  problem: string;
  contribution: string;
  outcome: string;
  technologies: string[];
  links?: Array<{
    label: string;
    url: string;
  }>;
  featured?: boolean;
  proof?: string[];
  visual: { label: string; image?: string; imageAlt?: string } & (
    | {
        kind: "migration";
        architecture: {
          before: string;
          previousApplication: string;
          businessRules: string;
          after: string;
          api: string;
          interface: string;
          database: string;
        };
      }
    | { kind: "badges"; tags: string[] }
    | {
        kind: "ralydev";
        spaces: {
          publicSite: ProjectSpace;
          clientPortal: ProjectSpace;
          backOffice: ProjectSpace;
        };
        api: string;
        database: string;
      }
  );
}

export interface SkillCategory {
  category: string;
  description?: string;
  skills: string[];
}

export interface PortfolioContent {
  personalInfo: {
    name: string;
    title: string;
    currentRole: string;
    location: string;
    availability: string;
    github: string;
    linkedin: string;
    email: string;
  };
  navLinks: NavLink[];
  hero: {
    statements: HeroStatement[];
    title: string;
    summary: string;
    statusBadge?: string;
    viewProjects: string;
    getInTouch: string;
    downloadCv: string;
  };
  about: {
    label: string;
    sectionTitle: string;
    eyebrow: string;
    leadBio: string;
    focusTags: string[];
    education: {
      label: string;
      field: string;
      degree: string;
      school: string;
      graduation: string;
    };
    languages: {
      label: string;
      value: string;
    };
  };
  experience: {
    label: string;
    sectionTitle: string;
    viewDetailsLabel: string;
    hideDetailsLabel: string;
    items: ExperienceItem[];
  };
  projects: {
    label: string;
    sectionTitle: string;
    featuredBadge: string;
    projectIndexPrefix: string;
    viewDetailsLabel: string;
    hideDetailsLabel: string;
    problemLabel: string;
    contributionLabel: string;
    outcomeLabel: string;
    clientPrefix: string;
    items: ProjectItem[];
  };
  skills: {
    label: string;
    sectionTitle: string;
    categories: SkillCategory[];
  };
  contact: {
    label: string;
    title: string;
    description: string;
    githubLabel: string;
    linkedinLabel: string;
    availabilityLabel: string;
    resumesTitle: string;
    resumeJava: string;
    resumeConsulting: string;
  };
  footer: {
    role: string;
  };
}

export const contentEn: PortfolioContent = {
  "personalInfo": {
    "name": "Hamza Lazaar",
    "title": "Software Engineer | Java, React & SQL",
    "currentRole": "Casablanca · Morocco",
    "location": "Casablanca, Morocco",
    "availability": "Techno-functional consultant at Perenity Software",
    "github": "https://github.com/hamza-lzr",
    "linkedin": "https://www.linkedin.com/in/hamza-lazaar1/",
    "email": "lazaarhamza@gmail.com"
  },
  "navLinks": [
    {
      "name": "Work",
      "href": "#projects"
    },
    {
      "name": "Experience",
      "href": "#experience"
    },
    {
      "name": "About",
      "href": "#about"
    },
    {
      "name": "Contact",
      "href": "#contact"
    }
  ],
  "hero": {
    "statements": [
      {
        "action": "Hamza",
        "object": "Lazaar."
      }
    ],
    "title": "Software engineer.",
    "summary": "I’m a computer engineer with a background in software design and business analysis, particularly interested in fintech and capital markets.",
    "viewProjects": "View work",
    "getInTouch": "Get in touch",
    "downloadCv": "Download CV"
  },
  "about": {
    "label": "About",
    "sectionTitle": "About me.",
    "eyebrow": "Background",
    "leadBio": "I’m a software engineer with experience building Java and React applications. At Perenity Software, I’m a techno-functional consultant: I integrate Manar, Perenity’s capital markets software suite, for clients. I’m especially interested in fintech and how software supports capital markets operations.",
    "focusTags": [
      "Java / Spring Boot",
      "React / TypeScript",
      "Oracle SQL"
    ],
    "education": {
      "label": "Education",
      "field": "Computer Engineering",
      "degree": "State Engineer’s Degree",
      "school": "ENSA Agadir",
      "graduation": "Class of 2026"
    },
    "languages": {
      "label": "Languages",
      "value": "Arabic, French, English"
    }
  },
  "experience": {
    "label": "Experience",
    "sectionTitle": "Where I've worked.",
    "viewDetailsLabel": "More about this role",
    "hideDetailsLabel": "Hide details",
    "items": [
      {
        "role": "Junior techno-functional consultant",
        "company": "Perenity Software",
        "location": "Casablanca",
        "dates": "Oct 2026 – present",
        "headline": "Integrating Manar, a capital markets software suite, for clients.",
        "achievements": [],
        "technologies": []
      },
      {
        "role": "PFE Full-Stack Developer Intern",
        "company": "VOID Agency",
        "location": "Casablanca",
        "dates": "Feb 2026 – Jul 2026",
        "headline": "Rebuilt two workflows of Barid Al-Maghrib’s employee portal end to end.",
        "achievements": [
          "Recovered calculation and approval rules from the Java EE code.",
          "Built Spring Boot APIs and React screens, retaining the Oracle database.",
          "Wrote unit and integration tests; backend coverage exceeded 80%.",
          "Used Prometheus and Grafana for application observability."
        ],
        "technologies": [
          "Java Spring Boot",
          "React",
          "TypeScript",
          "TanStack Query",
          "Keycloak",
          "Oracle DB",
          "Prometheus",
          "Grafana"
        ]
      },
      {
        "role": "Full-Stack Developer Intern",
        "company": "Royal Air Maroc",
        "location": "Casablanca",
        "dates": "Jul 2025 – Aug 2025",
        "headline": "Airport badge and access portal — built for RAM and its subsidiaries.",
        "achievements": [
          "Designed the permission model for multi-subsidiary badge requests with Keycloak roles.",
          "Built request and approval screens in React with a Spring Boot + PostgreSQL backend.",
          "Wrote JUnit and Mockito tests covering the permission and approval flows."
        ],
        "technologies": [
          "Java Spring Boot",
          "React",
          "TypeScript",
          "Keycloak",
          "PostgreSQL",
          "Bootstrap"
        ]
      },
      {
        "role": "PFA Full-Stack Developer",
        "company": "Ralydev Technology",
        "location": "Agadir",
        "dates": "Feb 2025 – May 2025",
        "headline": "JWT-secured client requests and status tracking, with an admin back office.",
        "achievements": [
          "JWT-authenticated client accounts for submitting and tracking project inquiries.",
          "Admin panel for managing services, pricing, and site content without touching code."
        ],
        "technologies": [
          "Java Spring Boot",
          "React",
          "TypeScript",
          "JWT",
          "PostgreSQL",
          "MUI"
        ]
      }
    ]
  },
  "projects": {
    "label": "Projects",
    "sectionTitle": "Selected work.",
    "featuredBadge": "Final-year internship",
    "projectIndexPrefix": "Project",
    "viewDetailsLabel": "Project details",
    "hideDetailsLabel": "Hide details",
    "problemLabel": "Problem",
    "contributionLabel": "What I built",
    "outcomeLabel": "Outcome",
    "clientPrefix": "For",
    "items": [
      {
        "slug": "hr-migration",
        "name": "Maaloumati employee portal",
        "company": "VOID Agency",
        "companyLogo": "void",
        "client": "Barid Al-Maghrib",
        "description": "Rebuilt two workflows of Barid Al-Maghrib’s employee portal end to end, overtime and travel allowances, from their Java EE rules to Spring Boot and React.",
        "problem": "The portal’s calculation and approval rules were embedded in its Java EE application.",
        "contribution": "For the overtime and travel-allowance workflows, I recovered the calculation and approval rules, built the APIs and React screens, kept the Oracle database, and wrote automated tests.",
        "outcome": "Two workflows modernized end to end, with over 80% backend test coverage.",
        "technologies": [
          "Java Spring Boot",
          "React",
          "TypeScript",
          "TanStack Query",
          "Keycloak",
          "Oracle DB",
          "JUnit 5",
          "Mockito",
          "Prometheus",
          "Grafana"
        ],
        "featured": true,
        "visual": {
          "kind": "migration",
          "label": "Maaloumati migration architecture",
          "architecture": {
            "before": "Before",
            "previousApplication": "Java EE application",
            "businessRules": "Business rules recovered",
            "after": "After",
            "api": "Spring Boot API",
            "interface": "React interface",
            "database": "Same Oracle database"
          }
        },
        "proof": [
          "2 HR workflows rebuilt",
          ">80% backend test coverage"
        ],
        "links": [
          {
            "label": "Read case study",
            "url": "/en/work/hr-migration"
          }
        ]
      },
      {
        "slug": "airport-badges",
        "name": "Airport badges & access",
        "company": "Royal Air Maroc",
        "companyLogo": "royal-air-maroc",
        "description": "Badge requests for RAM and its subsidiaries, with Keycloak roles and time-bounded airport access.",
        "problem": "Badge requests and access rights needed to be handled in one application.",
        "contribution": "I built the Spring Boot API, React screens and Keycloak access controls.",
        "outcome": "One portal handles badge requests and time-limited airport access for Royal Air Maroc and its subsidiaries.",
        "technologies": [
          "Java Spring Boot",
          "React",
          "TypeScript",
          "Keycloak",
          "PostgreSQL"
        ],
        "links": [
          {
            "label": "Read case study",
            "url": "/en/work/airport-badges"
          },
          {
            "label": "Try demo (FR)",
            "url": "/demos/badges/demo.html?lang=en#/admin/requests"
          }
        ],
        "visual": {
          "kind": "badges",
          "image": "/images/badges-demo-requests.jpg",
          "imageAlt": "E-badges application: requests and approvals with fictitious data",
          "label": "Live application · Fictitious data",
          "tags": [
            "Request",
            "Approve",
            "Access"
          ]
        }
      },
      {
        "slug": "ralydev",
        "name": "Client portal & back office",
        "company": "Ralydev Technology",
        "companyLogo": "ralydev",
        "description": "JWT-authenticated clients submit requests and follow their status. Administrators manage requests, services and content.",
        "problem": "The project needed a public website and tools for clients and administrators.",
        "contribution": "I built the website, JWT-secured client accounts and administration screens.",
        "outcome": "Clients submit and track requests online while administrators process them and manage the site’s services and content.",
        "technologies": [
          "Java Spring Boot",
          "React",
          "TypeScript",
          "JWT",
          "PostgreSQL"
        ],
        "visual": {
          "kind": "ralydev",
          "label": "Ralydev application architecture",
          "spaces": {
            "publicSite": { "title": "Public site", "detail": "Services and content" },
            "clientPortal": { "title": "Client portal", "detail": "Submit and track requests" },
            "backOffice": { "title": "Back office", "detail": "Manage requests and content" }
          },
          "api": "Spring Boot API",
          "database": "PostgreSQL"
        },
        "proof": [
          "4 request statuses"
        ],
        "links": [
          {
            "label": "Read case study",
            "url": "/en/work/ralydev"
          }
        ]
      }
    ]
  },
  "skills": {
    "label": "Stack",
    "sectionTitle": "Tools I use.",
    "categories": [
      {
        "category": "Backend",
        "skills": [
          "Java",
          "Spring Boot",
          "REST APIs",
          "Keycloak",
          "JWT",
          "J2EE",
          "JUnit 5",
          "Mockito"
        ],
        "description": "APIs, authentication and automated tests."
      },
      {
        "category": "Frontend",
        "skills": [
          "React",
          "TypeScript",
          "JavaScript",
          "TanStack Query",
          "Next.js",
          "Tailwind CSS",
          "Framer Motion"
        ],
        "description": "React/TypeScript in my applications; Next.js and Framer Motion on this portfolio."
      },
      {
        "category": "Data & Infrastructure",
        "skills": [
          "Oracle SQL",
          "PostgreSQL",
          "Docker",
          "Git",
          "Linux",
          "Prometheus",
          "Grafana"
        ],
        "description": "Oracle in the HR migration; Prometheus/Grafana for its observability."
      }
    ]
  },
  "contact": {
    "label": "Contact",
    "title": "Get in touch.",
    "description": "To discuss my Java/React projects or capital markets software, email me.",
    "githubLabel": "GitHub",
    "linkedinLabel": "LinkedIn",
    "availabilityLabel": "Now",
    "resumesTitle": "My CV",
    "resumeJava": "Software engineering / Java",
    "resumeConsulting": "Techno-functional consulting"
  },
  "footer": {
    "role": "Software engineering · Java / React / SQL"
  }
};

export const contentFr: PortfolioContent = {
  "personalInfo": {
    "name": "Hamza Lazaar",
    "title": "Ingénieur logiciel | Java, React & SQL",
    "currentRole": "Casablanca · Maroc",
    "location": "Casablanca, Maroc",
    "availability": "Consultant technico-fonctionnel chez Perenity Software",
    "github": "https://github.com/hamza-lzr",
    "linkedin": "https://www.linkedin.com/in/hamza-lazaar1/",
    "email": "lazaarhamza@gmail.com"
  },
  "navLinks": [
    {
      "name": "Projets",
      "href": "#projects"
    },
    {
      "name": "Expérience",
      "href": "#experience"
    },
    {
      "name": "À propos",
      "href": "#about"
    },
    {
      "name": "Contact",
      "href": "#contact"
    }
  ],
  "hero": {
    "statements": [
      {
        "action": "Hamza",
        "object": "Lazaar."
      }
    ],
    "title": "Ingénieur logiciel.",
    "summary": "Ingénieur d’État en informatique, j’allie conception logicielle et analyse métier, avec un intérêt particulier pour la fintech et les marchés financiers.",
    "viewProjects": "Voir mes projets",
    "getInTouch": "Me contacter",
    "downloadCv": "Télécharger le CV"
  },
  "about": {
    "label": "À propos",
    "sectionTitle": "À propos.",
    "eyebrow": "Parcours",
    "leadBio": "Je suis ingénieur logiciel et j’ai développé des applications en Java et React. Chez Perenity Software, je suis consultant technico-fonctionnel : j’intègre Manar, la suite logicielle de Perenity pour les marchés financiers, chez les clients. Je m’intéresse à la fintech, notamment aux logiciels utilisés dans les opérations de marché.",
    "focusTags": [
      "Java / Spring Boot",
      "React / TypeScript",
      "Oracle SQL"
    ],
    "education": {
      "label": "Formation",
      "field": "Génie informatique",
      "degree": "Diplôme d’ingénieur d’État",
      "school": "ENSA Agadir",
      "graduation": "Promotion 2026"
    },
    "languages": {
      "label": "Langues",
      "value": "Arabe, français, anglais"
    }
  },
  "experience": {
    "label": "Expérience",
    "sectionTitle": "Mes expériences.",
    "viewDetailsLabel": "En savoir plus",
    "hideDetailsLabel": "Masquer les détails",
    "items": [
      {
        "role": "Consultant technico-fonctionnel junior",
        "company": "Perenity Software",
        "location": "Casablanca",
        "dates": "Oct 2026 – présent",
        "headline": "Intégration de Manar, suite logicielle pour les marchés financiers, chez les clients.",
        "achievements": [],
        "technologies": []
      },
      {
        "role": "Stagiaire Développeur Full-Stack (PFE)",
        "company": "VOID Agency",
        "location": "Casablanca",
        "dates": "Fév 2026 – Juil 2026",
        "headline": "Refonte de bout en bout de deux processus du portail RH de Barid Al-Maghrib.",
        "achievements": [
          "Reconstitution des règles de calcul et de validation à partir du code Java EE.",
          "Développement des API Spring Boot et des écrans React, en conservant Oracle.",
          "Tests unitaires et d’intégration : couverture backend supérieure à 80 %.",
          "Observabilité de l’application avec Prometheus et Grafana."
        ],
        "technologies": [
          "Java Spring Boot",
          "React",
          "TypeScript",
          "TanStack Query",
          "Keycloak",
          "Oracle DB",
          "Prometheus",
          "Grafana"
        ]
      },
      {
        "role": "Stagiaire Développeur Full-Stack",
        "company": "Royal Air Maroc",
        "location": "Casablanca",
        "dates": "Juil 2025 – Août 2025",
        "headline": "Développement d’un portail de badges et d’accès aéroportuaires pour la RAM et ses filiales.",
        "achievements": [
          "Développement du backend Spring Boot et PostgreSQL, avec les droits d’accès gérés par Keycloak.",
          "Création des écrans React de demande et de validation des badges.",
          "Tests des autorisations et des demandes avec JUnit et Mockito."
        ],
        "technologies": [
          "Java Spring Boot",
          "React",
          "TypeScript",
          "Keycloak",
          "PostgreSQL",
          "Bootstrap"
        ]
      },
      {
        "role": "Développeur Full-Stack (PFA)",
        "company": "Ralydev Technology",
        "location": "Agadir",
        "dates": "Fév 2025 – Mai 2025",
        "headline": "Demandes clients et suivi des statuts avec JWT, complétés par un back-office administrateur.",
        "achievements": [
          "Ajout d’une connexion JWT pour déposer et suivre les demandes de projets.",
          "Création des outils de gestion des services et du contenu du site."
        ],
        "technologies": [
          "Java Spring Boot",
          "React",
          "TypeScript",
          "JWT",
          "PostgreSQL",
          "MUI"
        ]
      }
    ]
  },
  "projects": {
    "label": "Projets",
    "sectionTitle": "Quelques réalisations.",
    "featuredBadge": "Stage de fin d’études",
    "projectIndexPrefix": "Projet",
    "viewDetailsLabel": "Voir les détails",
    "hideDetailsLabel": "Masquer les détails",
    "problemLabel": "Problème",
    "contributionLabel": "Mon travail",
    "outcomeLabel": "Résultat",
    "clientPrefix": "Pour",
    "items": [
      {
        "slug": "hr-migration",
        "name": "Portail RH Maaloumati",
        "company": "VOID Agency",
        "companyLogo": "void",
        "client": "Barid Al-Maghrib",
        "description": "Refonte de bout en bout de deux processus du portail RH de Barid Al-Maghrib, les heures supplémentaires et les indemnités de déplacement, des règles Java EE à Spring Boot et React.",
        "problem": "Les règles de calcul et de validation du portail étaient intégrées à son application Java EE.",
        "contribution": "Pour les heures supplémentaires et les indemnités de déplacement, j’ai reconstitué les règles de calcul et de validation, développé les API et les écrans React, conservé la base Oracle et écrit les tests.",
        "outcome": "Deux processus modernisés de bout en bout, avec plus de 80 % de couverture des tests backend.",
        "technologies": [
          "Java Spring Boot",
          "React",
          "TypeScript",
          "TanStack Query",
          "Keycloak",
          "Oracle DB",
          "JUnit 5",
          "Mockito",
          "Prometheus",
          "Grafana"
        ],
        "featured": true,
        "visual": {
          "kind": "migration",
          "label": "Architecture de migration de Maaloumati",
          "architecture": {
            "before": "Avant",
            "previousApplication": "Application Java EE",
            "businessRules": "Règles métier reconstituées",
            "after": "Après",
            "api": "API Spring Boot",
            "interface": "Interface React",
            "database": "Base Oracle conservée"
          }
        },
        "proof": [
          "2 processus RH reconstruits",
          ">80 % de couverture des tests backend"
        ],
        "links": [
          {
            "label": "Étude de cas",
            "url": "/fr/work/hr-migration"
          }
        ]
      },
      {
        "slug": "airport-badges",
        "name": "Badges & accès aéroportuaires",
        "company": "Royal Air Maroc",
        "companyLogo": "royal-air-maroc",
        "description": "Demandes de badges pour la RAM et ses filiales, avec rôles Keycloak et accès aéroportuaires à durée limitée.",
        "problem": "Les demandes de badges et les droits d’accès devaient être regroupés dans une application.",
        "contribution": "J’ai développé les API Spring Boot, les écrans React et les droits Keycloak.",
        "outcome": "Un même portail centralise les demandes de badges et les accès aéroportuaires à durée limitée pour la RAM et ses filiales.",
        "technologies": [
          "Java Spring Boot",
          "React",
          "TypeScript",
          "Keycloak",
          "PostgreSQL"
        ],
        "links": [
          {
            "label": "Étude de cas",
            "url": "/fr/work/airport-badges"
          },
          {
            "label": "Essayer la démo",
            "url": "/demos/badges/demo.html?lang=fr#/admin/requests"
          }
        ],
        "visual": {
          "kind": "badges",
          "image": "/images/badges-demo-requests.jpg",
          "imageAlt": "Application E-badges : demandes et validations, avec données fictives",
          "label": "Application · Données fictives",
          "tags": [
            "Demande",
            "Validation",
            "Accès"
          ]
        }
      },
      {
        "slug": "ralydev",
        "name": "Portail client & back-office",
        "company": "Ralydev Technology",
        "companyLogo": "ralydev",
        "description": "Les clients authentifiés par JWT déposent leurs demandes et suivent leur statut. Les administrateurs gèrent les demandes, services et contenus.",
        "problem": "Le projet réunissait un site public et des outils pour les clients et les administrateurs.",
        "contribution": "J’ai développé le site, les comptes clients avec JWT et l’administration.",
        "outcome": "Les clients déposent et suivent leurs demandes en ligne tandis que les administrateurs les traitent et gèrent le contenu du site.",
        "technologies": [
          "Java Spring Boot",
          "React",
          "TypeScript",
          "JWT",
          "PostgreSQL"
        ],
        "visual": {
          "kind": "ralydev",
          "label": "Architecture de l’application Ralydev",
          "spaces": {
            "publicSite": { "title": "Site public", "detail": "Services et contenus" },
            "clientPortal": { "title": "Espace client", "detail": "Dépôt et suivi des demandes" },
            "backOffice": { "title": "Back-office", "detail": "Gestion des demandes et contenus" }
          },
          "api": "API Spring Boot",
          "database": "PostgreSQL"
        },
        "proof": [
          "4 statuts de demande"
        ],
        "links": [
          {
            "label": "Étude de cas",
            "url": "/fr/work/ralydev"
          }
        ]
      }
    ]
  },
  "skills": {
    "label": "Compétences",
    "sectionTitle": "Mes outils.",
    "categories": [
      {
        "category": "Backend",
        "skills": [
          "Java",
          "Spring Boot",
          "REST APIs",
          "Keycloak",
          "JWT",
          "J2EE",
          "JUnit 5",
          "Mockito"
        ],
        "description": "API, authentification et tests automatisés."
      },
      {
        "category": "Frontend",
        "skills": [
          "React",
          "TypeScript",
          "JavaScript",
          "TanStack Query",
          "Next.js",
          "Tailwind CSS",
          "Framer Motion"
        ],
        "description": "React/TypeScript dans mes applications ; Next.js et Framer Motion sur ce portfolio."
      },
      {
        "category": "Données & Infrastructure",
        "skills": [
          "Oracle SQL",
          "PostgreSQL",
          "Docker",
          "Git",
          "Linux",
          "Prometheus",
          "Grafana"
        ],
        "description": "Oracle dans la migration RH ; Prometheus/Grafana pour son observabilité."
      }
    ]
  },
  "contact": {
    "label": "Contact",
    "title": "Échangeons.",
    "description": "Pour échanger sur mes projets Java/React ou les logiciels des marchés financiers, écrivez-moi.",
    "githubLabel": "GitHub",
    "linkedinLabel": "LinkedIn",
    "availabilityLabel": "Aujourd’hui",
    "resumesTitle": "Mes CV",
    "resumeJava": "Développement / Java",
    "resumeConsulting": "Conseil technico-fonctionnel"
  },
  "footer": {
    "role": "Ingénierie logicielle · Java / React / SQL"
  }
};
