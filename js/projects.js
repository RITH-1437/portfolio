/* =============================================================
   PROJECT CATALOG — hand-written details for the GitHub cards
   -------------------------------------------------------------
   Key = GitHub repo name in lower case. Every field is optional;
   whatever is missing comes from the repo itself (repos-data.js,
   refreshed live from the GitHub API).

     title, description, tech   card text (default: repo name / description / topics)
     type                       filter group, one of TYPES below
     icon                       Font Awesome icon for the generated cover
     image                      screenshot; without one the card gets a generated cover
     live                       live URL that replaces the repo's "Website" field
     caseStudy                  link to a case-study page

   Used by script.js in the browser and by scripts/sync-github.js.
   ============================================================= */
window.PROJECT_CATALOG = {
  /* Filter chips, in display order */
  types: [
    ['web',      'Web apps'],
    ['game',     'Games'],
    ['learn',    'Learning'],
    ['ai',       'AI & bots'],
    ['creative', 'Creative'],
    ['tool',     'Dev tools'],
  ],

  /* First cards of the grid, in this order. The first one is the wide spotlight card. */
  featured: [
    'high-school-math', 'gokh', 'bloombrigade', 'fort-conquer-game',
    'motion-lab', 'rin-nairith-services', 'zeroping',
  ],

  /* Never shown as cards: this site, the profile README, lab and sample repos */
  hidden: [
    'portfolio', 'protfolio_professional_done', 'rith-1437', 'cc-gic-e20221557',
    'cicd-node-app', 'bot-services', 'trading-discipline',
  ],

  repos: {
    /* ── Written as full cards in index.html (type / live are still read from here) ── */
    'rin-nairith-services': { type: 'web',  live: 'https://2brothers-services.vercel.app/' },
    'gokh':                 { type: 'web',  live: 'https://gokh.vercel.app/' },
    'devscore-ai':          { type: 'ai' },
    'zeroping':             { type: 'tool' },
    'prompthub':            { type: 'ai' },
    'todo_app':             { type: 'web' },
    'coffee_aroma_spring':  { type: 'web' },
    'cpu-scheduling':       { type: 'learn', live: 'https://rith-1437.github.io/cpu-scheduling/' },
    'file_extension':       { type: 'tool' },

    /* ── Learning ── */
    'high-school-math': {
      type: 'learn',
      title: 'High School Math – Digital Textbook',
      description: 'Free English & Khmer math textbook for Cambodian Grades 7–12, with 264 formulas, step-by-step worked examples, a 2D/3D Shape Lab, and Diploma & BacII exam practice.',
      tech: ['React', 'TypeScript', 'Vite', 'KaTeX', 'Vitest', 'Playwright', 'Khmer / English'],
      image: 'images/projects/high-school-math.webp',
      live: 'https://math-high-school.vercel.app/',
      caseStudy: 'projects/high-school-math.html',
    },
    'microsoft-office-learning': {
      type: 'learn',
      title: 'Office Academy – Word & Excel',
      tech: ['TypeScript', '38 lessons', '110 questions', 'Practice labs'],
      image: 'images/projects/office-academy.webp',
    },
    'typing_master': {
      type: 'learn',
      title: 'Typing Master',
      description: 'Typing practice in the browser to build speed and accuracy.',
      tech: ['HTML', 'CSS', 'JavaScript'],
      image: 'images/typing-master.jpg',
    },

    /* ── Games ── */
    'bloombrigade': {
      type: 'game',
      title: 'Bloom Brigade',
      description: 'Original garden lane-defense game: plant sprouts across five lanes, collect dew, and beat the Mire Monarch over 18 stages. Installable and works offline.',
      tech: ['JavaScript', 'PWA', 'Offline play', 'No build step'],
      image: 'images/projects/bloom-brigade.webp',
    },
    'fort-conquer-game': {
      type: 'game',
      title: 'Fort Conquer',
      description: 'Five-lane monster strategy game: summon beasts, fuse hybrids in the Monster Lab, and break the enemy fort before it breaks yours.',
      tech: ['TypeScript', 'Phaser 3', 'Vite', 'Supabase', 'Vercel'],
      image: 'images/projects/fort-conquer.webp',
    },
    'angrybird': {
      type: 'game',
      title: 'Feather Fury',
      description: 'Slingshot physics game with 12 campaign stages, a new daily fort, and a level builder that shares your stages as a link.',
      tech: ['HTML5 Canvas', 'JavaScript', 'Matter.js', 'Level builder'],
      image: 'images/projects/feather-fury.webp',
    },
    'python-game': {
      type: 'game',
      title: '2048 – Browser & Python',
      description: '2048 three ways: in the browser, in the terminal, and as a pygame window. The browser version has undo and a local leaderboard.',
      tech: ['Python', 'pygame', 'JavaScript'],
      image: 'images/projects/game-2048.webp',
      live: 'https://rith-1437.github.io/python-game/',
    },
    'chess-with-ai': {
      type: 'game',
      title: 'Chess with AI',
      tech: ['JavaScript', 'HTML/CSS', 'AI opponent'],
      image: 'images/projects/chess-with-ai.webp',
      live: 'https://rith-1437.github.io/chess-with-ai/chess/',
    },

    /* ── AI & bots ── */
    't3': {
      type: 'ai',
      icon: 'fa-brain',
      title: 'T3 – AI Agent Command Center',
      description: 'Local-first command center that runs Claude Code, Antigravity and OpenCode side by side, with parallel clones and one shared memory.',
      tech: ['JavaScript', 'Node.js', 'SQLite', 'CLI agents'],
    },
    'omni-academic-telegram-agent': {
      type: 'ai',
      icon: 'fa-graduation-cap',
      title: 'Omni Academic – Telegram Bot',
      tech: ['Python', 'Telegram Bot API', 'LLM'],
    },
    'botinfo': {
      type: 'ai',
      icon: 'fa-robot',
      title: 'UserInfoBot – Telegram Bot',
      description: 'Telegram bot that shows the account details Telegram shares about you. Runs on serverless webhooks, with no polling.',
      tech: ['TypeScript', 'Next.js', 'Webhooks', 'Vercel'],
    },

    /* ── Creative ── */
    'motion-lab': {
      type: 'creative',
      title: 'Motion Lab',
      tech: ['Next.js', 'Three.js', 'React Three Fiber', 'GSAP', 'Framer Motion'],
      image: 'images/projects/motion-lab.webp',
    },
    'anime-verse': {
      type: 'creative',
      title: 'Anime Verse – Universe Hub',
      description: 'One portal to my interactive anime encyclopedias, with search across characters, powers and timelines.',
      tech: ['JavaScript', 'HTML/CSS', 'GitHub Pages'],
      image: 'images/projects/anime-verse.webp',
      live: 'https://rith-1437.github.io/anime-verse/',
    },
    'naruto-verse': {
      type: 'creative',
      title: 'Naruto Verse',
      description: 'Interactive encyclopedia of shinobi, clans, tailed beasts and jutsu, with a lineage scroll and a full timeline.',
      tech: ['JavaScript', 'HTML/CSS', 'GitHub Pages'],
      image: 'images/projects/naruto-verse.webp',
    },
    'solo-leveling-verse': {
      type: 'creative',
      title: 'Solo Leveling Verse',
      description: 'Hunter and Monarch archive with shadows, gates, weapons and a relationship network.',
      tech: ['JavaScript', 'HTML/CSS', 'GitHub Pages'],
      image: 'images/projects/solo-verse.webp',
    },
    'jujutsu-kaisen-verse': {
      type: 'creative',
      title: 'Jujutsu Kaisen Verse',
      description: 'Encyclopedia of sorcerers, curses, techniques and domains. Spoiler-safe by default, with a manga switch.',
      tech: ['JavaScript', 'HTML/CSS', 'GitHub Pages'],
      image: 'images/projects/jujutsu-verse.webp',
      live: 'https://rith-1437.github.io/jujutsu-kaisen-verse/',
    },
    'mashle-verse': {
      type: 'creative',
      title: 'Mashle Verse',
      description: 'Encyclopedia of the Mashle world: students, Divine Visionaries, magic and marks.',
      tech: ['JavaScript', 'HTML/CSS', 'GitHub Pages'],
      image: 'images/projects/mashle-verse.webp',
      live: 'https://rith-1437.github.io/mashle-verse/',
    },
    'black-clover-verse': {
      type: 'creative',
      icon: 'fa-clover',
      title: 'Black Clover Verse',
      description: 'Fan encyclopedia of characters, grimoires and Magic Knight squads.',
      tech: ['JavaScript', 'HTML/CSS'],
    },

    /* ── Web apps ── */
    'donow': {
      type: 'web',
      icon: 'fa-list-check',
      title: 'DoNow – Task Management',
      description: 'Project and task manager on Spring Boot microservices: Kanban boards, Google sign-in, and live notifications.',
      tech: ['Java 21', 'Spring Boot', 'Spring Cloud Gateway', 'Vue 3', 'MySQL'],
    },
    'riel-flow': {
      type: 'web',
      icon: 'fa-money-bill-transfer',
      title: 'Riel Flow – Salary & Expenses',
      description: 'Self-hosted salary and expense tracker in USD and KHR, with payday budgets and Sankey money-flow charts.',
      tech: ['Vue 3', 'Fastify', 'SQLite', 'ECharts', 'Docker'],
    },
    'twintech': {
      type: 'web',
      icon: 'fa-computer',
      title: 'TwinTech – Computer Inventory',
      tech: ['React', 'TypeScript', 'Laravel', 'PostgreSQL', 'Docker'],
    },
    'ccop': {
      type: 'web',
      icon: 'fa-briefcase',
      title: 'CCOP – Career Opportunities',
      tech: ['React 19', 'TypeScript', 'Laravel', 'PostgreSQL'],
    },
    'educore': {
      type: 'web',
      icon: 'fa-building-columns',
      title: 'EduCore – University Platform',
      tech: ['Laravel', 'Vue.js', 'PostgreSQL', 'Redis', 'Docker'],
    },
    'future-home': {
      type: 'web',
      icon: 'fa-house',
      title: 'Future Home – Real Estate',
      description: 'Real estate platform where buyers customise a house, see the price update live, and pay in full or by installments.',
      tech: ['Vue 3', 'TypeScript', 'Pinia', 'Java', 'Tailwind CSS'],
    },
    'valor': {
      type: 'web',
      icon: 'fa-shirt',
      title: 'VALOR – Men’s Fashion Store',
      tech: ['Flutter', 'Dart', 'Laravel', 'AI'],
    },
    'notes-app': {
      type: 'web',
      icon: 'fa-note-sticky',
      title: 'Notes App',
      tech: ['ASP.NET Core', 'Vue 3', 'TypeScript', 'SQL Server'],
    },
    'ecommerce-project-vue': {
      type: 'web',
      title: 'E-commerce – Vue & Spring Boot',
      tech: ['Vue', 'Spring Boot'],
      image: 'images/ecommerce-vue.jpg',
    },
    'terrain-rental': {
      type: 'web',
      icon: 'fa-map-location-dot',
      title: 'Terrain Rental',
      tech: ['Java', 'Spring Boot', 'MySQL', 'JPA'],
    },

    /* ── Dev tools ── */
    'rithhub': {
      type: 'tool',
      title: 'RithHub – Project Dashboard',
      tech: ['JavaScript', 'HTML/CSS', 'GitHub API'],
      image: 'images/projects/rithhub.webp',
      live: 'https://rith-1437.github.io/RithHub/',
    },
  },
};
