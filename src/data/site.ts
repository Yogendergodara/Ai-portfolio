// Site-wide text and links. Everything here comes from docs/CONTENT.md §1–§2 and §7.
// No phone number on the site. Email is shown as a mailto link only.

export const site = {
  url: "https://yogendergodara.vercel.app",
  name: "Yogender Godara",
  jobTitle: "AI Engineer",
  title: "AI Engineer · Agentic AI · Multi-Agent Systems · RAG",
  // Shown in the hero; wording from CONTENT.md §1.
  pitch:
    "I build AI agents where code owns every number and the LLM explains it, with tests and evaluators to prove it.",
  status: "Open to AI Engineer roles",
  description:
    "Portfolio of Yogender Godara, AI Engineer: agentic AI, multi-agent systems and RAG, with real projects and sourced results.",
  email: "godarayogender362@gmail.com",
  links: {
    github: "https://github.com/Yogendergodara",
    linkedin: "https://www.linkedin.com/in/yogendergodara/",
    leetcode: "https://leetcode.com/u/godarayogender362/",
    geeksforgeeks: "https://www.geeksforgeeks.org/profile/godarayog09gv/",
    // Source code of this site.
    source: "https://github.com/Yogendergodara/Ai-portfolio",
    // Placeholder file until the owner supplies a version without a phone number (see `resumeReady`).
    resume: "/resume.pdf",
  },
} as const;

// TODO (TASK 2.12): set to true once public/resume.pdf is the real, phone-free resume. Until then no page shows a
// Resume button. When true it appears in the top bar only.
export const resumeReady: boolean = false;

export interface ProofStat {
  value: string;
  label: string;
  source: string; // where the number comes from; shown on hover and checked in CI
}

// Exactly three stats (ProofStrip; the medal has its own hero tile). Sources must be public pages: the resume
// PDF is private.
export const proofStrip: [ProofStat, ProofStat, ProofStat] = [
  {
    value: "8",
    label: "AI/ML projects on GitHub",
    // The eight projects are listed with their repos in CONTENT.md §3.
    source: "https://github.com/Yogendergodara/Ai-portfolio/blob/main/docs/CONTENT.md#3-projects",
  },
  {
    value: "SDE-1",
    label: "miniOrange, building agentic AI",
    source: "https://www.linkedin.com/in/yogendergodara/",
  },
  {
    value: "400+",
    label: "DSA problems solved",
    source: "https://leetcode.com/u/godarayogender362/",
  },
];

// Hero tile 4.
export const medal = {
  title: "Silver Medal",
  rankLabel: "Rank",
  rank: "108",
  event: "HackerRank Orchestrate, Sept 2026",
  source: "https://github.com/Yogendergodara/buy-or-wait-financial-agent",
} as const;

// Text of the hero tiles (DESIGN §6.4).
export const bento = {
  label: "Overview",
  status: "Status",
  globe: "Based in India",
  globeAlt: "Globe with India marked",
  award: "Award",
  radar: "Project areas",
  radarCaption: "Projects per area",
  stack: "Stack",
  clockFallback: "IST (UTC+5:30)",
  clockSuffix: "IST",
} as const;

// Radar axes, clockwise from the top. The key is what a project lists under `areas`.
export const radarAreas = [
  { id: "evals", label: "Evals & grounding" },
  { id: "agents", label: "Agents" },
  { id: "ml", label: "ML" },
  { id: "cv", label: "CV" },
  { id: "mlops", label: "MLOps" },
] as const;

export const writing = {
  title: "Fixing a Leaked Key Without Breaking the Company",
  summary: "How BreachPath uses FalkorDB, max-flow and sandbox verification.",
  // Links to the post in the BreachPath repo until it is published elsewhere (CONTENT.md §7).
  url: "https://github.com/Yogendergodara/breachpath/blob/main/docs/blog.md",
} as const;

// Short text of the page itself: navigation, section headings, buttons. Components hold no copy of their own.
export const ui = {
  skip: "Skip to content",
  monogram: "YG.",
  navLabel: "Main",
  // The floating pill at the bottom. `id` is the section it points to; "" is the top of the home page.
  nav: [
    { label: "Home", id: "" },
    { label: "Projects", id: "projects" },
    { label: "Experience", id: "experience" },
    { label: "Contact", id: "contact" },
  ],
  resume: "Resume",
  pauseMotion: "Pause motion",
  playMotion: "Play motion",
  viewProjects: "View projects",
  caseStudy: "Case study",
  github: "GitHub",
  linkedin: "LinkedIn",
  email: "Email",
  emailMe: "Email me",
  copyEmail: "Copy email",
  copied: "Email copied",
  copyFailed: "Could not copy. Select the address above.",
  readPost: "Read the post",
  usedIn: "used in {n} project",
  present: "Present",
  source: "Source",
  proofLabel: "Highlights",
  moreProjects: "More projects",
  viewLabel: "Project view",
  viewBento: "Bento",
  viewList: "List",
  // The pill that follows the pointer over a project.
  cursor: "View case study · GitHub",
  cursorNoRepo: "View case study",
} as const;

// Hero tiles that open something (DESIGN §6.4).
export const tileLinks = {
  status: { href: "#contact", label: "Go to contact" },
  medal: { href: "#achievements", label: "Go to achievements" },
  terminal: {
    href: "/projects/campaign-budget-agent",
    label: "Campaign Budget Agent: case study",
  },
  radar: { href: "#projects", label: "Go to projects" },
  stack: { href: "#skills", label: "Go to skills" },
} as const;

// The stages the neural field settles into behind the name: the labels of the Campaign Budget Agent's own diagram
// (src/content/projects/campaign-budget-agent/diagram.json).
export const agentFlow = ["Evidence store", "Decision engine", "Independent evaluator"] as const;

// Rotating role line under the name (DESIGN §9.1: exactly four).
export const roles: [string, string, string, string] = ["agents", "RAG", "LLM evaluation", "MLOps"];

export const sections = {
  projects: {
    title: "Things I've built",
    intro: "Agents, evaluators and ML systems, each with real results.",
  },
  experience: { title: "Where I work" },
  skills: { title: "What I work with" },
  achievements: { title: "Achievements" },
  writing: { title: "Writing" },
  contact: { title: "Let's build something reliable with AI." },
} as const;

// Case-study pages (LLD §6) and the 404 page.
export const caseStudy = {
  back: "All projects",
  toc: "On this page",
  tldr: "TL;DR",
  role: "Role",
  keyNumbers: "Key numbers",
  stack: "Stack",
  blog: "Blog post",
  demo: "Demo",
  fullDiagram: "Open the full-size diagram",
  why: "Why",
  tradeoff: "Trade-off",
  metric: "Metric",
  value: "Value",
  source: "Source",
  readme: "README",
  repo: "Repository",
  next: "Next project",
  fullSize: "Full size",
  headings: {
    architecture: "Architecture",
    problem: "The problem",
    whyHard: "Why it's hard",
    decisions: "Key decisions",
    results: "Results",
    screenshots: "See it working",
    stack: "Tech stack",
    limitations: "What I'd improve",
    details: "Details",
    credits: "Credits",
  },
} as const;

export const notFound = {
  title: "Page not found",
  description: "This address does not lead to a page on this site.",
  projects: "See the projects",
  home: "Go to the home page",
} as const;
