import type { Language } from './content';
import type { StudySlug } from './work-content';

type Presentation = {
  title: string;
  contribution: string;
  facts: { value: string; label: string; metric?: boolean }[];
  diagram: { title: string; steps: { title: string; detail: string }[] };
};

export const workPresentation: Record<Language, Record<StudySlug, Presentation>> = {
  en: {
    'hr-migration': {
      title: 'Maaloumati employee portal',
      contribution: 'I rebuilt two of the portal’s workflows end to end, overtime and travel allowances: I recovered their calculation rules from Java EE, then built them in Spring Boot and React.',
      facts: [
        { value: '2', label: 'HR workflows rebuilt', metric: true },
        { value: '>80%', label: 'Backend test coverage', metric: true },
        { value: 'Retained', label: 'Existing Oracle database' },
      ],
      diagram: { title: 'From request to approval', steps: [
        { title: 'Submit', detail: 'Overtime or travel allowance' },
        { title: 'Calculate', detail: 'Apply the recovered rules and caps' },
        { title: 'Approve', detail: 'Route through each approval level' },
      ] },
    },
    'airport-badges': {
      title: 'Airport badges & access.',
      contribution: 'I built the request and approval screens and integrated Keycloak roles for the administrator and employee areas.',
      facts: [
        { value: '2', label: 'User roles', metric: true },
        { value: 'By company', label: 'Employees and badges' },
        { value: 'Start & end dates', label: 'Airport access periods' },
      ],
      diagram: { title: 'Who can do what', steps: [
        { title: 'Identify the role', detail: 'Map Keycloak roles to Spring permissions' },
        { title: 'Review requests', detail: 'Employees submit, administrators decide' },
        { title: 'Assign access', detail: 'Set an airport and a date range' },
      ] },
    },
    ralydev: {
      title: 'Client requests & tracking.',
      contribution: 'I built signed-in client accounts, request tracking and the back office for reviewing requests and updating content.',
      facts: [
        { value: '4', label: 'Request statuses', metric: true },
        { value: 'Request history', label: 'Client portal' },
        { value: 'Review & update', label: 'Admin back office' },
      ],
      diagram: { title: 'How a request moves', steps: [
        { title: 'Submit', detail: 'The client opens a request from their account' },
        { title: 'Review', detail: 'An administrator moves it to in progress' },
        { title: 'Decide', detail: 'The client sees approved or rejected' },
      ] },
    },
  },
  fr: {
    'hr-migration': {
      title: 'Portail RH Maaloumati',
      contribution: 'J’ai refait deux processus du portail de bout en bout, les heures supplémentaires et les indemnités de déplacement : reconstitution de leurs règles de calcul Java EE, puis développement en Spring Boot et React.',
      facts: [
        { value: '2', label: 'Processus RH reconstruits', metric: true },
        { value: '>80 %', label: 'Couverture des tests backend', metric: true },
        { value: 'Conservée', label: 'Base Oracle existante' },
      ],
      diagram: { title: 'De la demande à la validation', steps: [
        { title: 'Saisir', detail: 'Heures supplémentaires ou déplacement' },
        { title: 'Calculer', detail: 'Appliquer les règles et plafonds reconstitués' },
        { title: 'Valider', detail: 'Passer par chaque niveau de validation' },
      ] },
    },
    'airport-badges': {
      title: 'Badges & accès aéroportuaires.',
      contribution: 'J’ai développé les écrans de demande et de validation, puis intégré les rôles Keycloak des espaces administrateur et collaborateur.',
      facts: [
        { value: '2', label: 'Rôles utilisateur', metric: true },
        { value: 'Par entreprise', label: 'Collaborateurs et badges' },
        { value: 'Dates de début et de fin', label: 'Périodes d’accès' },
      ],
      diagram: { title: 'Rôles et accès', steps: [
        { title: 'Identifier le rôle', detail: 'Associer les rôles Keycloak aux droits Spring' },
        { title: 'Examiner les demandes', detail: 'Le collaborateur soumet, l’administrateur décide' },
        { title: 'Attribuer l’accès', detail: 'Définir un aéroport et une période' },
      ] },
    },
    ralydev: {
      title: 'Demandes & suivi client.',
      contribution: 'J’ai développé les comptes clients, le suivi des demandes et le back office pour traiter les demandes et gérer les contenus.',
      facts: [
        { value: '4', label: 'Statuts de demande', metric: true },
        { value: 'Historique', label: 'Espace client' },
        { value: 'Traitement', label: 'Back office' },
      ],
      diagram: { title: 'Parcours d’une demande', steps: [
        { title: 'Soumettre', detail: 'Le client dépose une demande depuis son compte' },
        { title: 'Examiner', detail: 'Un administrateur la passe en cours' },
        { title: 'Décider', detail: 'Le client voit si elle est approuvée ou rejetée' },
      ] },
    },
  },
};
