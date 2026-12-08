import type { Language } from './content';

export interface Study {
  company: string;
  title: string;
  role: string;
  lead: string;
  proof: string[];
  architecture: { title: string; nodes: { title: string; detail: string }[]; note: string };
  workflow: { title: string; steps: { title: string; detail?: string; branches?: string[] }[] };
  work: { title: string; points: string[] };
  verification: { title: string; text: string };
  boundary: string;
  links?: { label: string; url: string }[];
}

export const studySlugs = ['hr-migration', 'airport-badges', 'ralydev'] as const;
export type StudySlug = typeof studySlugs[number];

export const studies: Record<Language, Record<StudySlug, Study>> = {
  en: {
    'hr-migration': {
      company: 'Barid Al-Maghrib · via VOID Agency',
      title: 'Maaloumati employee portal',
      role: 'Final-year full-stack internship · February–July 2026',
      lead: 'Maaloumati is Barid Al-Maghrib’s employee management portal. I rebuilt two of its workflows end to end, overtime and travel allowances: I recovered their calculation and approval rules from the Java EE application, then built them in Spring Boot and React.',
      proof: ['2 workflows, end to end', '>80% backend test coverage', 'Oracle database retained'],
      architecture: {
        title: 'Logical architecture',
        nodes: [
          { title: 'React / TypeScript', detail: 'Forms, filtered lists and approval screens' },
          { title: 'Spring Boot', detail: 'APIs, calculation rules and workflow transitions' },
          { title: 'Oracle', detail: 'Existing business data and persistence' },
        ],
        note: 'Keycloak handled authentication. Prometheus and Grafana supported application observability.',
      },
      workflow: {
        title: 'From request to monthly output',
        steps: [
          { title: 'Submit', detail: 'Overtime or travel allowance' },
          { title: 'Calculate', detail: 'Apply recovered rules and caps' },
          { title: 'Validate', detail: 'Multi-level approvals and traceability' },
          { title: 'Aggregate & export', detail: 'Monthly processing and PDF output' },
        ],
      },
      work: {
        title: 'My contribution',
        points: [
          'Read the legacy Java EE code to reconstruct calculation rules, limits and approval conditions.',
          'Built Spring Boot APIs and React screens while retaining the Oracle database.',
          'Implemented filtering, workflow traceability, batch processing and exports.',
          'Wrote unit and integration tests for calculations and workflow behavior.',
        ],
      },
      verification: { title: 'How I checked it', text: 'JUnit and Mockito tests covered calculation and workflow cases. Backend test coverage exceeded 80%. End-to-end and performance tests complemented those checks.' },
      boundary: 'This is a simplified explanation of my internship work. Enterprise source code, internal rule values and business data are private; no client deployment or production screenshot is presented here.',
    },
    'airport-badges': {
      company: 'Royal Air Maroc',
      title: 'Roles, badges and airport access.',
      role: 'Full-stack development internship · July–August 2025',
      lead: 'A badge and access application for RAM and its subsidiaries, with separate administrator and employee experiences.',
      proof: ['Administrator / employee roles', 'Company-linked badges', 'Dated airport access'],
      architecture: {
        title: 'Identity and application boundaries',
        nodes: [
          { title: 'React / TypeScript', detail: 'Admin management and employee self-service' },
          { title: 'Spring Boot + JWT', detail: 'Keycloak realm roles mapped to Spring authorities' },
          { title: 'PostgreSQL', detail: 'Employees, companies, badges and access periods' },
        ],
        note: 'Keycloak supplies identity and roles. Companies link employees and badges; badge expiry and airport-access start/end dates are stored separately.',
      },
      workflow: {
        title: 'Request and fulfillment',
        steps: [
          { title: 'Employee request', detail: 'Submit and follow a request' },
          { title: 'Admin review', detail: 'Approve or reject' },
          { title: 'Badge issuance', detail: 'Assign the badge and its expiry' },
          { title: 'Airport access', detail: 'Assign an airport and date interval' },
        ],
      },
      work: { title: 'My contribution', points: [
        'Built Spring Boot APIs and React screens for requests, badges and access management.',
        'Integrated Keycloak/JWT authentication and role-based checks, with employee self-service endpoints.',
        'Linked employees and badges to companies and modeled time-bounded airport access.',
        'Wrote controller, service and mapping tests with JUnit and Mockito.',
      ] },
      verification: { title: 'Inspect the implementation', text: 'The public repositories contain the role mapping, controller checks, badge/access services and tests. The portfolio demo reuses the React screens with an in-memory adapter and fictitious records.' },
      boundary: 'The public demo is a UI demonstration: actions reset on reload and do not contact the backend or Keycloak. It does not demonstrate authentication or real airport access.',
      links: [
        { label: 'Try the demo (FR)', url: '/demos/badges/demo.html?lang=en#/admin/requests' },
        { label: 'Backend source', url: 'https://github.com/hamza-lzr/badgesApp' },
        { label: 'Frontend source', url: 'https://github.com/hamza-lzr/badges-app-frontend' },
      ],
    },
    ralydev: {
      company: 'Ralydev Technology',
      title: 'A client request workflow.',
      role: 'Academic full-stack internship · February–May 2025',
      lead: 'Authenticated clients submit requests and follow their status. Administrators review requests and manage the public website’s services and content.',
      proof: ['JWT client accounts', '4 request statuses', 'Admin back office'],
      architecture: {
        title: 'Application structure',
        nodes: [
          { title: 'React / TypeScript', detail: 'Client profile, request history and admin screens' },
          { title: 'Spring Boot + JWT', detail: 'Authentication and application APIs' },
          { title: 'PostgreSQL', detail: 'Accounts, requests and published content' },
        ],
        note: 'The public website is one entry point. Client request tracking and administration are separate application experiences.',
      },
      workflow: {
        title: 'A request’s status',
        steps: [
          { title: 'Pending', detail: 'A client submits a request' },
          { title: 'In progress', detail: 'The administrator updates its status' },
          { title: 'Decision', branches: ['Approved', 'Rejected'] },
        ],
      },
      work: { title: 'My contribution', points: [
        'Built JWT-authenticated client accounts, request submission and request history.',
        'Created an admin interface to review requests, filter them and update their status.',
        'Added administration of services, projects, articles and other public-site content.',
      ] },
      verification: { title: 'What the workflow supports', text: 'Clients see their request history and current status. Administrators can filter requests by status, user and date. The four states are pending, in progress, approved and rejected; the diagram summarizes a typical path, not enforced transitions.' },
      boundary: 'This note describes the implemented application at a high level. The internship source is private; no customer records or internal screenshots are published here.',
    },
  },
  fr: {
    'hr-migration': {
      company: 'Barid Al-Maghrib · via VOID Agency',
      title: 'Portail RH Maaloumati',
      role: 'Stage de fin d’études full-stack · Février–juillet 2026',
      lead: 'Maaloumati est le portail de gestion du personnel de Barid Al-Maghrib. J’en ai refait deux processus de bout en bout, les heures supplémentaires et les indemnités de déplacement : reconstitution de leurs règles de calcul et de validation dans l’application Java EE, puis développement en Spring Boot et React.',
      proof: ['2 processus, de bout en bout', '>80 % de couverture backend', 'Base Oracle conservée'],
      architecture: {
        title: 'Architecture logique',
        nodes: [
          { title: 'React / TypeScript', detail: 'Formulaires, listes filtrées et écrans de validation' },
          { title: 'Spring Boot', detail: 'API, règles de calcul et transitions de workflow' },
          { title: 'Oracle', detail: 'Données métier et persistance existantes' },
        ],
        note: 'Keycloak assurait l’authentification. Prometheus et Grafana servaient à l’observabilité de l’application.',
      },
      workflow: {
        title: 'De la demande à la sortie mensuelle',
        steps: [
          { title: 'Saisir', detail: 'Heures supplémentaires ou déplacement' },
          { title: 'Calculer', detail: 'Règles et plafonds reconstitués' },
          { title: 'Valider', detail: 'Validation hiérarchique et traçabilité' },
          { title: 'Agréger & exporter', detail: 'Traitement mensuel et sortie PDF' },
        ],
      },
      work: { title: 'Mon travail', points: [
        'Lecture du code Java EE pour reconstituer les règles de calcul, les plafonds et les conditions de validation.',
        'Développement des API Spring Boot et des écrans React, en conservant la base Oracle.',
        'Mise en place des filtres, de la traçabilité, des traitements par lots et des exports.',
        'Écriture des tests unitaires et d’intégration des calculs et des processus.',
      ] },
      verification: { title: 'Vérification', text: 'Les tests JUnit et Mockito couvraient les cas de calcul et de workflow. La couverture backend dépassait 80 %. Des tests de bout en bout et de performance complétaient ces vérifications.' },
      boundary: 'Cette vue simplifie mon travail de stage. Le code d’entreprise, les valeurs des règles internes et les données métier sont privés ; aucune instance client ni capture de production n’est présentée ici.',
    },
    'airport-badges': {
      company: 'Royal Air Maroc',
      title: 'Rôles, badges et accès aéroportuaires.',
      role: 'Stage de développement full-stack · Juillet–août 2025',
      lead: 'Une application de badges et d’accès pour la RAM et ses filiales, avec des espaces administrateur et collaborateur distincts.',
      proof: ['Rôles administrateur / collaborateur', 'Badges rattachés aux entreprises', 'Accès datés'],
      architecture: {
        title: 'Identité et périmètres applicatifs',
        nodes: [
          { title: 'React / TypeScript', detail: 'Gestion administrateur et espace collaborateur' },
          { title: 'Spring Boot + JWT', detail: 'Rôles Keycloak convertis en autorités Spring' },
          { title: 'PostgreSQL', detail: 'Collaborateurs, entreprises, badges et périodes d’accès' },
        ],
        note: 'Keycloak fournit les identités et les rôles. Les entreprises rattachent les collaborateurs et les badges ; l’expiration du badge et les dates d’accès à l’aéroport sont distinctes.',
      },
      workflow: {
        title: 'Demande et attribution',
        steps: [
          { title: 'Demande', detail: 'Dépôt et suivi par le collaborateur' },
          { title: 'Examen', detail: 'Approbation ou rejet par l’administrateur' },
          { title: 'Badge', detail: 'Attribution et date d’expiration' },
          { title: 'Accès aéroport', detail: 'Aéroport et période d’accès' },
        ],
      },
      work: { title: 'Mon travail', points: [
        'Développement des API Spring Boot et des écrans React de demandes, badges et accès.',
        'Intégration de Keycloak/JWT et de contrôles par rôle, avec des endpoints dédiés au collaborateur connecté.',
        'Rattachement des collaborateurs et badges aux entreprises, et modélisation des périodes d’accès.',
        'Tests des contrôleurs, services et mappings avec JUnit et Mockito.',
      ] },
      verification: { title: 'Consulter l’implémentation', text: 'Les dépôts publics contiennent la conversion des rôles, les contrôles des endpoints, les services de badges et d’accès et leurs tests. La démo reprend les écrans React avec des données fictives et une simulation en mémoire.' },
      boundary: 'La démo publique présente l’interface : les actions se réinitialisent au rechargement et ne contactent ni le backend ni Keycloak. Elle ne démontre pas l’authentification ni des accès aéroportuaires réels.',
      links: [
        { label: 'Essayer la démo', url: '/demos/badges/demo.html?lang=fr#/admin/requests' },
        { label: 'Code backend', url: 'https://github.com/hamza-lzr/badgesApp' },
        { label: 'Code frontend', url: 'https://github.com/hamza-lzr/badges-app-frontend' },
      ],
    },
    ralydev: {
      company: 'Ralydev Technology',
      title: 'Le parcours d’une demande client.',
      role: 'Stage académique full-stack · Février–mai 2025',
      lead: 'Les clients authentifiés déposent leurs demandes et suivent leur statut. Les administrateurs examinent les demandes et gèrent les services et contenus du site public.',
      proof: ['Comptes clients JWT', '4 statuts de demande', 'Back-office administrateur'],
      architecture: {
        title: 'Structure de l’application',
        nodes: [
          { title: 'React / TypeScript', detail: 'Profil client, historique des demandes et administration' },
          { title: 'Spring Boot + JWT', detail: 'Authentification et API applicatives' },
          { title: 'PostgreSQL', detail: 'Comptes, demandes et contenus publiés' },
        ],
        note: 'Le site public est un point d’entrée. Le suivi des demandes clients et l’administration sont des espaces applicatifs distincts.',
      },
      workflow: {
        title: 'Les statuts d’une demande',
        steps: [
          { title: 'En attente', detail: 'Le client dépose une demande' },
          { title: 'En cours', detail: 'L’administrateur actualise son statut' },
          { title: 'Décision', branches: ['Validée', 'Rejetée'] },
        ],
      },
      work: { title: 'Mon travail', points: [
        'Comptes clients authentifiés par JWT, dépôt des demandes et consultation de leur historique.',
        'Interface administrateur pour examiner les demandes, les filtrer et modifier leur statut.',
        'Gestion des services, projets, articles et autres contenus du site public.',
      ] },
      verification: { title: 'Fonctionnement du suivi', text: 'Les clients consultent l’historique et le statut de leurs demandes. Les administrateurs filtrent par statut, utilisateur et date. Les quatre statuts sont en attente, en cours, validée et rejetée ; le schéma illustre un parcours courant, sans représenter des transitions imposées.' },
      boundary: 'Cette note présente l’application à un niveau général. Le code du projet de stage reste privé ; aucune donnée client ni capture interne n’est publiée ici.',
    },
  },
};
