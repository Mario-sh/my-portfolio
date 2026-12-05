import type { Lang } from "./translations";

// Parcours et projets sont du contenu rédigé (pas des libellés d'UI), donc traduits
// intégralement plutôt que composés à partir de petits fragments comme dans translations.ts.

export type TimelineEntry = {
  year: string;
  /** formation, hackathon ou expérience pro : donne l'icône et la couleur de l'étape */
  type: "education" | "hackathon" | "work";
  detail: string;
  more?: string;
  /** slug d'un article du blog (content/blog/<slug>) racontant cette étape */
  story?: string;
  /** slug d'un certificat (content/certificats/<slug>) obtenu à cette étape */
  certificate?: string;
  /** site externe lié à l'étape (entreprise, organisation…) */
  link?: { href: string; label: string };
};

export const timelineContent: Record<Lang, TimelineEntry[]> = {
  fr: [
    {
      year: "2026–2027",
      type: "education",
      detail: "Licence 3 — Architecture Logicielle à l'ESGIS Bénin (Cotonou), en cours.",
      more: "Formation centrée sur la conception de systèmes robustes, l'architecture logicielle et les bonnes pratiques d'ingénierie.",
    },
    {
      year: "Nov. 2026",
      type: "hackathon",
      detail: "Hackathon ABIFA 2026 (CIIN ABIFA d'Agori) : Azɔ̀, une marketplace de services pensée pour le Bénin.",
      more: "Avec l'équipe Shadow_404 : développement front et back, et intégration du modèle d'IA (assistant trilingue fon, français, anglais).",
      story: "abifa-2026",
      certificate: "abifa-2026",
    },
    {
      year: "2026",
      type: "hackathon",
      detail: "Hackathon HACKBYIFRI : Academic Twins, une plateforme intelligente de suivi académique.",
      more: "Développée en équipe (Shadow-404) : frontend React + Vite, backend Django + DRF.",
      story: "hackbyifri-2026",
    },
    {
      year: "Sept. 2025",
      type: "hackathon",
      detail: "Hackathon ASIN (Luxdev) : Régulation Foncière IA, une application de régulation foncière pilotée par l'IA.",
      more: "Stack React TSX, Python et FastAPI, développée en équipe (Les Mentats) sur un temps de hackathon.",
      story: "asin-luxdev-2025",
    },
    {
      year: "2025–2026",
      type: "education",
      detail: "Licence 2 — Architecture Logicielle à l'ESGIS Bénin (Cotonou), validée.",
      more: "Acquisition de bases solides en réseaux, programmation et algorithmique, ainsi qu'en architecture système et bases de données relationnelles, à travers la résolution de problèmes et des projets concrets.",
    },
    {
      year: "Depuis 2025",
      type: "work",
      link: { href: "https://ghinel.com", label: "ghinel.com" },
      detail: "Développeur web chez Ghinel, startup dédiée à la préservation culturelle par la technologie.",
      more: "Contribution au développement de solutions numériques pour valoriser et préserver le patrimoine culturel.",
    },
    {
      year: "2024–2026",
      type: "work",
      detail: "Développeur freelance fullstack pour des PME et organisations.",
      more: "Sites sur-mesure de la maquette à la prod (ex. Cécile Goudou, Strateek) — frontend, intégrations et mise en ligne.",
    },
    {
      year: "2024–2025",
      type: "education",
      detail: "Licence 1 — Développement Web à HENSA Bénin (Godomey).",
      more: "Bases du développement web : algorithmique, structures de données, premiers frameworks.",
    },
    {
      year: "2024",
      type: "education",
      detail: "Baccalauréat série D — CPEG La Liberté, Womey.",
    },
  ],
  en: [
    {
      year: "2026–2027",
      type: "education",
      detail: "Bachelor's Year 3 — Software Architecture at ESGIS Bénin (Cotonou), in progress.",
      more: "Coursework focused on designing robust systems, software architecture, and engineering best practices.",
    },
    {
      year: "Nov. 2026",
      type: "hackathon",
      detail: "ABIFA 2026 Hackathon (CIIN ABIFA, Agori): Azɔ̀, a services marketplace built for Benin.",
      more: "With team Shadow_404: front-end and back-end development, and integration of the AI model (trilingual Fon, French, English assistant).",
      story: "abifa-2026",
      certificate: "abifa-2026",
    },
    {
      year: "2026",
      type: "hackathon",
      detail: "HACKBYIFRI Hackathon: Academic Twins, an intelligent academic tracking platform.",
      more: "Built with a team (Shadow-404): React + Vite frontend, Django + DRF backend.",
      story: "hackbyifri-2026",
    },
    {
      year: "Sept. 2025",
      type: "hackathon",
      detail: "ASIN Hackathon (Luxdev): AI Land Regulation, an AI-driven land regulation application.",
      more: "React TSX, Python and FastAPI stack, built with a team (Les Mentats) over the hackathon.",
      story: "asin-luxdev-2025",
    },
    {
      year: "2025–2026",
      type: "education",
      detail: "Bachelor's Year 2 — Software Architecture at ESGIS Bénin (Cotonou), completed.",
      more: "Built solid foundations in networking, programming, and algorithms, as well as system architecture and relational databases, through hands-on problem-solving and real projects.",
    },
    {
      year: "Since 2025",
      type: "work",
      link: { href: "https://ghinel.com", label: "ghinel.com" },
      detail: "Web developer at Ghinel, a startup focused on cultural preservation through technology.",
      more: "Contributed digital solutions to promote and preserve cultural heritage.",
    },
    {
      year: "2024–2026",
      type: "work",
      detail: "Freelance full-stack developer for small businesses and organizations.",
      more: "Custom sites from mockup to production (e.g. Cécile Goudou, Strateek) — frontend, integrations, and deploy.",
    },
    {
      year: "2024–2025",
      type: "education",
      detail: "Bachelor's Year 1 — Web Development at HENSA Bénin (Godomey).",
      more: "Web development fundamentals: algorithms, data structures, first frameworks.",
    },
    {
      year: "2024",
      type: "education",
      detail: "High school diploma (Baccalauréat, science track) — CPEG La Liberté, Womey.",
    },
  ],
};

export type ProjectEntry = {
  name: string;
  description: string;
  tech: string[];
  live?: string;
  github?: string;
  category: "web" | "hackathon" | "university";
  /** slug d'un article du blog (content/blog/<slug>) qui raconte le projet */
  story?: string;
};

export const projectContent: Record<Lang, ProjectEntry[]> = {
  fr: [
    {
      name: "Codex_",
      description:
        "Plateforme gratuite et open source pour apprendre Python, C/C++ et PHP + MySQL en écrivant du vrai code : leçons pas à pas, vérification automatique, et tout s'exécute dans le navigateur grâce à WebAssembly.",
      tech: ["TypeScript", "WebAssembly", "Pyodide", "php-wasm"],
      live: "https://apprendre-codex.pages.dev/",
      github: "https://github.com/Mario-sh/codex_",
      category: "web",
      story: "codex",
    },
    {
      name: "Azɔ̀",
      description:
        "Marketplace de services pensée pour le Bénin (hackathon ABIFA 2026) : assistant IA trilingue fon/français/anglais, classement des talents déterministe et paiement sous séquestre libéré par code OTP.",
      tech: ["Next.js", "TypeScript", "Supabase", "LLM"],
      live: "https://azo-abifa-2026.vercel.app/",
      github: "https://github.com/Mario-sh/azo-abifa-2026",
      category: "hackathon",
      story: "abifa-2026",
    },
    {
      name: "Strateek",
      description:
        "Site et assistant IA pour une agence marketing : frontend React/TS et assistant contextuel (Groq) qui répond 24/7 aux questions sur l'entreprise. Code client non public.",
      tech: ["React", "TypeScript", "API Groq"],
      live: "https://strateek-digitalagency.onrender.com/",
      category: "web",
    },
    {
      name: "Academic Twins",
      description:
        "Plateforme de suivi académique (hackathon HACKBYIFRI) : frontend React/Vite et API Django/DRF avec l'équipe Shadow-404 — démo live disponible.",
      tech: ["React", "Vite", "Django", "DRF"],
      live: "https://academictwins.vercel.app/",
      github: "https://github.com/Mario-sh/Shadow-404_HACKBYIFRI_2026",
      category: "hackathon",
      story: "hackbyifri-2026",
    },
    {
      name: "Cécile Goudou",
      description: "Site vitrine pro pour une journaliste : identité, parcours et contenus, livré en production.",
      tech: [],
      live: "https://cecilegoudou.com",
      category: "web",
    },
    {
      name: "Régulation Foncière IA",
      description:
        "App de régulation foncière assistée par l'IA (hackathon ASIN/Luxdev) : React/TS + FastAPI, construite en équipe (Les Mentats) sous contrainte de temps.",
      tech: ["React", "TypeScript", "Python", "FastAPI"],
      live: "https://les-mentats-luxdev-hackaton-ia-2025.vercel.app/",
      github: "https://github.com/elonmelonm/les_mentats-luxdev-hackaton-ia-2025",
      category: "hackathon",
      story: "asin-luxdev-2025",
    },
    {
      name: "TheSocialNetwork",
      description: "Réseau social type Facebook (projet univ.) : posts, interactions et UI dynamique en PHP/AJAX.",
      tech: ["PHP", "AJAX"],
      github: "https://github.com/Mario-sh/TheSocialNetwork",
      category: "university",
      story: "thesocialnetwork",
    },
    {
      name: "BiblioTech",
      // TODO: ajouter le lien GitHub une fois le repo publié
      description: "Gestion de bibliothèque (emprunt, catalogue) en Laravel — projet universitaire.",
      tech: ["Laravel"],
      category: "university",
    },
    {
      name: "Sudoku",
      description: "Jeu de Sudoku en Java pour pratiquer la POO et la logique métier.",
      tech: ["Java", "POO"],
      category: "university",
    },
    {
      name: "Démineur",
      description: "Jeu du démineur en C — structures de données et gestion mémoire.",
      tech: ["C"],
      category: "university",
    },
  ],
  en: [
    {
      name: "Codex_",
      description:
        "Free, open-source platform to learn Python, C/C++ and PHP + MySQL by writing real code: step-by-step lessons, automatic checking, and everything runs in the browser thanks to WebAssembly.",
      tech: ["TypeScript", "WebAssembly", "Pyodide", "php-wasm"],
      live: "https://apprendre-codex.pages.dev/",
      github: "https://github.com/Mario-sh/codex_",
      category: "web",
      story: "codex",
    },
    {
      name: "Azɔ̀",
      description:
        "Services marketplace built for Benin (ABIFA 2026 hackathon): trilingual Fon/French/English AI assistant, deterministic talent ranking, and escrow payments released with a one-time code.",
      tech: ["Next.js", "TypeScript", "Supabase", "LLM"],
      live: "https://azo-abifa-2026.vercel.app/",
      github: "https://github.com/Mario-sh/azo-abifa-2026",
      category: "hackathon",
      story: "abifa-2026",
    },
    {
      name: "Strateek",
      description:
        "Website and AI assistant for a marketing agency: React/TS frontend plus a context-aware Groq assistant answering company questions 24/7. Client code is private.",
      tech: ["React", "TypeScript", "Groq API"],
      live: "https://strateek-digitalagency.onrender.com/",
      category: "web",
    },
    {
      name: "Academic Twins",
      description:
        "Academic tracking platform (HACKBYIFRI hackathon): React/Vite frontend and Django/DRF API with the Shadow-404 team — live demo available.",
      tech: ["React", "Vite", "Django", "DRF"],
      live: "https://academictwins.vercel.app/",
      github: "https://github.com/Mario-sh/Shadow-404_HACKBYIFRI_2026",
      category: "hackathon",
      story: "hackbyifri-2026",
    },
    {
      name: "Cécile Goudou",
      description: "Professional showcase site for a journalist: brand, career, and content — shipped to production.",
      tech: [],
      live: "https://cecilegoudou.com",
      category: "web",
    },
    {
      name: "AI Land Regulation",
      description:
        "AI-assisted land regulation app (ASIN/Luxdev hackathon): React/TS + FastAPI, built with Les Mentats under a tight deadline.",
      tech: ["React", "TypeScript", "Python", "FastAPI"],
      live: "https://les-mentats-luxdev-hackaton-ia-2025.vercel.app/",
      github: "https://github.com/elonmelonm/les_mentats-luxdev-hackaton-ia-2025",
      category: "hackathon",
      story: "asin-luxdev-2025",
    },
    {
      name: "TheSocialNetwork",
      description: "Facebook-style social network (university project): posts, interactions, and dynamic UI in PHP/AJAX.",
      tech: ["PHP", "AJAX"],
      github: "https://github.com/Mario-sh/TheSocialNetwork",
      category: "university",
      story: "thesocialnetwork",
    },
    {
      name: "BiblioTech",
      // TODO: add the GitHub link once the repo is public
      description: "Library management app (loans, catalog) in Laravel — university project.",
      tech: ["Laravel"],
      category: "university",
    },
    {
      name: "Sudoku",
      description: "Sudoku game in Java to practice OOP and game logic.",
      tech: ["Java", "OOP"],
      category: "university",
    },
    {
      name: "Minesweeper",
      description: "Minesweeper in C — data structures and memory handling.",
      tech: ["C"],
      category: "university",
    },
  ],
};
