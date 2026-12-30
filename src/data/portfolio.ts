/** Resolve public/ asset URLs cleanly under any Vite base path (root `/` in dev, `/Portfolio/` on GitHub Pages). */
export const assetUrl = (path: string) =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;

export interface ArtworkAsset {
  src: string;
  alt: string;
  credit: string;
  aspectRatio: string;
  ratioNum: number;
  isLandscape: boolean;
}

export interface ProjectItem {
  id: string;
  catalogueNumber: string;
  year: string;
  title: string;
  statement: string;
  stack?: string[];
  highlights?: string[];
  artwork: ArtworkAsset;
  reason?: string;
  githubUrl: string;
}

export interface AchievementItem {
  id: string;
  category: string;
  title: string;
  statement: string;
  issuer: string;
  issuerUrl?: string;
  year: string;
  detail: string;
  artwork: ArtworkAsset;
}

export interface SkillCategory {
  id: string;
  title: string;
  statement: string;
  skills: string[];
  artwork: ArtworkAsset;
}

export const SITE_META = {
  fullName: 'Anandvardhan Singh Chauhan',
  name: 'Anand Chauhan',
  roles: 'AI & Backend Engineer',
  heroHeading: 'A modest devotion to intelligent systems.',
  heroStatement:
    'Crafting agentic AI, MCP servers, and resilient backends with quiet rigor.',
  heroArtwork: {
    src: assetUrl('/images/napoleon.webp'),
    alt: 'Napoleon Crossing the Alps painting by Jacques-Louis David, 1801, showing Napoleon on a rearing stallion',
    credit: 'Napoleon Crossing the Alps, Jacques-Louis David, 1801',
    aspectRatio: '2000 / 2310',
    ratioNum: 0.866,
    isLandscape: false,
  } satisfies ArtworkAsset,
  navLinks: [
    { id: 'hero', label: 'Home' },
    { id: 'work', label: 'Work' },
    { id: 'about', label: 'About' },
    { id: 'achievements', label: 'Achievements' },
  ],
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'selene',
    catalogueNumber: 'PLATE I',
    year: '2026',
    title: 'Selene',
    statement:
      'A local-first security scanner that audits MCP servers for tool poisoning and unsafe permissions.',
    stack: ['Python', 'MCP Security', 'Static & Schema Audit', 'CLI'],
    highlights: [
      'Inspects MCP tool schemas and descriptions for hidden prompt-injection and tool-poisoning patterns.',
      'Flags overly broad capability grants, unsafe shell/filesystem exposure, and risky parameter surfaces locally before execution.',
      'Designed as an offline-first gate that integrates into local developer and CI workflows without sending schemas externally.',
    ],
    artwork: {
      src: assetUrl('/images/oath-of-horatii.webp'),
      alt: 'Oath of the Horatii painting by Jacques-Louis David, 1784, depicting the three Horatii brothers swearing an oath before their father holding three swords',
      credit: 'Oath of the Horatii, Jacques-Louis David, 1784',
      aspectRatio: '3 / 2',
      ratioNum: 1.5,
      isLandscape: true,
    },
    reason: 'A sworn oath, a fitting emblem for a guard.',
    githubUrl: 'https://github.com/Mr-centurion/Selene',
  },
  {
    id: 'philosophy-rag',
    catalogueNumber: 'PLATE II',
    year: '2026',
    title: 'Philosophy RAG',
    statement:
      'Ask 14 philosophers a question and get a cited answer grounded in their own texts.',
    stack: ['Python', 'Hybrid Retrieval (Dense + BM25)', 'RAG', 'Citation Grounding'],
    highlights: [
      'Combines semantic vector similarity with lexical BM25 retrieval so exact philosophical terminology and concepts stay aligned.',
      'Isolates primary-text passages across 14 philosophers so every synthesized viewpoint traces back to direct source citations.',
      'Structured retrieval pipeline separates retrieval scoring from answer synthesis for transparent evaluation.',
    ],
    artwork: {
      src: assetUrl('/images/school-of-athens.webp'),
      alt: 'The School of Athens fresco by Raphael, 1509–11, depicting classical philosophers gathered beneath vaulted arches',
      credit: 'The School of Athens, Raphael, 1509–11',
      aspectRatio: '3 / 2',
      ratioNum: 1.5,
      isLandscape: true,
    },
    reason: 'The great conversation, gathered in one hall.',
    githubUrl: 'https://github.com/Mr-centurion/philosopher-rag',
  },
  {
    id: 'claire',
    catalogueNumber: 'PLATE III',
    year: '2026',
    title: 'Claire',
    statement:
      'A voice companion that speaks Hindi, Hinglish and English.',
    stack: ['Python', 'Pipecat', 'WebRTC', 'React', 'TypeScript', 'Gemini', 'Sarvam AI'],
    highlights: [
      'Claire listens, replies aloud in Hindi, Hinglish, and English over WebRTC, and stops when you interrupt her; a safety check runs before every reply.',
      'Testing showed keyword-based crisis screening missed all five indirect test phrases, so a second language-model check was added along with explicit timeout handling when that model is too slow.',
      'Because edge cases can still slip past both checks, Claire is scoped as a conversational prototype rather than a medical or emergency tool.',
    ],
    artwork: {
      src: assetUrl('/images/luncheon-boating-party.webp'),
      alt: 'Luncheon of the Boating Party painting by Pierre-Auguste Renoir, 1881, depicting friends gathered in candid conversation beneath a striped riverside awning',
      credit: 'Luncheon of the Boating Party, Pierre-Auguste Renoir, 1881',
      aspectRatio: '3 / 2',
      ratioNum: 1.5,
      isLandscape: true,
    },
    reason: 'An unscripted gathering where voices overlap in warmth and care.',
    githubUrl: 'https://github.com/Mr-centurion/Claire',
  },
  {
    id: 'eduradar',
    catalogueNumber: 'PLATE IV',
    year: '2026',
    title: 'EduRadar',
    statement:
      'Turns a search phrase into a ranked list of people worth contacting.',
    stack: ['Python', 'Apify', 'Gemini API'],
    highlights: [
      'Takes a search phrase such as "K12 B2B Sales", finds recent LinkedIn posts on that topic through Apify, and collects everyone who commented.',
      'Removes duplicate commenters while keeping a full provenance trace from each person back to the original LinkedIn post they commented on.',
      'Uses Gemini with a custom school-ecosystem outreach rubric to rank commenters—scoring profiles without headlines from their comment text (marked low-confidence)—and exports results as CSV or JSON.',
    ],
    artwork: {
      src: assetUrl('/images/bell-rock-lighthouse.webp'),
      alt: 'Bell Rock Lighthouse watercolour by J. M. W. Turner, 1819, depicting a luminous coastal beacon rising from dark North Sea waves beside a sailing vessel',
      credit: 'Bell Rock Lighthouse, J. M. W. Turner, 1819',
      aspectRatio: '3 / 2',
      ratioNum: 1.5,
      isLandscape: true,
    },
    reason: 'A coastal beacon isolating signals worth reaching in open waters.',
    githubUrl: 'https://github.com/Mr-centurion/EduRadar',
  },
];

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'ach-1',
    category: 'Competitive Coding',
    title: 'LeetCode Record',
    statement:
      '374+ Data Structures and Algorithms problems solved on LeetCode, including 63 Hard.',
    issuer: 'View LeetCode profile',
    issuerUrl: 'https://leetcode.com/u/YcFlkZSGio/',
    year: '374+ Solved',
    detail: '374+ Problems · 63 Hard · Daily DSA Practice',
    artwork: {
      src: assetUrl('/images/breezing-up.webp'),
      alt: 'Breezing Up (A Fair Wind) painting by Winslow Homer, 1876',
      credit: 'Breezing Up (A Fair Wind), Winslow Homer, 1876',
      aspectRatio: '3 / 2',
      ratioNum: 1.5,
      isLandscape: true,
    },
  },
  {
    id: 'ach-2',
    category: 'Rated Contests',
    title: 'CodeChef 1609',
    statement:
      'CodeChef rating 1609, highest 1634, across 11 rated contests.',
    issuer: 'CodeChef Competitive Contests',
    year: '11 Rated Contests',
    detail: 'Current Rating 1609 · Highest Rating 1634',
    artwork: {
      src: assetUrl('/images/breezing-up.webp'),
      alt: 'Breezing Up (A Fair Wind) painting by Winslow Homer, 1876',
      credit: 'Breezing Up (A Fair Wind), Winslow Homer, 1876',
      aspectRatio: '3 / 2',
      ratioNum: 1.5,
      isLandscape: true,
    },
  },
];

export const ABOUT_CONTENT = {
  curatorLines: [
    'I am a final-year CS student at Bennett University building AI systems and the backend services behind them.',
    'My current work includes Selene for MCP server security, Philosophy RAG, Claire, and EduRadar,',
    'while practising Data Structures and Algorithms daily on LeetCode.',
  ],
  note:
    'B.Tech in Computer Science Engineering, Bennett University, expected 2027, CGPA 7.75.',
};

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'languages',
    title: 'Languages',
    statement:
      'Typing backend services, systems modules, and web interfaces cleanly across core languages.',
    skills: ['Python', 'C++', 'SQL', 'JavaScript', 'HTML', 'CSS'],
    artwork: {
      src: assetUrl('/images/starry-night.webp'),
      alt: 'The Starry Night painting by Vincent van Gogh, 1889, showing swirling cobalt-blue night skies, glowing stars, a crescent moon, and a cypress tree above a quiet village',
      credit: 'The Starry Night, Vincent van Gogh, 1889',
      aspectRatio: '3 / 2',
      ratioNum: 1.5,
      isLandscape: true,
    },
  },
  {
    id: 'ai-ml',
    title: 'AI & Retrieval',
    statement:
      'Isolating hybrid retrieval variables, observability traces, and MCP security checks under direct observation.',
    skills: [
      'RAG',
      'hybrid retrieval (dense + BM25)',
      'MCP servers',
      'AI security',
      'LLM evals',
      'LangGraph',
      'LangSmith',
      'AI system design',
      'PyTorch',
      'Scikit-learn',
      'NLP',
    ],
    artwork: {
      src: assetUrl('/images/venice-madonna-della-salute.webp'),
      alt: 'Venice, from the Porch of Madonna della Salute painting by J. M. W. Turner, c. 1835, showing the sunlit Grand Canal, decorated boats, St. Mark’s Campanile, and the steps of Santa Maria della Salute',
      credit: 'Venice, from the Porch of Madonna della Salute, J. M. W. Turner, c. 1835',
      aspectRatio: '3 / 2',
      ratioNum: 1.5,
      isLandscape: true,
    },
  },
  {
    id: 'backend',
    title: 'Backend Architecture',
    statement:
      'Mapping typed API contracts, validation layers, and clean service boundaries before scaling.',
    skills: ['FastAPI', 'REST APIs', 'Node.js', 'Pydantic', 'system design'],
    artwork: {
      src: assetUrl('/images/udaipur-island-palace.webp'),
      alt: 'Island Palaces in Udaipur woodblock print by Hiroshi Yoshida, 1932, depicting marble palaces reflected across calm Lake Pichola',
      credit: 'Island Palaces in Udaipur, Hiroshi Yoshida, 1932',
      aspectRatio: '3 / 2',
      ratioNum: 1.5,
      isLandscape: true,
    },
  },
  {
    id: 'databases',
    title: 'Data Stores',
    statement:
      'Indexing relational tables, ORM schemas, and embedded vector collections for reliable lookup.',
    skills: ['PostgreSQL', 'SQLAlchemy', 'DBMS'],
    artwork: {
      src: assetUrl('/images/water-lilies-bridge.webp'),
      alt: 'The Japanese Footbridge (Water Lilies and Japanese Bridge) painting by Claude Monet, 1899, showing an arched green bridge spanning a lily-covered pond at Giverny',
      credit: 'Water Lilies and Japanese Bridge (The Japanese Footbridge), Claude Monet, 1899',
      aspectRatio: '3 / 2',
      ratioNum: 1.5,
      isLandscape: true,
    },
  },
  {
    id: 'devops',
    title: 'Infrastructure',
    statement:
      'Packaging reproducible container builds so services run consistently anywhere.',
    skills: ['Docker'],
    artwork: {
      src: assetUrl('/images/gare-saint-lazare.webp'),
      alt: 'The Gare Saint-Lazare painting by Claude Monet, 1877',
      credit: 'The Gare Saint-Lazare, Claude Monet, 1877',
      aspectRatio: '3 / 2',
      ratioNum: 1.5,
      isLandscape: true,
    },
  },
];

export const CONTACT_INFO = {
  statement: 'Something in mind? Let’s exchange a few words.',
  email: 'anandvschauhan@gmail.com',
  github: 'https://github.com/Mr-centurion',
  leetcode: 'https://leetcode.com/u/YcFlkZSGio/',
  linkedin: '',
  resumeUrl: assetUrl('/resume.pdf'),
  resumeFileName: 'Anandvardhan_Singh_Chauhan_Resume.pdf',
  location: 'B.Tech in Computer Science Engineering · Bennett University',
};

export const SECTION_ARTWORKS = {
  opening: {
    src: assetUrl('/images/ulysses-polyphemus.webp'),
    alt: 'Ulysses Deriding Polyphemus painting by J. M. W. Turner, 1829, showing a golden sunrise behind Ulysses’s galley sailing past a rocky headland',
    credit: 'Ulysses Deriding Polyphemus, J. M. W. Turner, 1829',
    aspectRatio: '3 / 2',
    ratioNum: 1.5,
    isLandscape: true,
  } satisfies ArtworkAsset,
  about: {
    src: assetUrl('/images/curator-portrait.jpg'),
    alt: 'Portrait of Anandvardhan Singh Chauhan, Curator',
    credit: 'Anandvardhan Singh Chauhan — Curator',
    aspectRatio: '3 / 4',
    ratioNum: 0.75,
    isLandscape: false,
  } satisfies ArtworkAsset,
  contact: {
    src: assetUrl('/images/creation-of-adam-hands.webp'),
    alt: 'Detail of The Creation of Adam fresco by Michelangelo, c. 1512, showing the outstretched hands of God and Adam nearly touching',
    credit: 'The Creation of Adam (detail), Michelangelo, c. 1512',
    aspectRatio: '3 / 2',
    ratioNum: 1.5,
    isLandscape: true,
  } satisfies ArtworkAsset,
};
