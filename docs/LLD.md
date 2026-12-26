# Low-Level Design (LLD)

## 1. Repository structure

```
ai-portfolio/
├─ astro.config.mjs            # integrations, prefetch, image, site URL
├─ package.json                # pnpm; scripts below
├─ tsconfig.json               # strict
├─ vercel.json                 # headers + caching (function settings: phase 7, via the adapter)
├─ lighthouserc.json           # Lighthouse CI assertions (budgets)
├─ .github/workflows/ci.yml
├─ public/
│  ├─ resume.pdf
│  ├─ robots.txt               # static file; points to /sitemap-index.xml
│  ├─ favicon.svg
│  └─ fonts/                   # self-hosted woff2 (Inter Variable, JetBrains Mono, latin subset)
├─ scripts/
│  ├─ check-links.mjs          # local link checker for dist/ (CI uses lychee)
│  ├─ fetch-commits.mjs        # Phase 5b: recent commits for the hero tile (§14)
│  └─ build-chat-index.ts      # phase 7: chunks content → src/generated/chat-index.json
├─ src/
│  ├─ content.config.ts        # Zod schemas for all collections
│  ├─ content/
│  │  ├─ projects/<slug>/index.mdx   # one folder per project
│  │  ├─ projects/<slug>/*.svg|png    # its diagram + screenshots
│  │  ├─ experience/miniorange.md
│  │  ├─ skills.json
│  │  └─ achievements.json
│  ├─ data/site.ts             # name, title, pitch, links, proof-strip stats
│  ├─ data/commits.fallback.json  # Phase 5b: used when GitHub cannot be read (committed)
│  ├─ generated/               # build output of scripts, gitignored (commits.json, chat index)
│  ├─ scripts/effects.ts       # small client module, loaded with the page (§8)
│  ├─ scripts/motion/          # Phase 5b: motion modules, imported after load (§8)
│  ├─ layouts/
│  │  ├─ BaseLayout.astro      # <head>, theme script, nav, footer
│  │  └─ CaseStudyLayout.astro
│  ├─ components/              # see §5
│  ├─ pages/
│  │  ├─ index.astro
│  │  ├─ projects/[slug].astro
│  │  ├─ og/[slug].png.ts      # build-time OG images
│  │  ├─ 404.astro
│  │  └─ api/chat.ts           # phase 7, prerender = false
│  ├─ assets/og-fonts/         # TTF copies of Inter + JetBrains Mono for satori (never served; satori cannot read woff2)
│  ├─ lib/
│  │  ├─ seo.ts                # meta + JSON-LD builders
│  │  ├─ bm25.ts               # phase 7
│  │  └─ ratelimit.ts          # phase 7
│  └─ styles/global.css        # Tailwind + design tokens (CSS variables)
└─ docs/                       # these planning documents
```

**Scripts**

| Script | Command | Purpose |
|---|---|---|
| `dev` | `astro dev` | Local server with live schema errors |
| `check` | `astro check && tsc --noEmit` | Types + content schema |
| `build` | `astro build` (Phase 5b: `node scripts/fetch-commits.mjs && astro build`, written out because pnpm may not run `prebuild`) | Static output in `dist/` |
| `preview` | `astro preview` | Serve `dist/` locally |
| `lint` | `eslint . && prettier --check .` | Code style |
| `links` | `node scripts/check-links.mjs` | Broken-link check of `dist/` (internal links and anchors; the canonical site URL is excluded until the site is live). CI additionally runs lychee on Ubuntu |
| `lhci` | `lhci autorun` | Lighthouse budgets (`@lhci/cli` is a devDependency) |
| `chat:index` | `tsx scripts/build-chat-index.ts` | Phase 7 index (runs before `build`) |

## 2. Content schema

`src/content.config.ts`, the single source of truth for "what a project must contain". The build fails on any violation.

```ts
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";          // Astro 6+: Zod 4 comes from astro/zod

const url = z.url();

const metric = z.object({
  value: z.string().max(14),          // "335", "86.44%", "0.098 → 0.0086"
  label: z.string().max(40),          // "tests passing"
  source: url,                        // REQUIRED: where the number comes from
  highlight: z.boolean().default(false), // shown on the card (max 3)
});

const decision = z.object({
  decision: z.string().max(90),
  why: z.string().max(240),
  tradeoff: z.string().max(200),
});

const projects = defineCollection({
  loader: glob({ pattern: "*/index.mdx", base: "./src/content/projects" }),
  schema: ({ image }) =>
    z.object({
      title: z.string().max(40),
      tagline: z.string().min(40).max(110),        // one line on the card
      kind: z.enum(["hackathon", "personal", "team", "work"]),
      badges: z.array(z.enum(["silver-medal", "hackathon", "team", "research", "open-source"])).max(2),
      event: z.string().max(60).optional(),         // "HackerRank Orchestrate, Dec 2026"
      date: z.coerce.date(),
      order: z.number().int().min(1),
      featured: z.boolean(),
      role: z.string().max(120),                    // what YOU did (required for team projects)
      problem: z.string().min(120).max(420),
      whyHard: z.array(z.string().max(160)).min(2).max(4),
      metrics: z.array(metric).max(6).default([])  // empty when nothing was measured
        .refine(m => m.filter(x => x.highlight).length <= 3, "max 3 highlighted metrics"),
      decisions: z.array(decision).min(2).max(4),
      stack: z.array(z.string().max(24)).min(3).max(10),
      limitations: z.array(z.string().max(180)).min(1).max(4),
      links: z.object({
        github: url.optional(),                      // omitted for work projects
        demo: url.optional(),
        blog: url.optional(),
      }),
      diagram: image(),                              // architecture diagram (SVG/PNG)
      diagramAlt: z.string().min(30).max(300),
      cover: image().optional(),                     // screenshot for the card
      coverAlt: z.string().max(200).optional(),
      screenshots: z.array(z.object({ src: image(), alt: z.string().min(30).max(200) })).max(3).default([]),
      credits: z.string().max(200).optional(),       // team members / borrowed work
      areas: z.array(z.enum(["agents", "evals", "cv", "ml", "mlops"])).min(1).max(4), // radar tile
    })
    .refine(p => p.kind !== "team" || !!p.credits, "team projects must have credits")
    .refine(p => p.kind === "work" || !!p.links.github, "non-work projects need a GitHub link")
    .refine(p => !p.cover || !!p.coverAlt, "cover image needs alt text"),
});

const experience = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/experience" }),
  schema: z.object({
    company: z.string(), role: z.string(), start: z.coerce.date(),
    end: z.coerce.date().optional(), location: z.string().optional(),
    bullets: z.array(z.string().max(200)).min(2).max(5),
    stack: z.array(z.string()).max(10),
  }),
});

export const collections = { projects, experience };
```

**`areas` of each project (Phase 5b; from repository evidence only).** Each tag has a quote in `scripts/source-evidence/<slug>.json` (value `area:<name>`), and `pnpm verify:sources` fails without it.

| Project | areas | Based on |
|---|---|---|
| Campaign Budget Agent | agents, evals | Agent; independent evaluator of its decisions |
| AlphaDesk | agents, evals, ml, mlops | LLM analysts; output validator; gradient-boosted trees; model-promotion gate in CI |
| BreachPath | agents, evals | Attack-path agent; `verify_fix` |
| Buy or Wait | agents, evals | LangGraph agent; 12 output guardrails |
| Hydra | ml | MuRIL encoder and heads |
| FlytBase | cv, ml | Video anomaly detection; fine-tuned YOLO11 |
| CIFAR-10 CNN | cv, ml, mlops | Image classification pipeline; ResNet; release-gate script |
| Research & Contract Review Agents | agents, evals | LangGraph review agent; quote verification |

Counts: Evals & grounding 5, Agents 5, ML 4, CV 2, MLOps 2.

## 3. Example project file

`src/content/projects/campaign-budget-agent/index.mdx`

```mdx
---
title: Campaign Budget Agent
tagline: Decides which ads to fund, where and how much for 30 campaigns, with code owning every number.
kind: hackathon
badges: [hackathon]
event: HackerRank Orchestrate, Dec 2026
date: 2026-12-20
order: 1
featured: true
role: Solo. Designed and built the agent, the evaluator and the test suite.
problem: >-
  A marketing agency runs ads for 30 clients, each with a fixed budget, one metric to improve and one
  limit that must hold. For 500 review-day questions the agent must say where the next dollar goes,
  using only the evidence that existed on the decision date, and defend every number.
whyHard:
  - Results arrive at different times; some markets are still reporting on the decision date.
  - The best-looking ad by clicks is often not the best by confirmed outcomes.
  - An LLM asked to "decide" produces plausible but wrong numbers that nobody can see.
metrics:
  - { value: "335", label: "tests passing", source: "https://github.com/Yogendergodara/campaign-budget-agent#readme", highlight: true }
  - { value: "500/500", label: "evaluator PASS", source: "https://github.com/Yogendergodara/campaign-budget-agent#8-the-evaluator", highlight: true }
  - { value: "$0", label: "cost of the submitted run", source: "https://github.com/Yogendergodara/campaign-budget-agent#10-results-cost-and-known-limitations", highlight: true }
decisions:
  - decision: Python decides every number; the LLM only writes text.
    why: A wrong number becomes a unit-testable bug instead of an invisible hallucination.
    tradeoff: More code to write than a single prompt.
  - decision: The LLM gets a compact fact pack and may only use numbers and IDs from it.
    why: A validator can reject any sentence that cites something not in the pack.
    tradeoff: Explanations are less free-form.
stack: [Python 3.11, SQLite, Groq, pytest]
limitations:
  - "<copy the real items from README §10 'Results, cost and known limitations'>"
links:
  github: https://github.com/Yogendergodara/campaign-budget-agent
diagram: ./architecture.svg
diagramAlt: Requests flow into a deterministic Python engine that computes eligibility, metrics, limits and the budget split; a fact pack goes to the LLM, which writes only the rationale; an independent evaluator checks every plan.
---

Optional extra prose (rendered under "Details" on the case-study page).
```

## 4. Routing

| Route | File | Rendering | Notes |
|---|---|---|---|
| `/` | `pages/index.astro` | Static | All home sections |
| `/projects/<slug>` | `pages/projects/[slug].astro` | Static (`getStaticPaths` from collection) | Sorted by `order`; "Next project" link |
| `/og/<slug>.png` | `pages/og/[slug].png.ts` | Static (prerendered) | satori + @resvg/resvg-js, 1200×630 |
| `/resume.pdf` | `public/resume.pdf` | Static file | Linked from navbar on every page |
| `/404` | `pages/404.astro` | Static | Links back to projects |
| `/api/chat` | `pages/api/chat.ts` | Function (`prerender = false`) | Phase 7 only; the `@astrojs/vercel` adapter is added then (a fully static site does not need it) |
| `/robots.txt` | `public/robots.txt` | Static file | Hand-written, points to the sitemap |
| `/sitemap-index.xml` | `@astrojs/sitemap` | Static | |

## 5. Components

All `.astro` (zero JS) unless marked **island**.

| Component | Props | Behaviour |
|---|---|---|
| `Navbar` | `current?: string` | Sticky; `backdrop-filter: blur` after 8 px scroll (CSS scroll-driven animation, falls back to always solid). Phase 5b: logo, theme toggle and **Resume** only (section links and the `<details>` menu move to `PillNav`) |
| `ThemeToggle` | – | (Behaviour lives in `src/scripts/effects.ts`, the site's single client module, imported by `BaseLayout`.) Real `<button>` (`aria-label="Dark theme"`, `aria-pressed` = dark is on, sun/moon inline SVG). One delegated click handler (works with any number of toggles): flips `data-theme`, saves to `localStorage` (try/catch), runs a 200 ms colour cross-fade (`theme-fade` class, 250 ms) |
| `DiagramPanel` | `src, alt, caption?` | Always-dark panel (`data-theme="dark"`) for the fixed-colour architecture SVGs (their edges are animated dashes, DESIGN §9.1); caption outside the panel |
| `RoleRotator` | `words?` (4) | Rotating role line: CSS keyframes only, `aria-hidden` words plus a static `sr-only` sentence; first word shown without animation |
| `TerminalReplay` | `title, lines` | Full text in the HTML; 35 ms/char typing of the command and output lines appearing, once, on view; every line has a source link (`src/data/terminal.ts`, verified by `pnpm verify:sources`) |
| `ProofStrip` | `stats: {value,label,source}[]` (3) | Grid, mono numbers in accent colour |
| `FeaturedProjectCard` | `project` | Diagram/cover left (16:10), text right; 3 highlighted `MetricPill`s; up to 5 `TechTag`s; buttons "Case study" and "GitHub"; whole card clickable, `view-transition-name` `title-<slug>` on the title and `diagram-<slug>` on the diagram (same names on the case-study page) |
| `ProjectCard` | `project` | Compact version: title, badges, tagline, 2 metrics, 4 tags, both buttons. `wide`: spans 2 columns, details beside the title from 768 px |
| `Badge` | `type` | `silver-medal` (amber), `hackathon` (violet), `team` (amber outline), `research` (cyan outline), `open-source` (muted outline) |
| `MetricPill` | `metric` (the schema's metric object), `animate?` | `<a>` to source (new tab, `noopener`); value in mono; `title` shows "Source: …"; screen-reader text "(source, opens in a new tab)". Plain-number values count up once on view (`data-count`, parsed by `src/lib/count.ts`); constant `sr-only` copy of the value |
| `TechTag` | `name` | Small neutral chip |
| `SectionHeading` | `eyebrow, title, intro?` | Eyebrow in mono accent (e.g. `// projects`) |
| `ExperienceItem` | `experience` | Left timeline dot + line; role, company, dates, bullets |
| `SkillGroup` | `title, items` | Title + wrapping tags |
| `AchievementCard` | `icon, title, detail, link?` | Inline SVG icon (Lucide), 1–2 lines |
| `DecisionCard` | `decision, why, tradeoff` | 3 labelled rows |
| `ResultsTable` | `metrics` | Columns: Metric, Value, Source (link) |
| `TableOfContents` | `headings` | Sticky on desktop ≥ 1024 px, hidden on mobile |
| `ContactBlock` | `email, links` | mailto button + **Copy email** (one delegated listener in `effects.ts`) |
| `Footer` | – | © year, "Built with Astro", link to site source |
| `Icon` | `name, size?` | The few Lucide icons, inlined, always decorative |
| `CountValue` | `value, animate?` | Accent mono number with the count-up markup; used by `MetricPill` and `ProofStrip` |
| `CardActions` | `project, compact?` | "Case study" and "GitHub ↗" on both card kinds; compact buttons are 36 px high with a 44 px hit area |
| `Screenshots` | `shots` | The cover and any `screenshots`, one per row, lazy, each linking to the full-size file |
| `BentoHero` | `projects` | The 12 / 6 / 1-column grid of DESIGN §6.4; tiles in reading order. The status tile is inline here |
| `BentoTile` | `area`, `index`, `class?` | One tile: grid area, entrance index, `data-spotlight` |
| `NameTile` | – | `<h1>` split into letter spans at build time (with `aria-label`), `RoleRotator`, pitch, CTAs, `<canvas data-neural aria-hidden>` |
| `GlobeTile` | – | Static SVG globe (`pnpm globe` writes it) used as a mask; `data-globe` canvas laid over it when cobe loads |
| `MedalTile` | – | "Rank" as text, 108 through `CountValue`, source link |
| `RadarTile` | `tags` (every project's `areas`) | Inline SVG computed at build time; `sr-only` list of the same counts |
| `CommitsTile` | – | Up to 5 rows from `lib/commits.ts`: project, subject, date, link; "as of" date |
| `ContactTile` | – | Email + Copy, LinkedIn, GitHub |
| `Marquee` | `items`, `label` | CSS transform loop over two copies (the copy is `aria-hidden`); pauses on hover and on Pause motion; wraps statically without motion. 5b.3 adds direction and speed for the skills rows |
| `PillNav` | – | Four links, sliding highlight, `aria-current`; plain links without JS |
| `ViewSwitch` (5b.4) | – | Bento / List buttons (`aria-pressed`), hidden without JS |
| `CursorLabel` (5b.4) | – | One element moved by `motion/cursor-label.ts` |
| `MotionToggle` | – | "Pause motion" button (`aria-pressed`) |
| `ChatLauncher` | – | Button only; on click `import()`s `ChatPanel` |
| `ChatPanel` **island** (vanilla JS module, phase 7) | – | Message list, input, streaming render, citations as links; no framework |

## 6. Page composition

### Home (`index.astro`)

`BentoHero`, `ProofStrip`, then the sections below (`ViewSwitch`, the reel, the skills marquees and the closing line arrive in 5b.3–5b.4):

```
BaseLayout(title="Yogender Godara · AI Engineer")   # top bar, PillNav, footer
  BentoHero                                          # 9 tiles, DESIGN §6.4
  ProofStrip (3 stats)
  Section#projects
    SectionHeading("// projects", "Things I've built") + ViewSwitch
    FeaturedProjectCard × 3                          # desktop Bento view: pinned reel
    ProjectCard grid × 5                             # 2 columns ≥ 768 px; an odd last card spans both
  Section#experience  → ExperienceItem × n
  Section#skills      → Marquee × 2 (decorative) + SkillGroup × 5
  Section#achievements → AchievementCard × 4  |  Writing card
  Section#contact     → closing line (heading with gradient fill) + ContactBlock
```

### Case study (`projects/[slug].astro`)
```
CaseStudyLayout(project)
  Back link · title · badges · event · date · GitHub / Blog buttons
  ## Architecture         → diagram (up to 80 rem wide, links to the full-size SVG) + diagramAlt as caption
  TL;DR box: role · 3 highlighted metrics · stack
  ## The problem          → project.problem
  ## Why it's hard        → project.whyHard
  ## Key decisions        → DecisionCard × n
  ## Results              → ResultsTable(project.metrics)
  ## See it working       → Screenshots(cover + project.screenshots), only if there are any
  ## Tech stack           → TechTag × n
  ## What I'd improve     → project.limitations
  ## Details              → MDX body (optional)
  Credits (if any) · Next project →
  TableOfContents (desktop, sticky)
```

## 7. Theming

`src/styles/global.css`

```css
@import "tailwindcss";

/* Self-hosted fonts (files in public/fonts/, latin subset). */
@font-face { font-family: "Inter Variable"; font-style: normal; font-weight: 100 900; font-display: swap;
  src: url("/fonts/inter-variable-latin.woff2") format("woff2-variations"); }
@font-face { font-family: "JetBrains Mono Variable"; font-style: normal; font-weight: 100 800; font-display: swap;
  src: url("/fonts/jetbrains-mono-variable-latin.woff2") format("woff2-variations"); }

/* `inline` is required: these tokens point at other CSS variables (--bg, …) that change per theme. */
@theme inline {
  --font-sans: "Inter Variable", "Inter Fallback", system-ui, sans-serif;
  --font-mono: "JetBrains Mono Variable", ui-monospace, monospace;
  --color-bg: var(--bg);          --color-surface: var(--surface);
  --color-surface-2: var(--surface-2); --color-border: var(--border);
  --color-text: var(--text);      --color-muted: var(--muted);
  --color-accent: var(--accent);  --color-accent-2: var(--accent-2);
  --color-success: var(--success); --color-warning: var(--warning);
}

:root, [data-theme="dark"] {
  --bg:#070B14; --surface:#0E1424; --surface-2:#151D31; --border:#1E2840;
  --text:#E8ECF4; --muted:#9AA4B8; --subtle:#6B7489;
  --accent:#22D3EE; --accent-2:#A78BFA; --success:#34D399; --warning:#FBBF24; --danger:#FB7185;
  --glow: 0 0 0 1px rgb(34 211 238 / .35), 0 8px 40px -12px rgb(34 211 238 / .35);
  color-scheme: dark;
}
[data-theme="light"] {
  --bg:#FFFFFF; --surface:#F6F8FC; --surface-2:#EEF2F8; --border:#E2E8F0;
  --text:#0B1220; --muted:#475569; --subtle:#64748B;
  --accent:#0E7490; --accent-2:#6D28D9; --success:#047857; --warning:#B45309; --danger:#BE123C;
  --glow: 0 0 0 1px rgb(14 116 144 / .30), 0 8px 30px -12px rgb(14 116 144 / .25);
  color-scheme: light;
}

/* metric-matched fallback → no layout shift when Inter loads */
@font-face { font-family:"Inter Fallback"; src: local("Arial");
  size-adjust:107%; ascent-override:90%; descent-override:22%; line-gap-override:0%; }

@view-transition { navigation: auto; }          /* native page transitions, zero JS */
/* Two separate rules on purpose: in one selector list, a browser that does not know
   ::view-transition-group would drop the whole rule, including the `*` part. */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
}
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; }
}
```

**No-flash theme script** (inline in `<head>` of `BaseLayout`, before CSS paints, ≈400 bytes). It accepts only `"light"` or `"dark"`, survives blocked storage, and adds the `js` class that the reveal CSS depends on:
```html
<script is:inline>
  {
    const root = document.documentElement;
    let theme = "dark";
    try {
      const saved = localStorage.getItem("theme");
      if (saved === "light" || saved === "dark") theme = saved;
    } catch { /* storage blocked: stay on dark */ }
    root.dataset.theme = theme;
    root.classList.add("js");
  }
</script>
```
The same `[data-theme]` selectors work on any element, so a block can pin a theme (the styleguide shows both themes at once; `DiagramPanel` pins dark). Tokens live in `src/styles/global.css`: colours, gradients (per theme), the type scale (`text-display`, `text-h2`, `text-h3`, `text-body`, `text-small`, `text-eyebrow`, `text-stat`, `text-pill`, `text-tag`), radius (`rounded-card/button/pill`), `p-card`, `py-section`, `max-w-content/prose`.

## 8. Motion and client scripts

**Loaded with the page:** `src/scripts/effects.ts` (theme, pause motion, copy email, IST clock, pill highlight, reveal, count-up, terminal replay, border pause, spotlight). **After load and idle (5b.2):** `motion/index.ts` with `neural-field.ts` and `globe.ts`. Content is visible without JS; reduced motion shows final states.

**Phase 5b. Effects list and timings: DESIGN §9.2.** Modules other than `env`, `neural-field` and `globe` are planned (5b.3–5b.4).

```
src/scripts/
  effects.ts           # loaded with the page, no library: theme, reveal, count-up, terminal, spotlight,
                       # pill highlight, IST clock, Bento/List switch, pause-motion preference
  motion/
    index.ts           # the only entry: decides what this device gets, then import()s it
    env.ts             # reducedMotion, finePointer, wide, tall, webgl, paused (with change events)
    neural-field.ts    # canvas, no library
    decode.ts          # eyebrows, no library
    draw-in.ts         # radar and diagram wipes (IntersectionObserver + CSS)
    closing-line.ts    # ScrollTrigger-scrubbed gradient (desktop); CSS fill elsewhere
    smooth-scroll.ts   # Lenis, wired to ScrollTrigger
    reel.ts            # ScrollTrigger: pinned horizontal projects
    pointer.ts         # tilt, magnetic buttons
    cursor-label.ts
    marquee-speed.ts   # skills rows follow scroll speed
    globe.ts           # cobe
```

**What loads when**

| When | What | Who |
|---|---|---|
| Before first paint | Inline head script: theme, `js` class, saved Bento/List view | Everyone |
| With the page (deferred module) | `effects.ts` | Everyone |
| After `load`, then `requestIdleCallback` (timeout fallback) | `motion/index.ts` | Everyone with motion allowed |
| …then, no library | neural field, decode, draw-in | Phones and up |
| …then, fine pointer and ≥ 1024 px | GSAP, ScrollTrigger, Lenis: smooth scroll, reel, diagram draw-in, closing line, tilt, magnetic, cursor label, marquee speed | Desktop |
| …then, ≥ 768 px, WebGL, globe tile in view | cobe | Tablet and desktop |
| Never | No motion library is requested | `prefers-reduced-motion: reduce` |

**Rules**
- Entrance and shimmer are pure CSS, so nothing already painted is ever hidden by a script that arrives late.
- The reel changes layout only if the Projects section is still below the viewport when it starts; otherwise the cards stay stacked until the next page load. It uses `position: sticky` for the pin and ScrollTrigger only for the sideways movement. A switch between Bento and List is a user action and may rebuild it.
- Every animation loop stops when its element is off screen or the tab is hidden.
- A failed `import()` leaves the static page as it is.
- A change of the reduced-motion setting stops running motion without a reload.
- GSAP is free to use under its standard "no charge" licence; it is not open source. Lenis and cobe are MIT.

**JavaScript off:** every text and link is there. Numbers show their final values, the terminal its full text, the radar is drawn, the globe is the static image, the clock reads "IST (UTC+5:30)", marquees are wrapped lists, the pill nav is plain links, the view switch and Copy buttons are hidden.

**Reduced motion:** no smooth scroll, entrance, shimmer, tilt, magnetic pull, reel, decode, marquees or cursor label; the neural field is one still frame and the globe the static image. Content and layout are otherwise the same.

## 9. SEO implementation

`lib/seo.ts` builds per page:

```html
<title>{title} · Yogender Godara</title>
<meta name="description" content="{≤155 chars}">
<link rel="canonical" href="{site}{path}">
<meta property="og:type" content="website">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{site}/og/{slug}.png">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{ Person | SoftwareSourceCode }</script>
```

JSON-LD `Person`: `name`, `jobTitle: "AI Engineer"`, `worksFor: miniOrange`, `url`, `sameAs: [GitHub, LinkedIn]`, `knowsAbout: ["Agentic AI","Multi-agent systems","RAG","MCP","LLM engineering"]`.
JSON-LD `SoftwareSourceCode` per project: `name`, `description`, `codeRepository`, `programmingLanguage`, `author`.

## 10. HTTP headers and caching

`vercel.json`

```json
{
  "headers": [
    { "source": "/_astro/(.*)", "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }] },
    { "source": "/fonts/(.*)",  "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }] },
    { "source": "/(.*)", "headers": [
      { "key": "Content-Security-Policy", "value": "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'self'" },
      { "key": "X-Content-Type-Options", "value": "nosniff" },
      { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
      { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=()" }
    ]}
  ]
}
```

- Vercel Analytics and Speed Insights load from the **same origin** (a build-injected path, not a third-party domain), so `'self'` is enough. Phase 6 re-checks this against the real built HTML before launch.
- No `functions` / `regions` block here. Phase 7 sets `maxDuration` through the adapter (`vercel({ maxDuration: 15 })`); the function region is chosen in the Vercel project settings, not in this file.

- HTML: served from Vercel's CDN, invalidated automatically on each deploy.
- Hashed assets (`/_astro/*`): cached for 1 year, never re-downloaded.
- Phase 7: pick a function region close to the LLM API (e.g. US East) in the Vercel project settings, because the function ↔ LLM link carries the long streaming exchange; the visitor ↔ function link is a single connection.

## 11. Chat assistant (phase 7)

### 11.1 Index build (`scripts/build-chat-index.ts`, runs before `astro build`)
1. Read all project MDX + experience + skills + achievements.
2. Split by heading into chunks of ≈120–350 words; each chunk keeps `{id, page, heading, url, text}`.
3. Tokenise (lowercase, strip punctuation, remove stop words, keep tech terms like `MCP`, `RAG` as-is).
4. Compute BM25 statistics (k1 = 1.2, b = 0.75) → write `src/generated/chat-index.json` (expected < 150 KB, bundled into the function only, never sent to the browser).

### 11.2 API contract

`POST /api/chat`

```json
// request
{ "question": "What did he build with MCP?" }          // 3–300 chars
```

Response: `text/event-stream`
```
event: token     data: {"t":"BreachPath exposes"}
event: token     data: {"t":" its graph tools through MCP…"}
event: sources   data: [{"title":"BreachPath","url":"/projects/breachpath"}]
event: done      data: {"ms_first_token":420,"ms_total":2100}
```

Errors: `400` invalid question · `429` rate limited (body has a friendly message + link to `/#projects`) · `503` provider down (same fallback).

### 11.3 Request pipeline
1. Validate input (Zod). Reject if empty, > 300 chars.
2. Rate limit: sliding window 10 req / 10 min per IP + fixed window 300 / day global (Upstash `@upstash/ratelimit`).
3. Retrieve: BM25 top 4 chunks; if best score < threshold → answer the refusal text without calling the LLM (saves cost and time).
4. Prompt:
   ```
   System: You answer questions about Yogender Godara's portfolio for recruiters.
   Use ONLY the context. If the answer is not in the context, say you don't know
   and suggest the projects page. Never invent numbers. Keep answers under 120 words.
   Cite the pages you used as [1], [2].
   Context: [1] <chunk> (url) … [4] <chunk> (url)
   User: <question>
   ```
5. Call the LLM with `stream: true`, `max_tokens: 400`, `temperature: 0.2`, 10 s timeout.
6. Stream tokens to the client as they arrive; after the stream, send `sources` for the cited chunk ids.
7. Log: request id, retrieval ms, first-token ms, total ms, tokens, refused yes/no (no question text stored).

### 11.4 Latency targets
| Step | Target |
|---|---|
| Function cold start | ≤ 300 ms (small bundle, no ML model loaded) |
| Retrieval | ≤ 5 ms |
| Time to first token (p50) | ≤ 900 ms |
| Full answer (p50) | ≤ 3 s |

## 12. CI pipeline

`.github/workflows/ci.yml`

```yaml
name: ci
on: [push, pull_request]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with: { node-version: 24, cache: pnpm }   # Astro 7 needs Node >= 22.23.4 (even-numbered only)
      - run: pnpm install --frozen-lockfile
      - run: pnpm check        # types + content schema
      - run: pnpm lint
      - run: pnpm build
      - uses: lycheeverse/lychee-action@v2
        with:
          args: >-
            --no-progress --accept 200..=299,429
            --root-dir ${{ github.workspace }}/dist
            --exclude ^https://yogendergodara\.vercel\.app
            dist
      - run: pnpm lhci
```

`lighthouserc.json` assertions: performance ≥ 0.95, accessibility = 1, best-practices ≥ 0.95, seo = 1, `largest-contentful-paint` ≤ 1800, `cumulative-layout-shift` ≤ 0.02, `total-blocking-time` ≤ 50, `resource-summary:script:size` ≤ 15000 (bytes, home page). Phase 5b.2 changes the last two to 150 and 50000 (PERFORMANCE.md §1).

## 13. Accessibility checklist (implementation)

- Skip link "Skip to content" as first focusable element.
- Landmarks: `header`, `nav`, `main`, `footer`; one `h1` per page; no skipped heading levels.
- Focus ring: `outline: 2px solid var(--accent); outline-offset: 2px` on `:focus-visible`.
- Every icon-only link has `aria-label`; every image has meaningful `alt` (enforced by schema for diagrams and covers).
- Tap targets ≥ 44×44 px; body text ≥ 16 px on mobile.
- Colour is never the only signal (badges also have text).
- All animations off under `prefers-reduced-motion`.
- Chat panel: focus trapped while open, `Esc` closes, live region announces "answer complete".
- Phase 5b: content that moves by itself can be paused; the pinned reel follows keyboard focus; the pill nav never covers a focused element.

## 14. Build-time GitHub commits (Phase 5b)

`scripts/fetch-commits.mjs` writes `src/generated/commits.json` before `astro build`. No token.

1. Repos: the `links.github` of every project.
2. `GET https://api.github.com/repos/<owner>/<repo>/commits?author=Yogendergodara&per_page=20`, 5 s timeout, generic `User-Agent`.
3. Keep a commit only if it has one parent and its first line passes the filter: not starting with `merge`, `revert`, `remove` or `chore`, and not mentioning secrets, tokens, passwords, credentials, certificates, TLS, private, API or dev keys, `.env` files or assistant config files (`CLAUDE.md`). The word "key" alone is allowed.
4. One commit per repo, the 5 newest. Stored: project title, subject (cut at 72 characters), date, URL. No author name or email.
5. Cache in `node_modules/.cache/` for 1 hour. Without a token GitHub allows 60 requests an hour per IP, and build servers share IPs.
6. On any error or rate limit, take that repo's entry from `src/data/commits.fallback.json`. The build never fails because of GitHub.
7. `--write-fallback` refreshes the committed file; read the diff before committing it. No list of names is stored in the repo; 5b.5 searches the built HTML for names instead.

The tile shows the build's snapshot, so it is labelled "as of" the build date. Commits made under an email that is not linked to the GitHub account are not returned by the `author` filter.
