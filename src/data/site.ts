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
    // Placeholder file until the owner supplies a version without a phone number.
    resume: "/resume.pdf",
  },
} as const;

export interface ProofStat {
  value: string;
  label: string;
  source: string; // where the number comes from; shown on hover and checked in CI
}

// Exactly four stats (ProofStrip). Sources must be public pages; the resume PDF is private.
export const proofStrip: [ProofStat, ProofStat, ProofStat, ProofStat] = [
  {
    value: "Rank 108",
    label: "Silver Medal, HackerRank Orchestrate, Sept 2026",
    source: "https://github.com/Yogendergodara/buy-or-wait-financial-agent",
  },
  {
    value: "7",
    label: "AI/ML projects on GitHub",
    // The seven projects are listed with their repos in CONTENT.md §3.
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

export const writing = {
  title: "Fixing a Leaked Key Without Breaking the Company",
  summary: "How BreachPath uses FalkorDB, max-flow and sandbox verification.",
  // Links to the post in the BreachPath repo until it is published elsewhere (CONTENT.md §7).
  url: "https://github.com/Yogendergodara/breachpath/blob/main/docs/blog.md",
} as const;
