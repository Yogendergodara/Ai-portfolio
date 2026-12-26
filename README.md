# AI Engineer Portfolio: Yogender Godara

A fast, precise portfolio website that gets AI engineer interviews.

**Goal:** a recruiter understands *"this person builds real agentic AI systems, with proof"* in 30 seconds; an engineer can verify every claim in 5 minutes; the site loads instantly on a phone.

## Read in this order

| # | Document | What it answers |
|---|---|---|
| 1 | [docs/PLAN.md](docs/PLAN.md) | **What to do, in what order:** 7 phases, tasks, done-when, 6-day timeline |
| 2 | [docs/HLD.md](docs/HLD.md) | **High-level design:** requirements, architecture, flows, tech decisions, security, cost |
| 3 | [docs/LLD.md](docs/LLD.md) | **Low-level design:** folder structure, content schema, components, theming, headers, chat API, CI |
| 4 | [docs/DESIGN.md](docs/DESIGN.md) | **Look and feel:** colour palette (contrast-checked), typography, layouts, components, motion |
| 5 | [docs/PERFORMANCE.md](docs/PERFORMANCE.md) | **Low latency:** budgets, techniques per layer, how to measure |
| 6 | [docs/PROJECT_GUIDE.md](docs/PROJECT_GUIDE.md) | **How to add a project:** field rules, writing formulas, template, checklist |
| 7 | [docs/CONTENT.md](docs/CONTENT.md) | **What the site says:** verified text and numbers for all 8 projects |

## Key decisions

| Area | Decision |
|---|---|
| Framework | **Astro** (current stable, 7.x) + TypeScript: zero JS by default, typed content |
| Styling | Tailwind CSS v4 with design tokens; dark "Midnight + Cyan" theme, light "Paper + Teal" |
| Hosting | Vercel (free, global CDN, auto-deploy) |
| Speed | Lighthouse ≥ 95; LCP ≤ 1.8 s; JS ≤ 50 KB on phones, ≤ 60 KB on desktop; ≤ 350 KB first load |
| Content | One MDX file per project, validated at build; every metric needs a source |
| Projects | Campaign Budget Agent, AlphaDesk, BreachPath (featured) · Buy or Wait, Hydra, FlytBase, CIFAR-10 CNN |
| AI feature | Optional "Ask my portfolio" assistant (BM25 + streaming LLM, cites pages) |
| Honesty | Real numbers only; team work credited; no company code links |
