# High-Level Design (HLD)

## 1. Purpose

A personal portfolio website for **Yogender Godara, AI Engineer**, that:
1. makes a recruiter understand role, level and best work in **under 30 seconds**,
2. lets an engineer verify every claim (architecture, decisions, real numbers, source links) in **under 5 minutes**,
3. loads **instantly** on a mid-range phone on 4G, and
4. demonstrates AI engineering itself (optional "Ask my portfolio" assistant).

## 2. Users and what they need

| User | Time spent | Needs to see | Where the site answers it |
|---|---|---|---|
| Recruiter / HR | 30 s | Role, seniority signal, 3 best projects, resume | Hero, proof strip, featured cards, Resume button |
| Hiring manager | 2–5 min | Real systems, decisions, results, ownership | Case-study pages |
| Engineer interviewer | 5–10 min | Architecture, trade-offs, code | Diagrams, decision cards, GitHub links |
| Anyone on mobile | 30 s | Same as above, on a small screen, fast | Mobile-first layout, performance budget |

## 3. Requirements

### 3.1 Functional

| ID | Requirement |
|---|---|
| F-01 | Home page with: Hero, Proof strip, Featured projects (3), More projects (4), Experience, Skills, Achievements, Writing, Contact |
| F-02 | One case-study page per project at `/projects/<slug>` |
| F-03 | Every metric shows its source (link to repo file, README section or certificate) |
| F-04 | Resume downloadable as PDF in one click from every page (hidden until the real, phone-free PDF exists) |
| F-05 | Dark and light theme; dark is default; choice remembered |
| F-06 | Adding a new project = adding one content folder; no code change |
| F-07 | Each page has its own title, description and social preview image |
| F-08 | (Optional, phase 7) Chat assistant answers questions about the portfolio, citing the pages it used |

### 3.2 Non-functional

| ID | Area | Target |
|---|---|---|
| N-01 | Speed | Mobile Lighthouse Performance **≥ 95** (CI gate); LCP ≤ 1.8 s, CLS ≤ 0.02, TBT ≤ 150 ms (full budget in [PERFORMANCE.md](PERFORMANCE.md)) |
| N-02 | Weight | Home page first load ≤ 350 KB transferred; JavaScript ≤ 50 KB gzip on phones, ≤ 60 KB on desktop (from Phase 5b) |
| N-03 | Accessibility | WCAG 2.2 AA; Lighthouse Accessibility 100 |
| N-04 | SEO | Lighthouse SEO 100; sitemap; structured data (JSON-LD) |
| N-05 | Availability | Static files on a global CDN; no server needed for any page |
| N-06 | Cost | ₹0/month for hosting; chat ≤ free tier of the LLM provider |
| N-07 | Correctness | Build **fails** if a project is missing a required field or a metric has no source |
| N-08 | Maintainability | One content schema, one case-study template, typed components |

## 4. System context

```mermaid
flowchart LR
    V[Visitor<br/>phone / laptop] -->|HTTPS| CDN[Vercel Edge CDN<br/>static HTML, CSS, fonts, images]
    V -->|optional chat| FN[Chat function<br/>Vercel Function]
    FN -->|stream| LLM[LLM API<br/>OpenAI-compatible, default Groq]
    FN --> RL[(Rate limiter<br/>Upstash Redis, free tier)]
    GH[GitHub repo<br/>ai-portfolio] -->|push to main| B[Vercel build<br/>astro build]
    B -->|deploy| CDN
    B -->|bundle| FN
    V -.->|links| REPOS[Project repos<br/>github.com/Yogendergodara]
```

## 5. Architecture: build time vs. request time

Everything that can be done **once at build time** is done there, so that **request time is just serving files from the nearest CDN node**. That is the main latency decision.

```mermaid
flowchart TB
    subgraph BUILD["Build time (once per git push)"]
        C[Content<br/>MDX + images + data files] --> Z[Schema validation<br/>Zod, fails the build on bad content]
        Z --> P[Page rendering<br/>Astro, static HTML]
        Z --> IMG[Image pipeline<br/>AVIF + WebP, responsive sizes]
        Z --> OG[Social images<br/>satori → PNG per page]
        Z --> IDX[Chat search index<br/>chunks + BM25 index JSON]
        P --> OUT[dist/ static output]
        IMG --> OUT
        OG --> OUT
        Z --> SM[sitemap.xml, robots.txt, JSON-LD]
        SM --> OUT
    end
    subgraph REQ["Request time"]
        OUT --> CDN2[CDN edge cache<br/>HTML + hashed assets]
        CDN2 --> BR[Browser<br/>≈0 JS, CSS-only motion]
        IDX --> F2[Chat function<br/>retrieve → prompt → stream]
    end
```

## 6. Components

| Component | Responsibility | Runs |
|---|---|---|
| **Content layer** | Projects, experience, skills, achievements as typed files | Build |
| **Schema validator** | Rejects missing fields, too-long text, metrics without sources | Build |
| **Page renderer** | Turns content into static HTML pages | Build |
| **Image pipeline** | Generates AVIF/WebP in several widths with fixed dimensions | Build |
| **OG generator** | One 1200×630 preview image per page | Build |
| **SEO layer** | Meta tags, canonical URLs, JSON-LD, sitemap | Build |
| **Theme** | CSS variables + 300-byte inline script (no flash of wrong theme) | Browser |
| **Motion** | CSS transitions + one tiny IntersectionObserver (≈0.5 KB) | Browser |
| **Chat island** (phase 7) | Chat UI in vanilla JS, loaded only when the user clicks "Ask" | Browser |
| **Chat function** (phase 7) | Rate limit → retrieve → build prompt → stream LLM answer with citations | Vercel Function |
| **CI** | Type check, build, link check, Lighthouse budgets | GitHub Actions |

## 7. Data model (overview)

```mermaid
erDiagram
    PROJECT ||--o{ METRIC : has
    PROJECT ||--o{ DECISION : has
    PROJECT ||--o{ LINK : has
    PROJECT }o--o{ TECH : uses
    PROJECT {
        string slug
        string title
        string tagline
        enum kind "hackathon | personal | team | work"
        int order
        bool featured
        date date
    }
    METRIC {
        string value
        string label
        url source
    }
    DECISION {
        string decision
        string why
        string tradeoff
    }
    EXPERIENCE ||--o{ BULLET : has
```

Full field-level schema: [LLD.md §2](LLD.md#2-content-schema).

## 8. Key flows

### 8.1 First visit (the latency-critical path)
1. Browser → DNS → nearest Vercel edge (TLS 1.3, HTTP/2 or 3).
2. Edge returns cached `index.html` (≈30–40 KB gzip) with critical CSS inlined.
3. Browser starts rendering immediately; **the hero text is the LCP element** (no hero image to wait for).
4. Inter font is preloaded; fallback font is metric-matched so swapping causes no layout shift.
5. Images below the fold load lazily as the user scrolls.
6. No framework JavaScript runs. Total JS ≈ theme script + reveal script.

### 8.2 Opening a project
1. Hovering a project card prefetches its page (`<link rel=prefetch>`, added by a few lines in `effects.ts`).
2. Click → page is already in cache → navigation feels instant.
3. Native CSS cross-document View Transitions animate the card into the page header (zero JS; browsers without support just navigate normally).

### 8.3 Adding a project (author flow)
1. Create `src/content/projects/<slug>/index.mdx` + images (guide: [PROJECT_GUIDE.md](PROJECT_GUIDE.md)).
2. `pnpm dev` → schema errors appear immediately if something is missing.
3. `git push` → CI checks → Vercel deploys in about 1 minute.

### 8.4 Chat question (phase 7)
```mermaid
sequenceDiagram
    participant U as Visitor
    participant W as Chat island
    participant F as Chat function
    participant R as Rate limiter
    participant L as LLM API
    U->>W: clicks "Ask", types question
    W->>F: POST /api/chat {question}
    F->>R: check IP quota
    R-->>F: ok
    F->>F: BM25 search over prebuilt index (≈2 ms)
    F->>L: prompt = rules + top 4 chunks + question (stream)
    L-->>F: tokens
    F-->>W: Server-Sent Events: tokens, then citations
    W-->>U: answer appears word by word + links to pages
```

## 9. Technology decisions

| Decision | Chosen | Alternatives considered | Why chosen |
|---|---|---|---|
| Framework | **Astro** (current stable major, 7.x at build time) + TypeScript | Next.js 15, plain HTML | Ships **zero JS by default**; static HTML is the fastest possible page; typed content collections with Zod give build-time validation; the chat island is vanilla JS (no React) |
| Styling | **Tailwind CSS v4** | CSS Modules, styled-components | Only used classes are shipped (small CSS); design tokens as CSS variables |
| Content | **MDX + content collections** | CMS (Sanity, Contentful) | No external service, no API latency, content versioned in git |
| Hosting | **Vercel** | Netlify, Cloudflare Pages, GitHub Pages | Free, global CDN, git-push deploys, preview URL per branch, functions for chat |
| Diagrams | **SVG files** in site colours | Mermaid in the browser | Mermaid in the browser costs ≈700 KB JS; SVG costs a few KB |
| Motion | **CSS + IntersectionObserver**; from Phase 5b also GSAP and cobe, imported after first paint on larger screens only | Framer Motion, Three.js | CSS covers phones and the first paint; the libraries do the desktop scroll effects and the globe (DESIGN §9.2) |
| Page transitions | **Native CSS View Transitions** | Astro ClientRouter, SPA router | Zero JS, progressive enhancement |
| Chat retrieval | **BM25 over prebuilt index** | Vector DB, embeddings at runtime | ~60 chunks of own text: keyword search is accurate enough, takes ≈2 ms and needs no model or extra service |
| Chat LLM | **OpenAI-compatible API, default Groq** | Self-hosted model | Very low time-to-first-token, free tier; provider can be switched by changing 2 env vars |
| Analytics | **Vercel Web Analytics** | Google Analytics | ≈1 KB, no cookies, no consent banner needed |

## 10. Security

| Risk | Control |
|---|---|
| API key exposure | LLM key only in Vercel env vars, used only inside the function; never sent to the browser |
| Chat abuse / cost | Rate limit 10 requests per 10 min per IP + 300/day global cap; max question length 300 chars; max answer 400 tokens |
| Prompt injection via question | System prompt rules; answers only from retrieved portfolio chunks; refuses off-topic; no tools, no actions |
| XSS | No user content is stored or rendered as HTML; chat output rendered as text with safe link whitelist (own domain + github.com/Yogendergodara) |
| Clickjacking / headers | `Content-Security-Policy` (its `frame-ancestors 'none'` replaces `X-Frame-Options`), `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` (exact values in LLD §10) |
| Private data | No phone number on the site; email shown as a mailto link only |

## 11. SEO and sharing

- Unique `<title>` and `<meta name="description">` per page; canonical URL.
- JSON-LD: `Person` on home (name, jobTitle, sameAs GitHub/LinkedIn), `SoftwareSourceCode` per project.
- Open Graph + Twitter card with a generated 1200×630 image per page (name + 3 key numbers).
- `sitemap.xml` and `robots.txt` generated at build.

## 12. Observability

| What | Tool |
|---|---|
| Real-user speed (LCP, INP, CLS) | Vercel Speed Insights |
| Visits, top pages, referrers | Vercel Web Analytics |
| Lab performance on every PR | Lighthouse CI in GitHub Actions |
| Chat errors and latency | Function logs: request id, latency to first token, total latency, tokens, refusal yes/no |

## 13. Cost

| Item | Cost |
|---|---|
| Vercel Hobby (hosting, CDN, functions, analytics) | ₹0 |
| Domain (optional, e.g. `.dev`) | ≈₹1,000–1,500 / year |
| LLM API for chat | ₹0 on free tier with the caps above |
| Upstash Redis (rate limit) | ₹0 free tier |

## 14. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| A number on the site is wrong | Credibility loss in interview | Every metric has a required `source`; CONTENT.md is the single checked list |
| Site looks like a template | Ignored | Custom design system ([DESIGN.md](DESIGN.md)), real diagrams, no stock assets |
| Chat says something false | Credibility loss | Answers only from retrieved chunks, must cite pages, refuses otherwise; chat is optional and launched last |
| Free tier limits hit | Chat stops | Global daily cap + friendly "try again tomorrow, here are the project pages" message |
| Company code exposure | Legal/HR issue | Work items appear only in Experience, never as repo links |
