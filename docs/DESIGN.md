# Design System

## 1. Design idea

**"Engineering notebook meets product launch."** Dark, precise and technical, with one bright signal colour that pulls the eye to proof: names, numbers, diagrams. It should look custom-built, not like a template.

**Three rules**
1. **Proof gets the colour.** Accent colour is spent on metrics, links and the name, never on decoration.
2. **Every section is scannable in 5 seconds:** eyebrow → heading → one line → details.
3. **Calm motion.** Things fade in once and lift on hover. Nothing spins, types or bounces.

**What makes it get attention (without slowing it down)**
| Element | Effect | Cost |
|---|---|---|
| Gradient name (cyan → violet) | First thing the eye lands on | CSS only |
| Soft glowing aurora behind the hero | Premium, "AI" feel | 2 CSS radial gradients |
| Status chip with pulsing green dot: "Open to AI Engineer roles" | Says you're available, in 1 second | CSS only |
| Proof strip: 4 big mono numbers | Credibility before any scrolling | Text only |
| Architecture diagram on every project card | Shows real engineering, unlike text-only portfolios | One SVG each |
| Glow border on card hover | Feels interactive and polished | `box-shadow` |
| Card → page morph on click | Feels like an app | Native View Transitions, 0 JS |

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
| Eyebrow (`// projects`) | JetBrains Mono | 500 | 13 px, uppercase | 1.4 | 0.08em |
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
| Icon (GitHub, LinkedIn) | 40×40, `muted` icon | icon → `text`, bg `surface-2` | same ring |

### Badges
| Badge | Style |
|---|---|
| 🥈 Silver Medal | amber text on `rgb(251 191 36 / .12)` bg, amber 1 px border |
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
│ YG.          Projects  Experience  Skills  Contact     ◐  [Resume] │ sticky, blur
├────────────────────────────────────────────────────────────────────┤
│           (aurora glow behind)                                     │
│  ● Open to AI Engineer roles                                       │
│                                                                    │
│  Yogender Godara              ← gradient, 64 px, LCP element       │
│  AI Engineer · Agentic AI · Multi-Agent Systems · RAG              │
│                                                                    │
│  I build AI agents where code owns every number and the LLM        │
│  explains it — with tests and evaluators to prove it.              │
│                                                                    │
│  [View projects]  [Resume ↓]      ⌂ GitHub  in LinkedIn  ✉ Email   │
├────────────────────────────────────────────────────────────────────┤
│  PROOF STRIP (4 stats)                                             │
├────────────────────────────────────────────────────────────────────┤
│  // PROJECTS                                                       │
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
│  // EXPERIENCE                                                     │
│  ●─ miniOrange · SDE Intern → SDE-1          Jan 2026 – Present    │
│  │  • Multi-agent workflows + RAG for a Legal AI platform …        │
│  │  LangGraph · MCP · pgvector · FastAPI · Presidio                │
├────────────────────────────────────────────────────────────────────┤
│  // SKILLS   5 groups in a 3-column grid of cards                  │
├────────────────────────────────────────────────────────────────────┤
│  // ACHIEVEMENTS (4 cards)           │  // WRITING (blog card)     │
├────────────────────────────────────────────────────────────────────┤
│  // CONTACT                                                        │
│  Let's build something reliable with AI.                           │
│  [✉ Email me]  [Copy email]   GitHub  LinkedIn                     │
├────────────────────────────────────────────────────────────────────┤
│ © 2026 Yogender Godara · Built with Astro · Source                 │
└────────────────────────────────────────────────────────────────────┘
```

### 6.2 Home (mobile, 390 px)
- Navbar: logo + theme + **Resume** button + menu icon (menu is a `<details>` element, no JS).
- Hero name 40 px; buttons full width, stacked.
- Proof strip 2×2.
- Cards single column; diagram above text.
- Section gap 80 px.

### 6.3 Case study (desktop)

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
- No stock photos, no AI-generated people, no emoji in headings (badge icons are fine).
- Profile photo: optional; if used, 96 px circle in the hero, AVIF, `fetchpriority="low"` (so it never becomes the LCP).

## 9. Motion spec

| Interaction | Animation | Duration / easing |
|---|---|---|
| Section enters viewport | opacity 0 → 1, translateY 8 px → 0 | 400 ms, `cubic-bezier(.2,.7,.2,1)`, once |
| Card hover | translateY -2 px, glow shadow, gradient border opacity 0 → 1 | 150 ms ease-out |
| Button hover | brightness 1.08, translateY -1 px | 120 ms |
| Status dot | scale 1 → 1.8, opacity .6 → 0 ring | 2 s infinite |
| Aurora | slow drift ±20 px | 12 s ease-in-out infinite alternate |
| Card → case study | view-transition morph of title + diagram | 250 ms |
| Theme switch | colours cross-fade | 200 ms |

All of the above are disabled with `prefers-reduced-motion: reduce`.

## 10. Voice and copy style
- Short sentences. Numbers first ("335 tests passing", not "comprehensive testing").
- Active verbs: built, designed, cut, proved, shipped.
- Banned words: "passionate", "cutting-edge", "leveraging", "synergy", "rockstar", "ninja".
- Every claim either has a number with a source or a link to code.
