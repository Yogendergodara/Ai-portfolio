// Terminal replay content (DESIGN §9.1): every line is copied WORD FOR WORD from a real file of the project and has
// a source link. `node scripts/verify-sources.mjs` fetches each source from GitHub and fails if a line is not
// found in it, so nothing here can drift or be invented. Erasable TypeScript only (Node imports this file).

export interface TerminalLine {
  text: string;
  /** "cmd" is typed character by character; "out" appears at once. */
  kind: "cmd" | "out";
  source: { url: string; label: string };
}

const REPO = "https://github.com/Yogendergodara/campaign-budget-agent";
const README = { url: `${REPO}#8-the-evaluator`, label: "README §8" };
const REPORT = {
  url: `${REPO}/blob/main/code/evaluation/evaluation.md`,
  label: "evaluation.md",
};

/** Campaign Budget Agent: the independent evaluator, from the command to a verdict. */
export const campaignTerminal: {
  title: string;
  /** The files the lines come from, in the order they are listed under the terminal. */
  sources: TerminalLine["source"][];
  lines: TerminalLine[];
} = {
  title: "Campaign Budget Agent: independent evaluator",
  sources: [REPORT, README],
  lines: [
    { text: "python code/evaluation/main.py", kind: "cmd", source: README },
    {
      text: "Run: 2026-12-13 16:39 · Cases: 500 · PASS 500 · WARN 0 · FAIL 0",
      kind: "out",
      source: REPORT,
    },
    {
      text: "Allocations and unallocated exact: 37/37 · decision metrics: 37/37 · all three: 37/37",
      kind: "out",
      source: REPORT,
    },
    { text: "### case_36 — PASS", kind: "out", source: REPORT },
    {
      text: "- L1 evidence ✔ 10 cited ids exist, are dated by 2026-12-16 and belong to the case; 10 tool calls in the trace",
      kind: "out",
      source: REPORT,
    },
    {
      text: "- L3 decision ✔ $125 allocated + $0 unallocated = $125; 1 allocations within caps, limits and gates",
      kind: "out",
      source: REPORT,
    },
  ],
};
