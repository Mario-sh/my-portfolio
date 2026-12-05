export type Lang = "fr" | "en";

export const translations: Record<
  Lang,
  {
    nav: {
      home: string;
      about: string;
      projects: string;
      skills: string;
      contact: string;
      blog: string;
      themeToLight: string;
      themeToDark: string;
      toggleTerminal: string;
      toggleLanguage: string;
      backHome: string;
      exitTerminal: string;
    };
    hero: {
      role: string;
      remote: string;
      bio: string;
      ctaContact: string;
      ctaResume: string;
    };
    about: {
      heading: string;
      subheading: string;
      bioBefore: string;
      bioAfter: string;
      fullNameNote: string;
      facts: string[];
      timelineEyebrow: string;
      types: { education: string; hackathon: string; work: string };
      readMore: string;
      showLess: string;
    };
    skills: {
      heading: string;
      subheading: string;
      categories: { languages: string; frameworks: string; data: string; devops: string; ai: string; tools: string };
    };
    projects: {
      heading: string;
      subheading: string;
      filterAll: string;
      source: string;
      liveDemo: string;
      viewMore: string;
      allHeading: string;
      fallbackDescription: string;
      categories: { web: string; hackathon: string; university: string };
    };
    contact: {
      heading: string;
      subheading: string;
      ctaResume: string;
      emailLabel: string;
      writeEmail: string;
      copy: string;
      copied: string;
      copyHandle: string;
    };
    github: {
      heading: string;
      subheading: string;
      total: string; // {n} {from} {to}
      less: string;
      more: string;
      viewProfile: string;
      dayNone: string; // {date}
      dayOne: string; // {date}
      dayMany: string; // {n} {date}
    };
    footer: {
      backToTop: string;
    };
    certificates: {
      heading: string;
      timelineLink: string;
      back: string;
      issuedBy: string; // {issuer} {date}
      openPdf: string;
      download: string;
      copyLink: string;
      zoom: string;
      noPreview: string;
    };
    blog: {
      heading: string;
      subheading: string;
      latestHeading: string;
      latestSubheading: string;
      viewAll: string;
      filterAll: string;
      categories: { aventure: string; writing: string };
      minRead: string;
      empty: string;
      backToBlog: string;
      draft: string;
      writtenIn: { fr: string; en: string };
      readStory: string;
      relatedProject: string;
      previous: string;
      next: string;
      share: string;
      copyLink: string;
      linkCopied: string;
      copyCode: string;
      codeCopied: string;
      loading: string;
      close: string;
      onThisPage: string;
    };
    notFound: {
      title: string;
      body: string;
      cta: string;
    };
    errorBoundary: {
      title: string;
      body: string;
      cta: string;
    };
    terminal: {
      welcome: string;
      tryHelp: string;
      helloImAlias: string; // ex. "Hi! I'm " (suivi de l'alias)
      availableCommands: string;
    };
  }
> = {
  fr: {
    nav: {
      home: "Accueil",
      about: "À propos",
      projects: "Projets",
      skills: "Stack",
      contact: "Contact",
      blog: "Blog",
      themeToLight: "Passer en mode clair",
      themeToDark: "Passer en mode sombre",
      toggleTerminal: "Basculer le terminal",
      toggleLanguage: "Switch to English",
      backHome: "Retour à l'accueil",
      exitTerminal: "Quitter",
    },
    hero: {
      role: "Étudiant en ingénierie logicielle · Full-stack & IA",
      remote: "Ouvert au télétravail",
      bio: "Étudiant en L3 architecture logicielle à l'ESGIS. Je construis des apps web fullstack et j'intègre des capacités IA concrètes (APIs LLM, assistants contextuels). Ouvert à un stage Software Engineer / AI pour 2026–2027.",
      ctaContact: "Discutons ensemble",
      ctaResume: "Voir mon CV",
    },
    about: {
      heading: "Qui suis-je ?",
      subheading: "Parcours, projets livrés et jalons techniques.",
      bioBefore: "Étudiant en 3ᵉ année à ",
      bioAfter:
        ", je me forme à l'architecture logicielle tout en livrant des projets réels : apps web fullstack, APIs LLM et automatisation. Objectif : Software Engineer spécialisé IA.",
      fullNameNote: "Nom complet : Mario Miguel Dylane Lokossou Soton (alias Dylane Lokossou, Mario Lokossou Soton)",
      facts: ["3 hackathons IA", "Freelance PME 2024–26", "L3 Architecture logicielle", "Bilingue FR/EN"],
      timelineEyebrow: "Parcours",
      types: { education: "Formation", hackathon: "Hackathon", work: "Expérience" },
      readMore: "Lire la suite",
      showLess: "Réduire",
    },
    skills: {
      heading: "Ma Stack",
      subheading: "Technologies que j'utilise au quotidien sur mes projets et missions.",
      categories: { languages: "Langages", frameworks: "Frameworks", data: "Data", devops: "DevOps", ai: "IA", tools: "Outils" },
    },
    projects: {
      heading: "Projets phares",
      subheading: "Apps web, intégrations IA et hackathons — du besoin au déploiement.",
      filterAll: "Tous",
      source: "Code source",
      liveDemo: "Voir le site",
      viewMore: "Voir plus de projets",
      allHeading: "Tous les projets",
      fallbackDescription: "Construire les produits numériques de demain.",
      categories: { web: "Web", hackathon: "Hackathon", university: "Université" },
    },
    contact: {
      heading: "Discutons",
      subheading: "Ouvert à un stage Software Engineer / AI, et aux collaborations intéressantes.",
      ctaResume: "CV",
      emailLabel: "Email",
      writeEmail: "Écrire un email",
      copy: "Copier",
      copied: "Copié",
      copyHandle: "Copier le pseudo",
    },
    github: {
      heading: "Activité GitHub",
      subheading: "Mes contributions publiques, jour par jour.",
      total: "{n} contributions du {from} au {to}",
      less: "Moins",
      more: "Plus",
      viewProfile: "Voir mon profil GitHub",
      dayNone: "Aucune contribution le {date}",
      dayOne: "1 contribution le {date}",
      dayMany: "{n} contributions le {date}",
    },
    footer: {
      backToTop: "Haut de page",
    },
    certificates: {
      heading: "Certificats",
      timelineLink: "Voir le certificat",
      back: "Retour au parcours",
      issuedBy: "Délivré par {issuer} le {date}",
      openPdf: "Ouvrir le PDF",
      download: "Télécharger",
      copyLink: "Copier le lien",
      zoom: "Agrandir le certificat",
      noPreview: "Votre navigateur n'affiche pas le PDF ici.",
    },
    blog: {
      heading: "Blog",
      subheading: "Mes aventures de dev (hackathons, coulisses de projets) et mes écrits techniques.",
      latestHeading: "Derniers posts",
      latestSubheading: "Hackathons, coulisses de projets et écrits techniques.",
      viewAll: "Voir tous les posts",
      filterAll: "Tous",
      categories: { aventure: "Aventures", writing: "Writing" },
      minRead: "min de lecture",
      empty: "Les premiers posts arrivent bientôt.",
      backToBlog: "Tous les posts",
      draft: "Brouillon",
      writtenIn: { fr: "Écrit en français", en: "Écrit en anglais" },
      readStory: "Lire le récit",
      relatedProject: "Projet lié",
      previous: "Post précédent",
      next: "Post suivant",
      share: "Partager",
      copyLink: "Copier le lien",
      linkCopied: "Lien copié",
      copyCode: "Copier",
      codeCopied: "Copié",
      loading: "Chargement…",
      close: "Fermer",
      onThisPage: "Sur cette page",
    },
    notFound: {
      title: "Page introuvable",
      body: "Cette page n'existe pas ou a été déplacée.",
      cta: "Retour à l'accueil",
    },
    errorBoundary: {
      title: "Un problème est survenu",
      body: "Quelque chose s'est mal passé pendant l'affichage de cette page.",
      cta: "Retour à l'accueil",
    },
    terminal: {
      welcome: "Bienvenue, invité 👋",
      tryHelp: "Tapez help pour voir la liste des commandes.",
      helloImAlias: "Salut ! Je suis ",
      availableCommands: "Commandes disponibles :",
    },
  },
  en: {
    nav: {
      home: "Home",
      about: "About",
      projects: "Projects",
      skills: "Stack",
      contact: "Contact",
      blog: "Blog",
      themeToLight: "Switch to light mode",
      themeToDark: "Switch to dark mode",
      toggleTerminal: "Toggle terminal",
      toggleLanguage: "Passer en français",
      backHome: "Back to home",
      exitTerminal: "Exit",
    },
    hero: {
      role: "Software Engineering Student · Full-Stack & AI",
      remote: "Open to remote work",
      bio: "Third-year software architecture student at ESGIS. I build full-stack web apps and ship real AI features (LLM APIs, context-aware assistants). Open to a Software Engineer / AI internship for 2026–2027.",
      ctaContact: "Start a conversation",
      ctaResume: "View my resume",
    },
    about: {
      heading: "Who am I?",
      subheading: "Path, shipped projects, and technical milestones.",
      bioBefore: "Third-year student at ",
      bioAfter:
        ", training in software architecture while shipping real work: full-stack web apps, LLM APIs, and automation. Goal: Software Engineer specialized in AI.",
      fullNameNote: "Full name: Mario Miguel Dylane Lokossou Soton (aka Dylane Lokossou, Mario Lokossou Soton)",
      facts: ["3 AI hackathons", "Freelance 2024–26", "BSc Software Architecture (Y3)", "Bilingual FR/EN"],
      timelineEyebrow: "Timeline",
      types: { education: "Education", hackathon: "Hackathon", work: "Experience" },
      readMore: "Read more",
      showLess: "Show less",
    },
    skills: {
      heading: "My Stack",
      subheading: "Technologies I use day to day on projects and client work.",
      categories: { languages: "Languages", frameworks: "Frameworks", data: "Data", devops: "DevOps", ai: "AI", tools: "Tools" },
    },
    projects: {
      heading: "Featured Projects",
      subheading: "Web apps, AI integrations, and hackathons — from problem to deploy.",
      filterAll: "All",
      source: "Source",
      categories: { web: "Web", hackathon: "Hackathon", university: "University" },
      liveDemo: "Visit site",
      viewMore: "View more projects",
      allHeading: "All projects",
      fallbackDescription: "Building the future of digital experiences.",
    },
    contact: {
      heading: "Get in touch",
      subheading: "Open to a Software Engineer / AI internship, and to collaborations worth shipping.",
      ctaResume: "Resume",
      emailLabel: "Email",
      writeEmail: "Send an email",
      copy: "Copy",
      copied: "Copied",
      copyHandle: "Copy username",
    },
    github: {
      heading: "GitHub activity",
      subheading: "My public contributions, day by day.",
      total: "{n} contributions from {from} to {to}",
      less: "Less",
      more: "More",
      viewProfile: "View my GitHub profile",
      dayNone: "No contributions on {date}",
      dayOne: "1 contribution on {date}",
      dayMany: "{n} contributions on {date}",
    },
    footer: {
      backToTop: "Back to top",
    },
    certificates: {
      heading: "Certificates",
      timelineLink: "View certificate",
      back: "Back to my journey",
      issuedBy: "Issued by {issuer} on {date}",
      openPdf: "Open the PDF",
      download: "Download",
      copyLink: "Copy link",
      zoom: "Enlarge the certificate",
      noPreview: "Your browser can't display the PDF here.",
    },
    blog: {
      heading: "Blog",
      subheading: "My dev adventures (hackathons, behind the scenes of projects) and technical writing.",
      latestHeading: "Latest posts",
      latestSubheading: "Hackathons, behind-the-scenes stories, and technical writing.",
      viewAll: "View all posts",
      filterAll: "All",
      categories: { aventure: "Adventures", writing: "Writing" },
      minRead: "min read",
      empty: "First posts are coming soon.",
      backToBlog: "All posts",
      draft: "Draft",
      writtenIn: { fr: "Written in French", en: "Written in English" },
      readStory: "Read the story",
      relatedProject: "Related project",
      previous: "Previous post",
      next: "Next post",
      share: "Share",
      copyLink: "Copy link",
      linkCopied: "Link copied",
      copyCode: "Copy",
      codeCopied: "Copied",
      loading: "Loading…",
      close: "Close",
      onThisPage: "On this page",
    },
    notFound: {
      title: "Page not found",
      body: "This page doesn't exist or has moved.",
      cta: "Back to home",
    },
    errorBoundary: {
      title: "Something went wrong",
      body: "Something broke while rendering this page.",
      cta: "Back to home",
    },
    terminal: {
      welcome: "Welcome, Guest 👋",
      tryHelp: "Try typing help to see the list of commands.",
      helloImAlias: "Hi! I'm ",
      availableCommands: "Available commands:",
    },
  },
};
