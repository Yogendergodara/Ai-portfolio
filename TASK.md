# TASK.md: Build Tracker

Tick a box when the task is **done and checked**. Details for each task are in [docs/PLAN.md](docs/PLAN.md).

**Owner:** 👤 = you (needs your login or decision) · 🤖 = Claude · 🤝 = together

**Status:** Phase 0 ⏳ · Phase 1 ✅ (deploy tasks moved to Phase 6) · Phase 2 ⬜ · Phase 3 ⬜ · Phase 4 ⬜ · Phase 5 ⬜ · Phase 6 ⬜ · Phase 7 ⬜ (optional)

---

## Phase 0: Prepare (½ day)
| ✓ | ID | Task | Owner | Depends on |
|---|---|---|---|---|
| [ ] | 0.1 | Private repo housekeeping (done by owner) | 👤 | — |
| [ ] | 0.2 | Private repo housekeeping, follow-up (done by owner) | 👤 | 0.1 |
| [x] | 0.3 | AlphaDesk: remove local tooling config file from GitHub, keep local copy (pushed `ede1e86`; GitHub API tree no longer lists it; it stays in older history) | 🤖 | — |
| [ ] | 0.4 | Add description + topics: buy-or-wait, hydra, flytbase-prep, Cnn_Models, nse-analyst-desk | 👤 | — |
| [ ] | 0.5 | BreachPath: remove wrong `langgraph` topic, update description | 👤 | — |
| [x] | 0.6 | flytbase-prep: add `.gitattributes` so GitHub shows Python, not HTML (verified: GitHub languages API now returns only Python 339,517 B and Dockerfile 1,294 B) | 🤖 | — |
| [x] | 0.7 | Android Malware: push the repo, or remove the link from the resume. **Done:** the repo is public on the owner's other account (GitHub API: public, last push 2025-12-07); the resume link is valid. Not one of the 7 site projects | 👤 | — |
| [ ] | 0.8 | Send: LinkedIn URL, public email, latest resume PDF, optional photo. **Received 2026-12-26:** LinkedIn `linkedin.com/in/yogendergodara`, email `godarayogender362@gmail.com`, LeetCode `leetcode.com/u/godarayogender362`, GeeksforGeeks `geeksforgeeks.org/profile/godarayog09gv`. **Still missing:** resume PDF without the phone number (placeholder until then); photo is optional. Values go into `src/data/site.ts` when Phase 2 starts | 👤 | — |
| [x] | 0.9 | Decide: custom domain now (which name?) or `vercel.app` first. **Decided 2026-12-26: `yogendergodara.vercel.app` first, custom domain maybe later** | 👤 | — |
| [x] | 0.10 | Create empty public GitHub repo `ai-portfolio` (no README/license) and send the link (`github.com/Yogendergodara/Ai-portfolio`, first push accepted) | 👤 | — |

## Phase 1: Scaffold and pipeline (½ day)
| ✓ | ID | Task | Owner | Depends on |
|---|---|---|---|---|
| [x] | 1.1 | Create Astro project (TypeScript strict) inside `ai-portfolio/` (Astro 7.5.3, scaffolded in place) | 🤖 | — |
| [x] | 1.2 | Add Tailwind v4, MDX, sitemap (Vercel adapter deferred to phase 7: a static site does not need it) | 🤖 | 1.1 |
| [x] | 1.3 | `astro.config.mjs`: site URL, prefetch on hover, static output | 🤖 | 1.2 |
| [x] | 1.4 | ESLint + Prettier + astro plugin | 🤖 | 1.1 |
| [x] | 1.5 | Folder structure per LLD §1 | 🤖 | 1.1 |
| [x] | 1.6 | Self-host fonts (Inter Variable, JetBrains Mono, latin woff2) | 🤖 | 1.5 |
| [x] | 1.8 | GitHub Actions CI + `lighthouserc.json` budgets | 🤖 | 1.4 |
| [x] | 1.9 | First push to `ai-portfolio` repo | 🤖 | 0.10 |

Moved to Phase 6 (owner decision 2026-12-26: build everything first, deploy at the end): 1.7 (`vercel.json` headers verified live), 1.10 (connect Vercel), 1.11 (placeholder/site live, CI green). The `vercel.json` file itself is already written (see Log).

## Phase 2: Content (1 day)
| ✓ | ID | Task | Owner | Depends on |
|---|---|---|---|---|
| [ ] | 2.1 | `src/content.config.ts` schema (LLD §2) | 🤖 | 1.5 |
| [ ] | 2.2 | Project: Campaign Budget Agent | 🤖 | 2.1 |
| [ ] | 2.3 | Project: AlphaDesk | 🤖 | 2.1 |
| [ ] | 2.4 | Project: BreachPath | 🤖 | 2.1 |
| [ ] | 2.5 | Project: Buy or Wait | 🤖 | 2.1 |
| [ ] | 2.6 | Project: Hydra | 🤖 | 2.1 |
| [ ] | 2.7 | Project: FlytBase | 🤖 | 2.1 |
| [ ] | 2.8 | Project: CIFAR-10 CNN | 🤖 | 2.1 |
| [ ] | 2.9 | 7 architecture SVG diagrams (DESIGN §7 style) | 🤖 | 2.2–2.8 |
| [ ] | 2.10 | Screenshots: BreachPath, CIFAR plots, Hydra dashboard (AlphaDesk UI needs your machine) | 🤝 | — |
| [ ] | 2.11 | Experience, skills, achievements, `site.ts` (hero, links, proof strip) | 🤖 | 0.8 |
| [ ] | 2.12 | `public/resume.pdf` | 🤖 | 0.8 |
| [ ] | 2.13 | ✅ Check: `pnpm check` passes, every metric has a working source | 🤖 | all above |
| [ ] | 2.14 | ✅ Review: you read all project text once | 👤 | 2.13 |

## Phase 3: Design system (½ day)
| ✓ | ID | Task | Owner | Depends on |
|---|---|---|---|---|
| [ ] | 3.1 | `global.css`: tokens, both themes, gradients, glow, font fallback | 🤖 | 1.6 |
| [ ] | 3.2 | Components: SectionHeading, Button, Badge, MetricPill, TechTag, Card | 🤖 | 3.1 |
| [ ] | 3.3 | No-flash theme script + ThemeToggle | 🤖 | 3.1 |
| [ ] | 3.4 | Reveal-on-scroll + hover + reduced-motion | 🤖 | 3.1 |
| [ ] | 3.5 | `/styleguide` page (dev only) | 🤖 | 3.2 |
| [ ] | 3.6 | ✅ Check: both themes look right, contrast as in DESIGN §2 | 🤝 | 3.5 |

## Phase 4: Home page (1 day)
| ✓ | ID | Task | Owner | Depends on |
|---|---|---|---|---|
| [ ] | 4.1 | BaseLayout: head, SEO, skip link, Navbar, Footer | 🤖 | 3.x |
| [ ] | 4.2 | Hero: status chip, gradient name, pitch, CTAs, socials, aurora | 🤖 | 4.1 |
| [ ] | 4.3 | ProofStrip | 🤖 | 4.1 |
| [ ] | 4.4 | FeaturedProjectCard × 3 + ProjectCard grid × 4 | 🤖 | 2.13 |
| [ ] | 4.5 | Experience, Skills, Achievements, Writing, Contact | 🤖 | 2.11 |
| [ ] | 4.6 | ✅ Check: 360 / 390 / 768 / 1024 / 1440 px widths | 🤝 | 4.1–4.5 |

## Phase 5: Case-study pages (1 day)
| ✓ | ID | Task | Owner | Depends on |
|---|---|---|---|---|
| [ ] | 5.1 | CaseStudyLayout | 🤖 | 4.1 |
| [ ] | 5.2 | DecisionCard, ResultsTable, TableOfContents | 🤖 | 5.1 |
| [ ] | 5.3 | `projects/[slug].astro` route | 🤖 | 5.1 |
| [ ] | 5.4 | View transitions card → page | 🤖 | 5.3 |
| [ ] | 5.5 | "Next project" link + 404 page | 🤖 | 5.3 |
| [ ] | 5.6 | ✅ Check: all 7 pages, all links, Chrome + Firefox + Safari | 🤝 | 5.1–5.5 |

## Phase 6: SEO, accessibility, performance, deploy, launch (1½ days)
| ✓ | ID | Task | Owner | Depends on |
|---|---|---|---|---|
| [ ] | 1.7 | *(moved from Phase 1)* `vercel.json` headers + caching: file already written; verify the live response headers (CSP, nosniff, referrer, permissions, immutable cache on `/_astro/` and `/fonts/`) | 🤖 | 1.10 |
| [ ] | 1.10 | *(moved from Phase 1)* Connect repo to Vercel: project name `yogendergodara`, Astro preset, Node 24.x, production branch `main` | 👤 | 1.9 |
| [ ] | 1.11 | *(moved from Phase 1)* ✅ Check: site live at `yogendergodara.vercel.app`, CI green | 🤝 | 1.8, 1.10 |
| [ ] | 6.1 | Meta, canonical, JSON-LD, sitemap, robots | 🤖 | 5.x |
| [ ] | 6.2 | OG images per page (satori) | 🤖 | 5.x |
| [ ] | 6.3 | Accessibility checklist (LLD §13) + keyboard-only test | 🤖 | 5.x |
| [ ] | 6.4 | Hit all budgets in PERFORMANCE.md | 🤖 | 5.x |
| [ ] | 6.5 | Vercel Analytics + Speed Insights (enable in dashboard). Also re-check the CSP against the real built HTML | 🤝 | 1.10 |
| [ ] | 6.6 | Final number check against CONTENT.md + spell-check | 🤖 | 6.1–6.4 |
| [ ] | 6.7 | Connect domain (if bought) | 👤 | 0.9 |
| [ ] | 6.8 | Add site link to resume, LinkedIn, GitHub profile. **Replace the old 2024 link `yogendergodara.github.io/portfolio` everywhere** (it is still live, HTTP 200) with the new site | 👤 | 6.6 |
| [ ] | 6.9 | GitHub profile README (`Yogendergodara/Yogendergodara`) | 🤖 | 6.6 |
| [ ] | 6.10 | Pin 6 best repos; archive/private old forks; archive the old `portfolio` repo once the new site is live and linked (after 6.8) | 👤 | — |
| [ ] | 6.11 | 🚀 **Launch**: definition of done in PLAN §2 all ticked | 🤝 | all above |

## Phase 7 (optional): "Ask my portfolio" assistant (2 days)
| ✓ | ID | Task | Owner | Depends on |
|---|---|---|---|---|
| [ ] | 7.1 | `scripts/build-chat-index.ts` (chunk + BM25) | 🤖 | 6.11 |
| [ ] | 7.2 | `api/chat.ts` (validate → rate limit → retrieve → stream) | 🤖 | 7.1 |
| [ ] | 7.3 | ChatLauncher + ChatPanel island (loads on click) | 🤖 | 7.2 |
| [ ] | 7.4 | LLM API key + Upstash Redis in Vercel env vars | 👤 | — |
| [ ] | 7.5 | 25-question eval: 15/15 answered with citations, 10/10 refused | 🤖 | 7.3, 7.4 |
| [ ] | 7.6 | ✅ Check: first token ≤ 900 ms p50; home budgets unchanged | 🤖 | 7.5 |

---

## Log
| Date | Done |
|---|---|
| 2026-12-26 | Plan, HLD, LLD, design, performance, project guide, content and task list written |
| 2026-12-26 | PROMPTS.md written: step-by-step prompts for an implementation session, plus verify and final-audit prompts |
| 2026-12-26 | Phase 1 started. Doc scrub (owner request): private-repo and credential wording made neutral in TASK, PLAN, CONTENT. PROMPTS.md gitignored |
| 2026-12-26 | **Doc change:** Astro 5 → current stable **Astro 7.5.3** (README, PLAN, HLD). Zod import is now `astro/zod` with `z.url()` (LLD §2). Node ≥ 22.23.4 (CI uses Node 24) |
| 2026-12-26 | **Doc change:** TypeScript pinned to **6.0.3**, not 7.x: `@astrojs/check` (volar) and `typescript-eslint` do not support TS 7 yet (peer ranges `<7` and `<6.1`). Revisit when they do |
| 2026-12-26 | **Doc change:** LLD §7 `@theme` → `@theme inline` (tokens reference other variables); `@font-face` for Inter and JetBrains Mono added. Verified in the build: `.text-accent{color:var(--accent)}` |
| 2026-12-26 | **Doc change:** reduced-motion CSS split into two rules: one selector list containing `::view-transition-group(*)` would be dropped whole by browsers that lack it (LLD §7) |
| 2026-12-26 | **Doc change:** satori cannot read woff2, so TTF copies go in `src/assets/og-fonts/`, never served (PLAN 6.2, LLD §1) |
| 2026-12-26 | **Doc change:** `vercel.json` `functions`/`regions` block removed (phase 7: `maxDuration` via adapter option, region in Vercel settings). CSP: removed `va.vercel-scripts.com` and `vitals.vercel-insights.com`, because Vercel's docs say Analytics and Speed Insights are same-origin; re-check against the built HTML in phase 6 (LLD §10) |
| 2026-12-26 | **Doc change:** Vercel adapter not installed in phase 1 (a fully static site does not need it); it is added in phase 7 (PLAN 1.2, 7.0, LLD §4) |
| 2026-12-26 | **Doc change:** HLD §10 `X-Frame-Options` line replaced by `frame-ancestors 'none'` (as the LLD already had). `robots.txt` added to the plan and LLD as a hand-written `public/robots.txt` |
| 2026-12-26 | **Doc change:** chat island is vanilla JS, not React (HLD §6 and §9, LLD §5, PLAN 7.3) |
| 2026-12-26 | **Doc change:** link checking: local Node script `scripts/check-links.mjs` (`pnpm links`); lychee in CI on Ubuntu with the canonical site URL excluded (LLD §1, §12). CI runs `pnpm lhci` (`@lhci/cli` is a devDependency) |
| 2026-12-26 | **Doc change:** badges: dropped "Work" (`kind: work` covers it), added "Open source" to DESIGN. CONTENT: FlytBase `kind: team` + `hackathon` badge; taglines ≤ 110 chars (§3.8); proof strip "Silver Medal · Rank 108" (no "top 4%"); AlphaDesk "96 commits" dropped; Writing links to BreachPath `docs/blog.md` |
| 2026-12-26 | 0.9 decided by owner: `yogendergodara.vercel.app` first. Tasks 1.1–1.6 done and verified: `pnpm check` 0 errors, `pnpm lint` clean, `pnpm build` OK (1 page, 1 JS file 2.4 KB, CSS 14.6 KB, fonts 85 KB), `pnpm links` no broken links. pnpm 12.31.0 is run through `npx` because it is not installed on this PC |
| 2026-12-26 | 1.8 and 1.9 done: first push `ec1257a` to `Ai-portfolio` main; CI failed at lychee (removed `--exclude-mail`, dropped in current lychee); second push `5304870`: run 51922217239 **success**, all steps incl. `pnpm check`, `lint`, `build`, lychee and `pnpm lhci` (budgets) green |
| 2026-12-26 | Phase 0 prep for 0.3 and 0.6: local commits made in scratchpad clones, **not pushed** (waiting for owner to review the diffs). A local copy of the removed AlphaDesk file is kept outside the repo |
| 2026-12-26 | Owner approved the two pushes. AlphaDesk `ede1e86` pushed to main (API: the file is no longer in the tree). flytbase-prep `6ab414f` pushed to main and fast-forwarded onto `enhancements` (both branches now `6ab414f`). 0.6 stays unticked until GitHub's language stats drop the HTML (stats at push time: Python 339,517 B, HTML 187,801 B) |
| 2026-12-26 | **Plan change (owner):** build everything first, deploy at the end. Tasks 1.7, 1.10, 1.11 moved from Phase 1 to Phase 6 (top of its table, IDs kept); PLAN.md updated (Phase 1 "done when", task rows, timeline). Vercel import not needed until then. Phase 1 verified without them |
| 2026-12-26 | **Phase 1 verify** (clean `node_modules`, system pnpm 12.31.0, Node 26.15.1): `pnpm install --frozen-lockfile` ok; `pnpm check` 0 errors/0 warnings/0 hints; `pnpm lint` clean; `pnpm build` 1 page; `pnpm links` 4 links, none broken; local `pnpm lhci` (3 mobile runs, simulated throttling): Performance 100, Accessibility 100, Best Practices 100, SEO 100, LCP 0.8 s, FCP 0.8 s, CLS 0, TBT 0 ms, all budgets pass. Built sizes: HTML 1.4 KB, CSS 14.6 KB (3.8 KB gzip), JS 2.4 KB (1.1 KB gzip), fonts 85 KB. Repo scan: no phone number, no company wording, no AI attribution in any commit; `PROMPTS.md`, `CLAUDE.md`, `.claude/`, `AGENTS.md` ignored and untracked. LLD §1 structure present. Note: `lhci autorun` also uploads its report to Google temporary public storage (placeholder page only), same as CI |
| 2026-12-26 | AlphaDesk CI fix prepared as one local commit (`ec02e16`, **not pushed**, awaiting the owner's review of the diff). Reproduced locally: ruff 551 → 0 (rule set pinned), bandit 14 → 0, gitleaks 1 false positive (test fixture) allow-listed, full pytest 2508 passed / 27 skipped (Postgres, Redis, one scikit-learn test) / 1 xfailed. Root cause of the one failing test: current FastAPI stores included routers as one object, so two route-walking security tests silently skipped every router; fixed. Postgres-dependent CI steps cannot be run locally (no Docker); they are verified only by a CI run after the push |
| 2026-12-26 | 0.6 ticked: flytbase-prep language stats recalculated by GitHub, HTML no longer listed |
| 2026-12-26 | Owner details received (see 0.8). 0.7 ticked (Android repo verified public). 6.8/6.10 extended: replace the old `github.io/portfolio` link, later archive the old repo. Owner approved fixing AlphaDesk's failing CI (Lint, Static analysis) right after the Phase 1 verify and before Phase 2, diff to be shown before pushing. 0.6 to be rechecked at the start of Phase 2 |
| 2026-12-26 | AlphaDesk GitHub Actions has no green run (all 21 completed runs since 2026-09-09 failed: Lint and Static analysis), so no test count can be cited from CI. None is used |
| 2026-12-26 | AlphaDesk numbers checked in a fresh clone: 5 analysts, 2 MCP servers, 11 tool domains, no-order architecture test confirmed. README's "172 tests passing" is stale (about 2,100 test functions now), so no test count is used; "96 commits" dropped (CONTENT §3.2) |
