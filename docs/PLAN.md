# Implementation Plan

## 1. Summary

| | |
|---|---|
| **Product** | Personal portfolio website for an AI engineer |
| **Goal** | Recruiter understands role + best work in 30 s; engineer can verify every claim in 5 min; loads instantly on a phone |
| **Stack** | Astro (current stable, 7.x) · TypeScript (strict) · Tailwind CSS v4 · MDX content collections (Zod) · Vercel · pnpm |
| **Repo** | New public repo `ai-portfolio` (archive the old 2024 `portfolio` repo) |
| **URL** | `yogendergodara.vercel.app` → custom domain optional |
| **Duration** | 6 working days to launch + 2 days for the optional AI assistant |
| **Docs** | [HLD](HLD.md) · [LLD](LLD.md) · [Design](DESIGN.md) · [Performance](PERFORMANCE.md) · [Project guide](PROJECT_GUIDE.md) · [Content](CONTENT.md) |

**Change from the first draft:** Next.js → **Astro**, because Astro ships zero JavaScript by default (fastest possible pages) and its content collections validate every project at build time. Framer Motion → **CSS-only motion** for the same reason.

## 2. Definition of done (whole project)

- [ ] 8 projects live, each with diagram, decisions, sourced metrics, limitations
- [ ] Lighthouse mobile 100 / 100 / 100 / 100 on home and one case study (CI gate ≥ 95)
- [ ] LCP ≤ 1.8 s, CLS ≤ 0.02, JS within the budgets of PERFORMANCE.md §1 on the home page
- [ ] Zero broken links (CI link check)
- [ ] Site linked from resume, LinkedIn and GitHub profile
- [ ] Every number on the site matches [CONTENT.md](CONTENT.md)

## 3. Phases

### Phase 0: Prepare (before coding, ½ day)

| # | Task | Output |
|---|---|---|
| 0.1 | Private repo housekeeping (done by owner) | Only portfolio repos are public |
| 0.2 | AlphaDesk: remove the local tooling config file, add description + topics | Clean repo |
| 0.3 | Add description + topics to buy-or-wait, hydra, flytbase-prep, Cnn_Models; fix BreachPath topics | Consistent GitHub |
| 0.4 | Decide Android Malware: push the repo or drop the link | Resume is truthful |
| 0.5 | Collect: LinkedIn URL, public email, latest resume PDF, optional photo | Inputs ready |
| 0.6 | Decide domain now or later | URL fixed |

**Done when:** every repo the site will link to is clean and public, and all inputs are in hand.

### Phase 1: Scaffold and pipeline (½ day)

| # | Task | Detail |
|---|---|---|
| 1.1 | Create project | Scaffold **in place** inside `ai-portfolio/` (the folder already holds docs, so `create astro` is run in a scratch folder and the files are copied in; `docs/`, `TASK.md`, `README.md` are never overwritten). TypeScript strict |
| 1.2 | Add integrations | `pnpm astro add mdx sitemap` + Tailwind v4 through the `@tailwindcss/vite` plugin. The Vercel adapter is **not** added now: a fully static site does not need it; it comes in phase 7 with the chat function |
| 1.3 | Config | `astro.config.mjs`: `site: "https://yogendergodara.vercel.app"`, `prefetch: { defaultStrategy: "hover" }`, `image` settings, `output: "static"` |
| 1.4 | Tooling | ESLint + Prettier + `prettier-plugin-astro`; `tsconfig` strict |
| 1.5 | Folder structure | Exactly as [LLD §1](LLD.md#1-repository-structure) |
| 1.6 | Fonts | Download Inter Variable + JetBrains Mono Variable latin `woff2` into `public/fonts/` |
| 1.8 | CI | `.github/workflows/ci.yml` + `lighthouserc.json` from [LLD §12](LLD.md#12-ci-pipeline) |
| 1.9 | Headers | `vercel.json` from [LLD §10](LLD.md#10-http-headers-and-caching) |

**Done when:** a placeholder page builds locally and CI runs green on `main`/PRs. (The Vercel import and live-header check moved to Phase 6, task 6.0: the owner builds everything first and deploys at the end.)

### Phase 2: Content (1 day), the most important phase

| # | Task | Detail |
|---|---|---|
| 2.1 | Schema | Write `src/content.config.ts` from [LLD §2](LLD.md#2-content-schema) |
| 2.2 | Projects | 7 folders; fill frontmatter from [CONTENT.md](CONTENT.md) using [PROJECT_GUIDE.md](PROJECT_GUIDE.md) |
| 2.3 | Sources | Every metric gets a URL that shows the exact number (README anchor, file link, certificate) |
| 2.4 | Diagrams | 7 architecture SVGs in the shared style ([DESIGN §7](DESIGN.md#7-architecture-diagram-style-for-every-project)), simplified from each repo's README diagram |
| 2.5 | Screenshots | BreachPath graph + report, CIFAR curves + confusion matrix, AlphaDesk UI, Hydra dashboard (WebP ≤ 120 KB) |
| 2.6 | Other data | `experience/miniorange.md`, `skills.json`, `achievements.json`, `data/site.ts` (hero, links, proof strip) |
| 2.7 | Resume | Latest PDF to `public/resume.pdf` |

**Done when:** `pnpm check` passes with all 8 projects and every metric has a source.

### Phase 3: Design system (½ day)

| # | Task | Detail |
|---|---|---|
| 3.1 | Tokens | `global.css` with both themes ([LLD §7](LLD.md#7-theming)), gradients, glow |
| 3.2 | Base components | `SectionHeading`, `Button`, `Badge`, `MetricPill`, `TechTag`, `Card` |
| 3.3 | Theme | No-flash inline script + `ThemeToggle` |
| 3.4 | Motion | Reveal observer, hover styles, reduced-motion overrides |
| 3.5 | Styleguide page | `/styleguide` (dev only) showing every component in both themes |

**Done when:** every component looks right in dark and light, and contrast matches [DESIGN §2](DESIGN.md#2-colour-palette).

### Phase 4: Home page (1 day)

| # | Task | Detail |
|---|---|---|
| 4.1 | `BaseLayout` | Head, SEO, skip link, `Navbar`, `Footer` |
| 4.2 | `Hero` | Status chip, gradient name (LCP), pitch, CTAs, socials, aurora |
| 4.3 | `ProofStrip` | 4 stats from `data/site.ts` |
| 4.4 | Projects | 3 `FeaturedProjectCard` + 4 `ProjectCard` (2-col) from the collection, sorted by `order` |
| 4.5 | Experience, Skills, Achievements, Writing, Contact | Per [DESIGN §6.1](DESIGN.md#61-home-desktop) |
| 4.6 | Mobile | Check 360, 390, 768, 1024, 1440 px widths |

**Done when:** the home page matches the wireframe on mobile and desktop with real content.

### Phase 5: Case-study pages (1 day)

| # | Task | Detail |
|---|---|---|
| 5.1 | `CaseStudyLayout` | Sections from [LLD §6](LLD.md#6-page-composition) |
| 5.2 | `DecisionCard`, `ResultsTable`, `TableOfContents` | Sticky TOC on ≥ 1024 px |
| 5.3 | Dynamic route | `projects/[slug].astro` with `getStaticPaths` |
| 5.4 | Transitions | `view-transition-name` on card title + diagram → page header |
| 5.5 | Next project | Link at the bottom, looping by `order` |
| 5.6 | 404 page | Friendly, links to projects |

**Done when:** all 7 pages render, every link works, transitions work in Chrome and degrade cleanly in Firefox.

### Phase 6: SEO, accessibility, performance, launch (1.5 days)

| # | Task | Detail |
|---|---|---|
| 6.0 | Deploy (moved from Phase 1) | Import repo into Vercel (project `yogendergodara`, Astro preset, Node 24.x, production = `main`, preview per PR); verify live headers from `vercel.json`; placeholder replaced by the real site, CI green. TASK.md IDs 1.7, 1.10, 1.11 |
| 6.1 | SEO | Titles, descriptions, canonical, JSON-LD ([LLD §9](LLD.md#9-seo-implementation)), sitemap, robots |
| 6.2 | OG images | `og/[slug].png.ts` with satori: dark bg, gradient name, title, 3 metrics. Satori cannot read woff2, so TTF copies of the two fonts live in `src/assets/og-fonts/` (not in `public/`) |
| 6.2b | robots.txt | Hand-written `public/robots.txt` pointing to `/sitemap-index.xml` |
| 6.3 | Accessibility | Checklist in [LLD §13](LLD.md#13-accessibility-checklist-implementation); test with keyboard only and a screen reader |
| 6.4 | Performance | Hit every budget in [PERFORMANCE.md](PERFORMANCE.md); run WebPageTest from Mumbai |
| 6.5 | Analytics | Vercel Web Analytics + Speed Insights |
| 6.6 | Content review | Re-check every number against CONTENT.md; spell-check |
| 6.7 | Domain | Connect custom domain (if bought); HTTPS automatic |
| 6.8 | Launch links | Resume, LinkedIn (Featured + Contact info), GitHub profile |
| 6.9 | GitHub profile README | `Yogendergodara/Yogendergodara`: one-line intro, site link, top projects table |
| 6.10 | GitHub tidy-up | Pin 6 best repos; archive or make private old forks and practice repos |

**Done when:** the whole definition of done (§2) is ticked.

### Phase 7 (optional): "Ask my portfolio" AI assistant (2 days)

| # | Task | Detail |
|---|---|---|
| 7.1 | Index script | `scripts/build-chat-index.ts`: chunk + BM25 ([LLD §11.1](LLD.md#111-index-build-scriptsbuild-chat-indexts-runs-before-astro-build)) |
| 7.2 | API | `api/chat.ts`: validate → rate limit → retrieve → prompt → stream SSE ([LLD §11.3](LLD.md#113-request-pipeline)) |
| 7.0 | Adapter | Add `@astrojs/vercel` (`maxDuration` via adapter option) only when the chat function is built |
| 7.3 | UI island | `ChatLauncher` + `ChatPanel` (vanilla JS, no React) loaded on click; streaming text; citation links |
| 7.4 | Safety | Refuse off-topic, never invent numbers, link whitelist, daily cap |
| 7.5 | Eval | 25 test questions (15 answerable, 10 off-topic/trick) → target 15/15 correct with citations, 10/10 refused |
| 7.6 | Latency | First token ≤ 900 ms p50, full answer ≤ 3 s p50 |

**Done when:** the eval passes and the home page budgets are unchanged (chat JS loads only on click).

### Phase 5b: Bento hero + Motion v2 (added 2026-12-26, before Phase 6)

| # | Task | Detail |
|---|---|---|
| 5b.1 | Docs | DESIGN §6.4 and §9.2, LLD §5, §6, §8, §14, PERFORMANCE §1 |
| 5b.2 | Bento hero + pill nav | 9 tiles, `areas` tags, commit fetch script, static globe, radar, 3-stat proof strip, new `lighthouserc.json` limits |
| 5b.3 | Motion system | `src/scripts/motion/`, DESIGN §9.2, Pause motion button |
| 5b.4 | Projects views | Bento ↔ List switch and cursor label |
| 5b.5 | Check | Budgets, 60 fps scroll, reduced motion, JS off, 360–1440 px, desktop JS weight, no names in the built HTML |

**Done when:** every budget passes and the owner approves.

## 4. Timeline

| Day | Phases | End-of-day result |
|---|---|---|
| 1 | 0 + 1 | Repos clean; scaffold builds locally with CI green (deploy happens in phase 6) |
| 2 | 2 | All content + diagrams validated |
| 3 | 3 + start 4 | Design system + hero + proof strip |
| 4 | 4 + 5 | Full home + case-study pages |
| 5 | 5 + 6 | SEO, a11y, performance passes |
| 6 | 6 | **Launch** + links everywhere |
| 7–8 | 7 | AI assistant (optional) |

## 5. Risks

| Risk | Mitigation |
|---|---|
| Content takes longer than code | Phase 2 has a full day; CONTENT.md already has the verified numbers |
| Diagrams look inconsistent | One shared style and colour meaning (DESIGN §7); draw all 7 in one sitting |
| Performance drifts as features are added | Lighthouse CI budget gate on every PR |
| Wrong or unverifiable claim | Schema forces a source per metric; content review in 6.6 |
| Scope creep (blog, CMS, animations) | Anything not in this plan goes to a "later" list |

## 6. Later list (not in scope now)
- Blog section with MDX posts
- Hindi/English language switch
- Project filter by tech
- Interactive architecture diagrams
