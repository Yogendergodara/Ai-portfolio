# Design System

## 1. Design idea

**"Engineering notebook meets product launch."** Dark, precise and technical, with one bright signal colour that pulls the eye to proof: names, numbers, diagrams. It should look custom-built, not like a template.

**Three rules**
1. **Proof gets the colour.** Accent colour is spent on metrics, links and the name, never on decoration.
2. **Every section is scannable in 5 seconds:** heading → one line → details.
3. **Cinematic but purposeful motion.** Big moves are allowed (smooth scroll, a pinned project reel, tilt, a globe) when each one shows something true: data flowing, numbers landing, work being presented. Content never waits for motion: it is in the HTML and readable from the first paint, the `<h1>` is never hidden, no layout property is animated, and `prefers-reduced-motion` turns motion off. Spec: §9.2.

**What makes it get attention (without slowing it down)**
| Element | Effect | Cost |
|---|---|---|
| Gradient name (cyan → violet) | First thing the eye lands on | CSS only |
| Soft glowing aurora behind the hero | Premium, "AI" feel | 2 CSS radial gradients |
| Status tile with pulsing green dot: "Open to AI Engineer roles" + live IST time (§6.4) | Says you're available, in 1 second | CSS + a tiny clock |
| Proof strip: 4 big mono numbers | Credibility before any scrolling | Text only |
| Architecture diagram on every project card | Shows real engineering, unlike text-only portfolios | One SVG each |
| Glow border on card hover | Feels interactive and polished | `box-shadow` |
| Card → page morph on click | Feels like an app | Native View Transitions, 0 JS |
| **Live architecture diagrams:** dashes flow along the arrows (data moving through the pipeline) | The signature: "this person builds systems" | CSS inside each SVG |
| **Numbers count up** when they scroll into view (335, 86.44%, 500/500) | Proof feels alive | ~0.6 KB JS; real value is in the HTML |
| **Rotating role line** under the name: Agents · RAG · LLM evals · MLOps | Says "AI Engineer" in 3 seconds | CSS only |
| **Cursor spotlight** on cards (soft cyan light follows the pointer) | Premium, tactile | ~0.4 KB JS, CSS variables |
| **Animated gradient border** on the 3 featured cards (slow rotation) | Featured work stands out | CSS `@property` + `conic-gradient` |
| **ASCII neural field** behind the name tile (Phase 5b; replaces the dot grid) | AI feel without images | Small canvas script, no library |
| **Terminal replay card** in the hero: real eval output lines appear one by one (`500 PASS · 0 FAIL`) | Shows results, not claims | ~0.5 KB JS; only real output copied from the repo |
| **Reading progress bar** on case studies | Polished reading | CSS scroll-driven animation, 0 JS |

Signature-effect specs are in §9.1.

## 2. Colour palette

Contrast ratios below were **calculated** (WCAG 2.x formula). AA requires ≥ 4.5 for body text and ≥ 3 for large text and UI.

### 2.1 Dark theme (default): "Midnight + Cyan"

| Token | Hex | Swatch use | Contrast on `bg` | On `surface` |
|---|---|---|---|---|
| `bg` | `#070B14` | Page background (near-black navy) | — | — |
| `surface` | `#0E1424` | Cards, navbar | — | — |
| `surface-2` | `#151D31` | Hover, code, table header | — | — |
| `border` | `#1E2840` | Card borders, dividers | 1.34 (decorative) | — |
| `text` | `#E8ECF4` | Headings, body | **16.62** | **15.50** |
| `muted` | `#9AA4B8` | Secondary text, captions | **7.85** | **7.32** |
| `subtle` | `#6B7489` | Large text / icons only | 4.20 (large only) | 3.92 (large only) |
| `accent` | `#22D3EE` | Links, metrics, primary button, focus ring | **10.89** | **10.16** |
| `accent-2` | `#A78BFA` | Gradient partner, "hackathon" badge | **7.23** | **6.74** |
| `success` | `#34D399` | "Open to roles" dot, passing badges | **10.24** | **9.55** |
| `warning` | `#FBBF24` | Silver Medal, "team" badges | **11.79** | **10.99** |
| `danger` | `#FB7185` | Errors only | **7.31** | **6.82** |

Primary button: background `accent #22D3EE`, text `bg #070B14` → contrast **10.89**.

### 2.2 Light theme: "Paper + Teal"

| Token | Hex | Contrast on `bg` (#FFF) | On `surface` |
|---|---|---|---|
| `bg` | `#FFFFFF` | — | — |
| `surface` | `#F6F8FC` | — | — |
| `surface-2` | `#EEF2F8` | — | — |
| `border` | `#E2E8F0` | 1.23 (decorative) | — |
| `text` | `#0B1220` | **18.72** | **17.61** |
| `muted` | `#475569` | **7.58** | **7.13** |
| `subtle` | `#64748B` | **4.76** | 4.48 (large only) |
| `accent` | `#0E7490` | **5.36** | **5.04** |
| `accent-2` | `#6D28D9` | **7.10** | **6.68** |
| `success` | `#047857` | **5.48** | **5.16** |
| `warning` | `#B45309` | **5.02** | **4.72** |
| `danger` | `#BE123C` | **6.29** | **5.91** |

Primary button (light): background `#0E7490`, white text → **5.36**.

### 2.3 Gradients and glow

```css
--gradient-brand: linear-gradient(90deg, #22D3EE 0%, #A78BFA 100%);      /* name, active tab underline */
--gradient-aurora:
  radial-gradient(600px 300px at 20% 10%, rgb(34 211 238 / .18), transparent 70%),
  radial-gradient(500px 280px at 80% 0%,  rgb(167 139 250 / .16), transparent 70%);
--gradient-card-border: linear-gradient(135deg, rgb(34 211 238 / .5), rgb(167 139 250 / .5));
--glow: 0 0 0 1px rgb(34 211 238 / .35), 0 8px 40px -12px rgb(34 211 238 / .35);
```

Gradient text is decorative: the name also has a solid `text` colour fallback, so contrast never depends on the gradient.

**Light-theme gradients** (same shapes, built from the light accents; `global.css` is the source of truth):

```css
--gradient-brand: linear-gradient(90deg, #0E7490 0%, #6D28D9 100%);
--gradient-aurora:
  radial-gradient(600px 300px at 20% 10%, rgb(14 116 144 / .14), transparent 70%),
  radial-gradient(500px 280px at 80% 0%,  rgb(109 40 217 / .10), transparent 70%);
--gradient-card-border: linear-gradient(135deg, rgb(14 116 144 / .5), rgb(109 40 217 / .5));
```

`pnpm contrast` (`scripts/check-contrast.mjs`) recomputes every contrast number in §2.1 and §2.2 from `global.css` and fails if one differs from these tables.

### 2.4 Colour usage rules
- **One accent per screen area.** Cyan for actions and numbers; violet only inside gradients and the hackathon badge.
- **Amber is reserved for achievements** (Silver Medal) so it always means "award".
- Never put `subtle` on body text. Never put coloured text on coloured backgrounds except the primary button.
- Charts or diagrams use: cyan (main path), violet (LLM/AI step), emerald (verified/output), amber (human/decision), muted (infrastructure).

## 3. Typography

| Role | Font | Weight | Size desktop / mobile | Line height | Tracking |
|---|---|---|---|---|---|
| Display (hero name) | Inter Variable | 800 | 64 / 40 px | 1.05 | -0.03em |
| H2 (section title) | Inter Variable | 700 | 36 / 28 px | 1.15 | -0.02em |
| H3 (card title) | Inter Variable | 650 | 22 / 19 px | 1.25 | -0.01em |
| Body | Inter Variable | 400 | 17 / 16 px | 1.65 | 0 |
| Small / caption | Inter Variable | 450 | 14 px | 1.5 | 0 |
| Label (table headers, small captions) | JetBrains Mono | 500 | 13 px, uppercase | 1.4 | 0.08em |
| Metric value | JetBrains Mono | 600 | 28 / 22 px (proof strip), 15 px (pills) | 1.1 | -0.01em |
| Tags | JetBrains Mono | 500 | 12.5 px | 1 | 0 |

- Max line length: 68 characters (`max-width: 68ch`) for paragraphs.
- Numbers use `font-variant-numeric: tabular-nums` so they align.

## 4. Spacing, grid, shape

| Token | Value |
|---|---|
| Base unit | 4 px |
| Content width | max 1120 px; case-study text column 720 px |
| Side padding | 24 px mobile, 32 px tablet, 0 inside container desktop |
| Section gap | 128 px desktop, 80 px mobile |
| Card padding | 28 px desktop, 20 px mobile |
| Radius | 14 px cards, 10 px buttons, 999 px pills |
| Border | 1 px `border` |
| Breakpoints | 640 (sm), 768 (md), 1024 (lg), 1280 (xl) |

## 5. Components (visual spec)

### Buttons
| Variant | Default | Hover | Focus |
|---|---|---|---|
| Primary ("View projects") | `accent` bg, `bg` text, 600 weight | brightness 1.08, lift -1 px | 2 px accent ring, 2 px offset |
| Secondary ("Resume") | transparent, 1 px `border`, `text` | border → `accent`, text → `accent` | same ring |
| Icon (GitHub, LinkedIn) | 40×40, `muted` icon; the hit area is 44×44 (a transparent 2 px extension, LLD §13) | icon → `text`, bg `surface-2` | same ring |

### Badges
| Badge | Style |
|---|---|
| 🥈 Silver Medal | amber text on a 12 % amber tint (dark theme), amber 1 px border. **Light theme: plain `bg` fill** instead of the tint: amber `#B45309` is only 4.72:1 on `surface`, and any tint drops 12.5 px text below 4.5:1 (4.25 at 12 %) |
| Hackathon | violet text on violet 12 % bg |
| Team | amber outline only |
| Research | cyan outline only |
| Open source | muted outline |

### Featured project card
```
┌────────────────────────────────────────────────────────────────────┐
│ ┌──────────────────────────┐  [Hackathon]  HackerRank · Dec 2026   │
│ │                          │  Campaign Budget Agent                │
│ │   architecture diagram   │  Decides which ads to fund, where and │
│ │   (SVG, 16:10, surface-2 │  how much — code owns every number.   │
│ │    background)           │                                       │
│ │                          │  ┌──────┐ ┌────────┐ ┌──────┐         │
│ └──────────────────────────┘  │ 335  │ │500/500 │ │  $0  │         │
│                               │tests │ │ PASS   │ │ cost │         │
│                               └──────┘ └────────┘ └──────┘         │
│                               Python · SQLite · Groq · pytest      │
│                               [Read case study →]   [GitHub ↗]     │
└────────────────────────────────────────────────────────────────────┘
hover: lift 2 px + glow · gradient border fades in · diagram scales 1.02
mobile: diagram on top, text below
```

### Proof strip
```
┌──────────────┬──────────────┬──────────────┬──────────────┐
│  🥈 Rank 108  │      7       │    SDE-1     │    400+      │
│ HackerRank   │ AI/ML projects│ miniOrange   │ DSA solved   │
│ Silver Medal │ shipped      │ agentic AI   │              │
└──────────────┴──────────────┴──────────────┴──────────────┘
numbers: mono 28 px accent · labels: 14 px muted · 2×2 grid on mobile
```

## 6. Page layouts

### 6.1 Home (desktop)

```
┌────────────────────────────────────────────────────────────────────┐
│ YG.                                                      ⏸  ◐        │ sticky, blur
├────────────────────────────────────────────────────────────────────┤
│  BENTO HERO: 7 tiles (§6.4)     name = <h1>, the LCP element       │
├────────────────────────────────────────────────────────────────────┤
│  PROOF STRIP (3 stats; Rank 108 is a hero tile)                    │
├────────────────────────────────────────────────────────────────────┤
│  Things I've built                                                 │
│  Agents, evaluators and ML systems — each with real results.       │
│  [Featured card 1: Campaign Budget Agent]                          │
│  [Featured card 2: AlphaDesk]                                      │
│  [Featured card 3: BreachPath]                                     │
│  ┌─────────────────────────┐ ┌─────────────────────────┐           │
│  │ Buy or Wait  🥈          │ │ Hydra       Research    │           │
│  └─────────────────────────┘ └─────────────────────────┘           │
│  ┌─────────────────────────┐ ┌─────────────────────────┐           │
│  │ FlytBase     Team       │ │ CIFAR-10 CNN            │           │
│  └─────────────────────────┘ └─────────────────────────┘           │
├────────────────────────────────────────────────────────────────────┤
│  Where I work                                                      │
│  ●─ miniOrange · SDE Intern → SDE-1          Jan 2026 – Present    │
│  │  • Multi-agent workflows + RAG for a Legal AI platform …        │
│  │  LangGraph · MCP · pgvector · FastAPI · Presidio                │
├────────────────────────────────────────────────────────────────────┤
│  What I work with: 5 groups in a 3-column grid of cards            │
├────────────────────────────────────────────────────────────────────┤
│  Achievements (4 cards)             │  Writing (blog card)          │
├────────────────────────────────────────────────────────────────────┤
│  Contact            (the finish: centred, the page's only one)     │
│  Let's build something reliable with AI.   (display size, gradient) │
│  [✉ Email me]  [Copy email]  [LinkedIn]  [GitHub]                  │
├────────────────────────────────────────────────────────────────────┤
│ © 2026 Yogender Godara                                      Source │
└────────────────────────────────────────────────────────────────────┘
        floating, bottom centre: ( Home · Projects · Experience · Contact )
```

### 6.2 Home (mobile, 390 px)
- Top bar: logo, pause motion, theme. No menu icon: the floating bottom pill (§6.4) replaces the menu. **Resume** joins the top bar (only there) once `public/resume.pdf` is real (TASK 2.12).
- Hero: the bento tiles in one column (§6.4); name 40 px; buttons full width, stacked.
- Proof strip: 3 stats in one column or a row of three, whichever fits without wrapping a value.
- Cards single column; diagram above text.
- Section gap 80 px.

### 6.3 Case study (desktop)

*As built (Phase 5):* the architecture diagram sits directly under the header, above the TL;DR, up to 1280 px wide, with a link to the full-size SVG.

```
┌──────────────────────────────────────────────────────────┬─────────┐
│ ← All projects                                           │ ON THIS │
│ [Hackathon]  HackerRank Orchestrate · Dec 2026           │ PAGE    │
│ Campaign Budget Agent            ← view-transition target│ Problem │
│ Decides which ads to fund …                              │ Why hard│
│ [GitHub ↗]  [Blog]                                       │ Arch.   │
│ ┌ TL;DR ──────────────────────────────────────────────┐  │ Decisio.│
│ │ Problem: … │ Role: Solo │ 335 · 500/500 · $0 │ Stack│  │ Results │
│ └──────────────────────────────────────────────────────┘ │ Stack   │
│ ## The problem                                           │ Improve │
│ ## Why it's hard          (3 bullets)                    │ (sticky)│
│ ## Architecture           [diagram, full width, zoomable]│         │
│ ## Key decisions          [Decision cards, 2-col]        │         │
│ ## Results                [table: metric · value · src]  │         │
│ ## Tech stack             [tags]                         │         │
│ ## What I'd improve       (bullets)                      │         │
│ Credits · Next project: AlphaDesk →                      │         │
└──────────────────────────────────────────────────────────┴─────────┘
top: thin gradient reading-progress bar (CSS scroll timeline)
```

### 6.4 Bento hero (Phase 5b; built in 5b.2)

An "AI Engineer dashboard" replaces the two-column hero. Eight tiles; DOM order is the reading order at every width.

**Desktop (≥ 1024 px): 12 columns, 16 px gap**

```
┌───────────────────────────────────────────────┬─────────────────────┐
│ 1  NAME (h1) · role                           │ 2  status + IST time│
│    pitch (bottom left)   button (bottom right)├─────────────────────┤
│    cols 1–8, rows 1–2    ASCII neural field   │ 3  globe (India)    │
├─────────────┬─────────────────────────────┬───┴─────────────────────┤
│ 4  medal    │ 5  terminal replay          │ 6  radar                │
│ cols 1–3    │ cols 4–9                    │ cols 10–12              │
├─────────────┴─────────────────────────────┴─────────────────────────┤
│ 7  stack tag ticker                                             1–12│
└─────────────────────────────────────────────────────────────────────┘
```

**Tablet (768–1023 px): 6 columns** · **Mobile (< 768 px): 1 column**

```
tablet                          mobile
[ 1 name            ]           [1]
[ 2 status ][ 3 globe ]         [2]
[ 4 medal           ]           [3 static globe]
[ 5 terminal        ]           [4]
[ 6 radar           ]           [5]
[ 7 stack           ]           [6]
                                [7]
```

Tile labels are plain sentence case ("Status", "Based in India", "Award", "Project areas", "Stack"). Sections have no eyebrow above their heading.

| # | Tile | Content (all from data files) | Without JS / reduced motion |
|---|---|---|---|
| 1 | Name | `<h1>` name (one span per letter, written at build time, coloured along the gradient; the letters rise on load), role line (rotator), pitch, "View projects" (no Resume button here). ASCII neural field canvas behind, masked so text contrast is unaffected; from 1024 px it forms the agent flow between the role line and the pitch (§9.2) | Same text; no canvas without JS; one still frame with reduced motion and on phones |
| 2 | Status | Green dot, "Open to AI Engineer roles", live time in IST | "IST (UTC+5:30)" instead of the time |
| 3 | Globe | cobe globe, one marker on India, swaying 35° to each side | A committed static SVG globe (also used below 768 px and without WebGL) |
| 4 | Medal | Silver Medal · Rank 108 (the 108 counts up), HackerRank Orchestrate, Sept 2026, source link | Final number |
| 5 | Terminal | The existing `TerminalReplay` with its source links | Full text |
| 6 | Radar | 5 axes (Evals & grounding, Agents, ML, CV, MLOps): number of projects per area, computed from each project's `areas`. A hidden text list gives the same counts. "Evals & grounding" means code that checks a system's outputs (evaluator, validator, verifier, quote check). RAG stays in Skills | Drawn |
| 7 | Stack | Ticker of the technologies in the projects' `stack` lists: one row that steps one tag at a time and never shows a tag cut off | The whole list, wrapped |

Every tile has its height reserved in CSS, so late scripts and images move nothing (CLS).

**Floating pill nav.** Fixed at the bottom centre (16 px + safe-area inset): Home, Projects, Experience, Contact. A highlight slides to the section in view (`aria-current`). Targets ≥ 44 px, fits 360 px. Pages get matching bottom padding and `scroll-padding-bottom`, so it never covers the end of the page. On devices with a mouse or trackpad, while keyboard focus is inside the page the pill steps off screen, so it never covers the focused element; Shift+Tab or a pointer click brings it back. On case-study and 404 pages too. The top bar keeps the logo, pause motion and the theme toggle (and Resume, once there is one). "Skills" leaves the navigation (the section stays).

**Projects: Bento ↔ List.** A two-button switch beside the section heading; the choice is saved and applied before first paint. The change plays the colour wash (§9.2).
- *Bento* (default): the 3 featured cards (a pinned horizontal reel on desktop, stacked elsewhere) and the 5 small cards.
- *List*: all 8 as compact rows in `order` (diagram thumbnail, title, tagline, one metric if any, both buttons); no reel.
- Without JS the switch is hidden and Bento is shown.

**Project pill.** With a mouse on desktop, the custom cursor (§9.2) turns into a "View case study · GitHub" pill over project cards and rows. It is a label, not two buttons: a click on the card opens the case study, and GitHub is the card's own button.

**Clickable tiles.** Five hero tiles open something: status → Contact, medal → Achievements, terminal → the Campaign Budget Agent case study, radar → Projects, stack → Skills. Each has a round arrow button (a real link, stretched over the tile) that shows on hover and keyboard focus, always on touch screens, with a small lift. Links inside the tile stay on top. The globe tile opens nothing; the name tile has its own button.

## 7. Architecture diagram style (for every project)

- Canvas 1600×1000, background `surface-2`, 24 px padding, exported as SVG.
- Boxes: 12 px radius, 1.5 px stroke; fill 10 % of the stroke colour.
- Colour meaning (same on every diagram): **cyan** = deterministic code, **violet** = LLM/AI model, **emerald** = verification / output, **amber** = human or decision point, **muted** = infrastructure (DB, queue, CDN).
- Labels in Inter 600 18 px; small notes in JetBrains Mono 14 px.
- Max 9 boxes. Left-to-right flow. One sentence caption under it.
- Tools: draw in Excalidraw or Figma using the palette, export SVG, run SVGO.

## 8. Icons and imagery
- Icons: Lucide, inlined as SVG (only the ~12 used), 20 px, `currentColor`.
- Screenshots: real UI only (BreachPath graph, AlphaDesk dashboard, Hydra dashboard, CIFAR plots). Framed in a card with a thin `border`.
- Architecture diagrams are drawn with fixed dark colours (§7), so they always sit on a dark panel (`DiagramPanel`, a `data-theme="dark"` scope) in both themes; the caption below follows the page theme.
- No stock photos, no AI-generated people, no emoji in headings (badge icons are fine).
- Profile photo: optional; if used, 96 px circle in the hero, AVIF, `fetchpriority="low"` (so it never becomes the LCP).

## 9. Motion spec

| Interaction | Animation | Duration / easing |
|---|---|---|
| Section enters viewport | opacity 0 → 1, translateY 24 px → 0, scale 0.97 → 1; 80 ms between neighbours | Scroll-driven (`animation-timeline: view()`), else 700 ms expo-out, once |
| Card hover | translateY -2 px, glow shadow, gradient border opacity 0 → 1 | 150 ms ease-out |
| Button hover | brightness 1.08, translateY -1 px | 120 ms |
| Status dot | scale 1 → 1.8, opacity .6 → 0 ring | 2 s infinite |
| Aurora | slow drift ±20 px | 12 s ease-in-out infinite alternate |
| Card → case study | view-transition morph of title + diagram | 250 ms |
| Theme switch | colours cross-fade | 200 ms |

All of the above are disabled with `prefers-reduced-motion: reduce`.

### 9.1 Signature effects (spec)

| Effect | How | Rules |
|---|---|---|
| Flowing diagram edges | `scripts/gen-diagrams.mjs` writes a `<style>` into each SVG: edges get `stroke-dasharray: 6 6` and `stroke-dashoffset` animated 1.2 s linear infinite; main path cyan, LLM step violet | `@media (prefers-reduced-motion: reduce)` inside the SVG stops it; SVG stays ≤ 40 KB; works as `<img>` |
| Count-up | `data-count` on MetricPill / proof-strip values that are a plain number (`335`, `86.44%`, `$0`, `500/500` counts the first part); 900 ms ease-out, once, on view | Final value is in the HTML (no-JS, SEO, screen readers); `tabular-nums` + `min-width` so width never changes (CLS 0); values like `0.098 → 0.0086` are not animated |
| Rotating role line | 4 words, each 2.5 s, `translateY` + `opacity` with CSS keyframes, in a fixed-height box | Not the `<h1>`; `aria-hidden` on the animated words, plus a static sr-only text "AI Engineer: agents, RAG, LLM evaluation, MLOps" |
| Cursor spotlight | `pointermove` on cards sets `--x`/`--y`; `radial-gradient(240px at var(--x) var(--y), rgb(34 211 238 / .10), transparent)` on a `::before` | One delegated listener; rAF-throttled; off on touch (`(hover: hover)` only) |
| Animated gradient border | `@property --angle`, `conic-gradient(from var(--angle), cyan, violet, cyan)` as a 1 px mask border, 8 s linear infinite | Featured cards only; paused when off-screen (`animation-play-state` toggled by the reveal observer) |
| Neural dot grid | `radial-gradient` dot pattern 24 px, `mask-image` radial fade, 20 s drift | Opacity ≤ .25 dark / .15 light; behind the aurora |
| Terminal replay | 4–6 lines typed/appearing at 35 ms/char, blinking caret; replays once | Lines copied word-for-word from real repo output (eval logs, test summary) with a link to the source; full text in the HTML first |
| Reading progress | `animation-timeline: scroll()` on a 2 px gradient bar | Hidden where scroll timelines are unsupported |
| Staggered reveal | grid children get `--i`; the scroll range or the delay starts later for each (80 ms) | Max 6 steps |

**Budget after all effects (up to Phase 5):** total JS ≤ 6 KB gzip, CLS ≤ 0.02. Phase 5b raises the budgets; see PERFORMANCE.md §1.

**As built (Phase 3, measured):** all client behaviour is one bundled module, `src/scripts/effects.ts` (theme toggle, reveal, count-up, terminal replay, border pause, spotlight), plus the 400-byte theme script in `<head>`. Total JS on a page: 1,088 B (Astro prefetch) + 1,383 B inline, both gzip, about 2.5 KB. CLS is 0 with every effect running, on a 390, 768 and 1440 px viewport. Details that differ from, or add to, the table:

- **Flowing edges:** every edge is cyan; an edge that touches an LLM step is violet. The reduced-motion rule is inside the SVG. It follows the browser or OS setting, but Chrome DevTools' media emulation does not reach SVG files shown as `<img>`; test with `--force-prefers-reduced-motion` or the real OS setting. `stroke-dashoffset` is a paint property (no layout), which is why it is allowed here.
- **Count-up:** the value is in the HTML once; the counting digits are a CSS overlay (`data-now`), so copy and paste, screen readers and search engines get the final value. Held with `visibility: hidden` until it starts (so the final value never flashes), with a CSS fallback that shows it after 3 s if the script never runs; with reduced motion nothing is held back. Width is fixed with `min-width` in `ch` (monospace). Values that start with a letter, contain a second number or a `→` (`Rank 108`, `7 of 7`, `0.098 → 0.0086`), and zero, never animate (`src/lib/count.ts`).
- **Terminal replay:** one block per line (newline text nodes between lines would register as layout shift), each line's height locked before the text is blanked; the typing caret is a character in the text, the blinking caret is a pseudo-element after the last line. A plain `sr-only` copy holds the full text. Lines come from `src/data/terminal.ts`, and `pnpm verify:sources` checks each one character for character against its GitHub source.
- **Staggered reveal:** `.stagger` on the grid; the delay sits on `.is-visible` (a transition's delay is read from its end state) and only on opacity and translate, so hover transitions are not delayed.
- **Animated border:** `@property --angle` (a custom property, not transform or opacity, as specified); runs only while the card is on screen.

### 9.2 Motion system v2 (Phase 5b, planned)

Libraries (owner approved): GSAP with ScrollTrigger (768 px and wider, after first paint, only when motion is allowed) and cobe. **Lenis was dropped (owner, 2026-12-26): scrolling stays native.** SplitText was dropped too: the name is split into letters at build time.

| Motion | Trigger | Animation | Duration / easing | Mobile | Reduced motion |
|---|---|---|---|---|---|
| Tile entrance (CSS only) | First paint | Tiles 2–7 in a shuffled order: opacity 0 → 1, scale 0.98 → 1. No blur (measured: PERFORMANCE §1). Tile 1 is never hidden. No loading screen | 450 ms each, 75 ms steps; all done by 900 ms | Same | None |
| Name letters rise (CSS only) | First paint | Each letter moves up 0.35 em into place; the text is visible the whole time (it is the LCP). Replaces the colour wave of 5b.3 | 450 ms, 30 ms apart | Same | None |
| Count-ups | In view, once | As today (`effects.ts`) | 750 ms ease-out | Same | Final value |
| Radar draw-in | In view, once | Outline draws (`stroke-dashoffset`), then the fill fades in | 900 ms + 300 ms ease-out | Same | Drawn |
| Diagram draw-in | Scroll | Left-to-right wipe (`clip-path`) of diagrams not yet seen; they are images, so paths cannot be drawn one by one | Scrubbed by the scroll (ScrollTrigger) | 800 ms once, on view | Shown |
| 3D tilt + spotlight | Mouse over tiles and cards | rotateX/Y up to 4°, perspective 900 px; spotlight as today | Follows pointer; 200 ms return | None | None |
| Pinned project reel | Scroll through Projects (≥ 1024 px wide and ≥ 700 px tall) | The 3 featured cards are held on screen (`position: sticky`), slide sideways and snap to each card. A wheel or trackpad gesture moves one card, however hard (it ends after 200 ms of quiet); past the first or last card the page scrolls as usual. Touch flicks are not limited. The front card is whole; neighbours peek in at scale 0.92 and dimmed. Its title, line, metrics and buttons enter in turn and its numbers count. "01 / 08" and a bar over the cards. Keyboard focus on a card scrolls to it | Scrubbed, 1 s catch-up; snap 0.5 s | Stacked | Stacked |
| Skill tickers (2 rows) | In view | Rows above the skill cards step one tag at a time in opposite directions; scrolling hurries them (≥ 768 px). Whole tags only. Decorative, `aria-hidden` | one step every 2.5–3 s, 400 ms | No hurry | Hidden (the cards carry the content) |
| Stack ticker (tile 8) | In view | One row steps one tag at a time; whole tags only; stops under the pointer | every 2.5 s, 400 ms | Same | The whole list, wrapped |
| Closing line | Scroll | The contact heading fills from muted to the brand gradient | Scroll-linked | 900 ms once, on view | Filled |
| Neural field (tile 1) | In view, tab visible | ASCII nodes and links drift, ≤ 30 fps. From 1024 px they settle into the Campaign agent's flow, **Evidence store → Decision engine → Independent evaluator** (the words of its own diagram), hold, and drift back | 12 s cycle | One still frame of the field | One still frame (desktop: the settled flow) |
| Globe (tile 3) | In view | Sways 35° to each side, so India never goes round the back | 30 s per cycle | Static image | Static image |
| Pill highlight | Section change | Slides to the item | 250 ms | Same | Jumps |
| Custom cursor | Mouse moves (desktop) | Dot and ring; over buttons and links the ring wraps the target, over clickable tiles it grows, over projects it is the pill (below) | Ring lags 150 ms | None | None |
| Colour wash (View Transitions) | Bento ↔ List switch; opening a case study | The old view fades into a moving cyan → violet wash, the new view fades out of it. The wash is 30 % accent mixed into the page colour, so the screen is tinted and never flashes bright. Browsers without View Transitions switch at once | 600 ms | Same | Instant |
| Clickable tiles | Pointer or keyboard on a tile | Lift 2 px, spotlight, round arrow button | 150 ms | Arrow always shown | No lift |
| Skill chips | A skill card comes into view | Chips come in one after the other (CSS). Hover: "used in N projects", counted from the projects' stacks at build time | 30 ms apart | No hover text | All shown |
| Achievements | The cards come into view | They rise one by one, the medal shines once, the counts ("Rank 108", "400+") count up | 150 ms apart | Same | Shown |
| Experience track | The card comes into view | The line from SDE Intern to SDE 1 draws with the scroll and the arrow rides its tip (CSS `view()`, else 900 ms once); the figures count up; bullets and chips come in one after the other | See left | Same | Drawn |
| Small project cards | In view; hover | Rise one after the other, the diagram thumbnail (dashes held still) wipes in; hover lifts, tilts and shows a round arrow | As the reveal; 150 ms | Arrow always shown | Shown |
| Pixel reveal | A list thumbnail comes into view | The image sharpens from blocks (SVG filter steps, no script) | 500 ms | Same | Sharp |

**Custom cursor** (owner, 2026-12-27; every page). Only at 768 px and wider with a fine pointer that can hover, and with motion allowed.

| Part | Spec |
|---|---|
| Dot | 8 px, on the pointer with no lag |
| Ring | 32 px, 1.5 px line, follows with a soft lag (`translate` transition, 150 ms ease-out) |
| Over a button or link | Dot and ring step aside and a ring closes around the target itself (an outline, 4 px off, eased in over 180 ms) |
| Over a tile that is one big link | The ring grows to 1.8×, eased |
| Over a project card or row | The ring becomes the pill "View case study · GitHub", below and right of the dot. Over the card's own buttons and links the ring wraps them instead |
| Colour | The theme's text colour with a 1 px edge of the page colour, so it reads on anything. Not `mix-blend-mode: difference` (dropped 2026-12-27): it turns red over cyan |
| Text fields | The custom cursor hides; the native text cursor shows |

The native cursor is hidden only while the custom one is on screen. It is back before the first mouse move, when the pointer leaves the window, after any key press (so the pill never covers a keyboard focus ring) until the mouse moves again, for touch, with reduced motion, "Pause motion", JavaScript off and forced colours. The cursor is `aria-hidden` and ignores pointer events. **Cost accepted:** while it is on, the visitor's system cursor size and colour are not used; "Pause motion" brings them back. Magnetic buttons were removed to pay for its bytes.

**Pause motion.** One icon button in the top bar, next to the theme toggle, named "Pause motion" / "Play motion", saved like the theme (WCAG 2.2.2). It does what reduced motion does: every CSS animation and transition, the scroll-driven bars, the tickers, the globe and neural field, tilt, the custom cursor, the reel and the scroll effects stop, and no motion module is loaded on the next page. The flowing dashes in the diagram images stop too: each SVG has a `#paused` rule, and the page addresses it as `…svg?paused#paused` (Chrome ignores a change of the fragment alone).

**What this replaces**

| Today | Becomes |
|---|---|
| Neural dot grid (`.dot-grid`) | ASCII neural field |
| Two-column hero, status chip, hero social icons (`Hero.astro`) | Bento tiles 1, 2, 5 and 8 |
| Section links in the top bar, the `<details>` phone menu and its code in `effects.ts` | Bottom pill nav |
| Card hover lift (`translateY -2px`) | Tilt on pointer devices; the lift stays for keyboard focus |
| Staggered reveal of the featured cards | Pinned reel on desktop; reveal stays where they are stacked |
| Proof strip with 4 stats | 3 stats (Rank 108 moves to tile 4) |

Kept as they are: aurora, gradient name, role rotator, terminal replay, count-up, reveal, spotlight, featured-card gradient border, flowing diagram edges, view transitions, reading progress.

**Rejected**

| Idea | Why not |
|---|---|
| Loading screen | Hides content that is already there and delays it (LCP) |
| Wheel view for projects | One project at a time, hijacks scroll, awkward with keyboard, touch and screen readers |
| Three.js | Far heavier than the whole JS budget for one decoration; cobe draws the globe in about 7 KB |

## 10. Voice and copy style
- Short sentences. Numbers first ("335 tests passing", not "comprehensive testing").
- Active verbs: built, designed, cut, proved, shipped.
- Banned words: "passionate", "cutting-edge", "leveraging", "synergy", "rockstar", "ninja".
- Every claim either has a number with a source or a link to code.
