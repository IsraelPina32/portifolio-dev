export type Lang = "pt" | "en";

const pt = {
  langToggle: { label: "Idioma", pt: "Português (Brasil)", en: "Inglês" },
  hero: {
    role: "Full Stack Developer",
    location: "Belém, PA",
    viewProjects: "Ver Projetos",
    email: "Enviar e-mail",
  },
  about: {
    title: "Sobre",
    p1: "Engenheiro de Software Fullstack focado na convergência entre alta performance e design sofisticado. Especialista em arquitetar ecossistemas digitais escaláveis, transformando requisitos complexos em aplicações robustas e intuitivas.",
    p2Before: "Atualmente, impulsiono a inovação na",
    p2After:
      ", orquestrando soluções que unem engenharia de precisão a uma estética refinada, garantindo excelência técnica e impacto real no usuário final.",
    stack: "Tech Stack: React, Node.js, TypeScript, Java, AWS, Docker, UI/UX Design.",
  },
  technologies: {
    title: "Tecnologias",
    categories: {
      Frontend: "Frontend",
      Language: "Linguagem",
      Backend: "Backend",
      Database: "Banco de Dados",
      DevOps: "DevOps",
      Cloud: "Cloud",
    },
  },
  projects: {
    title: "Projetos Selecionados",
    subtitle:
      "Explore uma coleção de aplicações desenvolvidas com foco em performance e experiência do usuário.",
    categories: {
      all: "Todos",
      "Full Stack": "Full Stack",
      Frontend: "Frontend",
      Backend: "Backend",
      Outros: "Outros",
    },
    empty: "Nenhum projeto encontrado nesta categoria.",
    code: "Código",
    demo: "Demo",
    allRepos: "Ver repositório completo no GitHub",
    items: {
      1: {
        title: "Sistema de Notas",
        description: "Plataforma completa para gestão de conhecimento e anotações rápidas.",
      },
      2: {
        title: "Beasts Mini Game 3D",
        description:
          "Jogo educativo em 3D para o Museu Emílio Goeldi, em que crianças exploram criaturas pré-históricas brasileiras, como o Smilodon e o Megatherium, em modelos 3D interativos.",
      },
      3: {
        title: "Pokedex",
        description:
          "Interface interativa com foco em UX avançada, utilizando design Glassmorphism e animações fluidas. Implementa o consumo de API REST (PokéAPI) com lógica otimizada de Hooks para gerenciamento de estados e renderização dinâmica de dados.",
      },
      4: {
        title: "Movie Prime Pro",
        description:
          "Arquitetura Monorepo desenvolvida para aprofundamento em sistemas Back-end escaláveis, segurança de rotas e princípios de UX. O foco foi garantir uma experiência fluida para o usuário enquanto aplicava camadas de proteção de dados no lado do servidor.",
      },
    } as Record<number, { title: string; description: string }>,
  },
  experience: {
    title: "Experiência",
    team: "Participantes",
    items: [
      {
        company: "Nord Dev",
        role: "Full Stack Developer",
        location: "Fortaleza, Ceará",
        description:
          "Desenvolvendo aplicações full-stack de alta performance, com foco em arquitetura escalável, experiência do usuário e melhores práticas de desenvolvimento.",
        technologies: ["React", "TypeScript", "Next.js", "Tailwind", "Express.js", "SQL", "Python", "Docker"],
      },
      {
        company: "Landing Page Advocacia",
        role: "Desenvolvimento Web & Hospedagem",
        location: "Projeto Freelance",
        description:
          "Desenvolvimento e entrega de landing page profissional para escritório de advocacia, incluindo hospedagem e manutenção contínua.",
        technologies: ["HTML", "CSS", "JavaScript", "Hospedagem Hostinger"],
      },
      {
        company: "Beasts Mini Game 3D",
        role: "Mini Jogo 3D Interativo & Artigo Web Media",
        location: "Museu Emílio Goeldi • 1º lugar na Web Media, Rio de Janeiro",
        description:
          "Criação do Beasts, um mini jogo 3D interativo para o Museu Emílio Goeldi, em que crianças exploram criaturas pré-históricas brasileiras. O projeto concorreu e conquistou o 1º lugar na Web Media, no Rio de Janeiro, com artigo técnico publicado. O layout foi criado no Figma e o 3D, desenvolvido com Three.js.",
        technologies: ["JavaScript", "React", "Three.js", "React Three Fiber", "Figma"],
        team: ["Israel Pina", "Amanda Meneghini"],
        award: "1º lugar • Web Media",
      },
      {
        company: "Amazônia IA",
        role: "Machine Learning & Desenvolvimento Full Stack",
        location: "Projeto de IA • Amazônia Legal",
        description:
          "Aplicação web que compara imagens de satélite (NASA GIBS / Sentinel-2) para detectar mudanças na vegetação e prevê o risco de desmatamento, garimpo e queimadas para os próximos 6 meses em 168 mil células de 5 km de toda a Amazônia. Modelos de rede neural (MLP) e LightGBM treinados com alertas do DETER/INPE, com validação temporal rigorosa, e um assistente com Gemini que explica os resultados.",
        technologies: ["Python", "Flask", "PyTorch", "LightGBM", "scikit-learn", "OpenCV", "Rasterio", "SQLite", "Gemini API"],
      },
    ],
  },
  contact: {
    title: "Contato",
    text: "Interessado em colaborar ou discutir um projeto? Entre em contato.",
  },
  footer: {
    rights: "Todos os direitos reservados.",
    tagline: "Desenvolvido com elegância e atenção aos detalhes",
    modelCredit: "Modelo 3D da seção inicial:",
    by: "por Alexander Antipov, licença",
    modified: "(modificado: texturas removidas, cabelo e efeito de holograma adicionados).",
  },
  notFound: {
    routeBefore: "A rota",
    routeAfter: "não existe nesta realidade.",
    back: "Retornar à Base",
  },
};

export type Translations = typeof pt;

const en: Translations = {
  langToggle: { label: "Language", pt: "Portuguese (Brazil)", en: "English" },
  hero: {
    role: "Full Stack Developer",
    location: "Belém, Brazil",
    viewProjects: "View Projects",
    email: "Send email",
  },
  about: {
    title: "About",
    p1: "Full Stack Software Engineer focused on the convergence of high performance and sophisticated design. I specialize in architecting scalable digital ecosystems, turning complex requirements into robust, intuitive applications.",
    p2Before: "I currently drive innovation at",
    p2After:
      ", orchestrating solutions that combine precision engineering with refined aesthetics, ensuring technical excellence and real impact for end users.",
    stack: "Tech Stack: React, Node.js, TypeScript, Java, AWS, Docker, UI/UX Design.",
  },
  technologies: {
    title: "Technologies",
    categories: {
      Frontend: "Frontend",
      Language: "Language",
      Backend: "Backend",
      Database: "Database",
      DevOps: "DevOps",
      Cloud: "Cloud",
    },
  },
  projects: {
    title: "Selected Projects",
    subtitle: "Explore a collection of applications built with a focus on performance and user experience.",
    categories: {
      all: "All",
      "Full Stack": "Full Stack",
      Frontend: "Frontend",
      Backend: "Backend",
      Outros: "Other",
    },
    empty: "No projects found in this category.",
    code: "Code",
    demo: "Demo",
    allRepos: "View all repositories on GitHub",
    items: {
      1: {
        title: "Notes System",
        description: "A complete platform for knowledge management and quick notes.",
      },
      2: {
        title: "Beasts Mini Game 3D",
        description:
          "An educational 3D game for the Emílio Goeldi Museum where children explore prehistoric Brazilian creatures, such as the Smilodon and the Megatherium, through interactive 3D models.",
      },
      3: {
        title: "Pokedex",
        description:
          "Interactive interface focused on advanced UX, with Glassmorphism design and fluid animations. It consumes a REST API (PokéAPI) with optimized Hooks logic for state management and dynamic data rendering.",
      },
      4: {
        title: "Movie Prime Pro",
        description:
          "Monorepo architecture built to deepen my knowledge of scalable back-end systems, route security and UX principles. The focus was a smooth user experience while applying server-side data protection layers.",
      },
    },
  },
  experience: {
    title: "Experience",
    team: "Team",
    items: [
      {
        company: "Nord Dev",
        role: "Full Stack Developer",
        location: "Fortaleza, Ceará, Brazil",
        description:
          "Building high-performance full-stack applications with a focus on scalable architecture, user experience and development best practices.",
        technologies: ["React", "TypeScript", "Next.js", "Tailwind", "Express.js", "SQL", "Python", "Docker"],
      },
      {
        company: "Law Firm Landing Page",
        role: "Web Development & Hosting",
        location: "Freelance Project",
        description:
          "Designed and delivered a professional landing page for a law firm, including hosting and ongoing maintenance.",
        technologies: ["HTML", "CSS", "JavaScript", "Hostinger Hosting"],
      },
      {
        company: "Beasts Mini Game 3D",
        role: "Interactive 3D Mini Game & Web Media Article",
        location: "Emílio Goeldi Museum • 1st place at Web Media, Rio de Janeiro",
        description:
          "Built Beasts, an interactive 3D mini game for the Emílio Goeldi Museum where children explore prehistoric Brazilian creatures. The project competed and won 1st place at Web Media in Rio de Janeiro, with a published technical article. The layout was designed in Figma and the 3D was built with Three.js.",
        technologies: ["JavaScript", "React", "Three.js", "React Three Fiber", "Figma"],
        team: ["Israel Pina", "Amanda Meneghini"],
        award: "1st place • Web Media",
      },
      {
        company: "Amazônia IA",
        role: "Machine Learning & Full Stack Development",
        location: "AI Project • Brazilian Legal Amazon",
        description:
          "Web application that compares satellite imagery (NASA GIBS / Sentinel-2) to detect vegetation changes and predicts the risk of deforestation, illegal mining and wildfires for the next 6 months across 168,000 5 km cells covering the entire Amazon. Neural network (MLP) and LightGBM models trained on DETER/INPE alerts with rigorous temporal validation, plus a Gemini assistant that explains the results.",
        technologies: ["Python", "Flask", "PyTorch", "LightGBM", "scikit-learn", "OpenCV", "Rasterio", "SQLite", "Gemini API"],
      },
    ],
  },
  contact: {
    title: "Contact",
    text: "Interested in collaborating or discussing a project? Get in touch.",
  },
  footer: {
    rights: "All rights reserved.",
    tagline: "Crafted with elegance and attention to detail",
    modelCredit: "3D model in the opening section:",
    by: "by Alexander Antipov, licensed under",
    modified: "(modified: textures removed, hair and hologram effect added).",
  },
  notFound: {
    routeBefore: "The route",
    routeAfter: "does not exist in this reality.",
    back: "Return to Base",
  },
};

export const translations: Record<Lang, Translations> = { pt, en };
