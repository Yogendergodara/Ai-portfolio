# How to Add a Project

Follow this guide for every project. The build checks most of these rules automatically
(schema in [LLD.md §2](LLD.md#2-content-schema)) and **fails** if one is broken.

## 1. Steps

1. **Pick a slug:** lowercase, hyphens, matches the repo when possible (`campaign-budget-agent`).
2. **Create the folder:** `src/content/projects/<slug>/`
3. **Add files:**
   ```
   src/content/projects/<slug>/
   ├─ index.mdx          ← all text + numbers (frontmatter)
   ├─ architecture.svg   ← required diagram
   └─ cover.webp         ← optional screenshot for the card (1600 px wide)
   ```
4. **Fill the frontmatter** using the field rules in §2 and the template in §5.
5. **Run** `pnpm dev`: errors show in the terminal and the browser overlay.
6. **Check** the card on `/` and the page on `/projects/<slug>` on desktop and on a phone-sized window.
7. **Run** `pnpm check && pnpm build && pnpm links`.
8. **Commit and push**; Vercel deploys after CI passes.

## 2. Field rules

| Field | Required | Limit | How to write it | Example |
|---|---|---|---|---|
| `title` | yes | 40 chars | Product-style name, not "Project 3" | `BreachPath` |
| `tagline` | yes | 40–110 chars | **What it does + the twist**, one line, no "I" | `Finds every attack path from a leaked key and proves the smallest safe fix.` |
| `kind` | yes | enum | `hackathon`, `personal`, `team`, `work` | `hackathon` |
| `badges` | no | max 2 | Only real ones; `silver-medal` only for an actual medal | `[hackathon]` |
| `event` | no | 60 chars | Event + month year | `Graph Hacks (WeMakeDevs × FalkorDB), 2026` |
| `date` | yes | date | Finish or submission date | `2026-12-20` |
| `order` | yes | int | 1 = first on the page | `3` |
| `featured` | yes | bool | Max 3 projects `true` | `true` |
| `role` | yes | 120 chars | **What you personally did.** For team work, name your part | `Team of N. Built the detection cascade and submission tooling.` |
| `problem` | yes | 120–420 chars | Formula below (§3.1) | — |
| `whyHard` | yes | 2–4 items × 160 chars | Real constraints, not "it was challenging" | `Results arrive at different times.` |
| `metrics` | yes | 1–6 items | Value + label + **source URL**; mark max 3 `highlight: true` for the card | `{ value: "86.44%", label: "test accuracy", source: "…/test_report.json" }` |
| `decisions` | yes | 2–4 items | Decision → Why → Trade-off (§3.3) | — |
| `stack` | yes | 3–10 items | Most important first; real names with versions only if meaningful | `[Python, FalkorDB, MCP, Streamlit, Docker]` |
| `limitations` | yes | 1–4 items | Honest, specific, ideally with the next step | `Market data is synthetic; a real NSE adapter is the next step.` |
| `links.github` | yes* | URL | *Not for `work` projects | — |
| `links.blog` / `demo` | no | URL | Only if it works today | — |
| `diagram` + `diagramAlt` | yes | alt 30–300 chars | Alt text describes the flow, not "architecture diagram" | — |
| `cover` + `coverAlt` | no | — | Real screenshot only | — |
| `credits` | yes for `team` | 200 chars | Name teammates and what they did | `LoRA checkpoint and combined score by Neeraj Gupta.` |

## 3. Writing formulas

### 3.1 Problem (2–3 sentences)
> **Who** has **what problem**, **why current ways fail**, and **what the system must do**, with the hard constraint.

✅ *"A marketing agency runs ads for 30 clients, each with a fixed budget, one metric to improve and one limit that must hold. For 500 review-day questions the agent must say where the next dollar goes, using only evidence that existed on the decision date."*
❌ *"This project is about marketing and AI. It uses an LLM to help with budgets."*

### 3.2 Tagline (one line)
> **[Verb] [what] [for whom/where], [the twist that makes it credible].**

- *"Decides which ads to fund for 30 campaigns, with code owning every number."*
- *"Ranks 500 NSE stocks to a top 10 with LLM analysts that must cite every fact."*

### 3.3 Decision cards
| Part | Question it answers | Length |
|---|---|---|
| Decision | What did you choose? | 1 line |
| Why | What problem did it solve, ideally with evidence? | 1–2 lines |
| Trade-off | What did it cost? (Shows seniority.) | 1 line |

✅ Decision: *"BM25 instead of a vector database."* Why: *"60 chunks of own text; keyword search is accurate enough and takes 2 ms."* Trade-off: *"Misses pure synonyms."*

### 3.4 Metrics
- **Only numbers you can point to.** The `source` must open a file, README section, report or certificate that shows the exact number.
- Prefer outcome numbers (accuracy, PASS rate, cost, latency) over effort numbers (lines of code).
- Write the unit in the label, not the value: `value: "1.2 ms"`, `label: "hazard screen per image"`.
- Team numbers must say so in the label: `"macro-F1 (team submission)"`.
- No number? Leave metrics to verifiable facts (test count, classes, scenarios) and say "accuracy not yet measured" in `limitations`.

### 3.5 Limitations
Show judgement, not weakness: **limit + reason + next step.**
✅ *"The ML ranker has no trained model yet: it refuses to train below 1,000 labelled outcomes."*

## 4. Images

| Asset | Spec |
|---|---|
| `architecture.svg` | Follow [DESIGN.md §7](DESIGN.md#7-architecture-diagram-style-for-every-project): 1600×1000, palette colours, ≤ 9 boxes, SVGO-optimised, ≤ 40 KB |
| `cover.webp` | Real screenshot, 1600 px wide, ≤ 120 KB; crop to the interesting part; no browser chrome |
| Alt text | Describe what the image shows and the flow: *"Leaked user → group → role → policy → customer DB, with the two cut edges in red."* |

## 5. Copy-paste template

```mdx
---
title:
tagline:
kind: personal            # hackathon | personal | team | work
badges: []                # silver-medal | hackathon | team | research | open-source
event:
date: 2026-01-01
order: 99
featured: false
role:
problem: >-

whyHard:
  -
  -
metrics:
  - { value: "", label: "", source: "", highlight: true }
decisions:
  - decision:
    why:
    tradeoff:
  - decision:
    why:
    tradeoff:
stack: []
limitations:
  -
links:
  github:
diagram: ./architecture.svg
diagramAlt:
# cover: ./cover.webp
# coverAlt:
# credits:
---
```

## 6. Pre-publish checklist (per project)

- [ ] Every metric has a working `source` link that shows that exact number
- [ ] `role` says clearly what **I** built; team projects have `credits`
- [ ] Tagline ≤ 110 chars and readable without context
- [ ] Problem follows the formula; no buzzwords
- [ ] 2+ decisions, each with a real trade-off
- [ ] At least one honest limitation
- [ ] Diagram uses the shared colour meanings; alt text describes the flow
- [ ] GitHub repo has a description, topics and a README that matches the site
- [ ] No company code or company repo links (work items go to Experience)
- [ ] Card looks right on desktop and phone; page passes `pnpm check`

## 7. Common mistakes

| Mistake | Fix |
|---|---|
| "Improved accuracy significantly" | Give the number and source, or remove it |
| Listing 15 technologies | Keep the 5–8 that matter; the rest are in the repo |
| A team score shown as yours | Label it "(team)" and add `credits` |
| Screenshot of code | Show the product, the output or the diagram instead |
| Same tagline style for every project | Lead with each project's unique twist |
| Linking a repo with a weak README | Fix the README first; recruiters click through |
