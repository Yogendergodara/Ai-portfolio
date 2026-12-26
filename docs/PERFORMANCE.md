# Performance and Low-Latency Plan

**Target:** the site should feel instant on a mid-range Android phone on 4G in India.

## 1. Budgets (CI fails if broken)

Measured with Lighthouse, mobile profile (simulated slow 4G, 4× CPU slowdown).

**Changed for Phase 5b** (bento hero and motion system, owner decision 2026-12-26). `lighthouserc.json` carries these limits since 5b.2.

| Metric | Budget | Before 5b | Why it matters |
|---|---|---|---|
| Lighthouse Performance | **≥ 95** hard gate | 100 target, ≥ 95 gate | Overall lab score |
| LCP (Largest Contentful Paint) | **≤ 1.8 s** | same | When the hero name is visible |
| FCP (First Contentful Paint) | ≤ 1.2 s | same | First pixels |
| CLS (Cumulative Layout Shift) | **≤ 0.02** | same | Nothing jumps while loading |
| TBT (Total Blocking Time) | **≤ 150 ms** | ≤ 50 ms | Page responds to taps |
| INP (real users, p75) | **≤ 200 ms** | ≤ 100 ms | Measured by Vercel Speed Insights |
| TTFB (cached HTML) | ≤ 200 ms | same | CDN edge response |
| Scrolling | 60 fps on a desktop in Chrome's Performance panel | – | The motion system must not stutter |

**Weight budget, home page, first visit:**

| Resource | Budget (transferred) |
|---|---|
| HTML | ≤ 40 KB |
| CSS | ≤ 20 KB (inlined if small) |
| JavaScript, phones (what Lighthouse mobile measures) | **≤ 50 KB gzip**, including everything loaded after idle |
| JavaScript, desktop | **≤ 60 KB gzip** (see below) |
| Fonts | ≤ 110 KB (2 woff2 files, latin subset) |
| Images above the fold | ≤ 15 KB (static globe SVG; the rest is text) |
| **Total first load** | **≤ 350 KB** |

**Desktop number, open point for 5b.3.** Measured 2026-12-26 (esbuild minify + gzip -9): GSAP + ScrollTrigger 45.3 KB, Lenis 7.0 KB, cobe 7.4 KB: **59.7 KB** before our own code, against a 60 KB budget. GSAP core without its CSS plugin is smaller, but ScrollTrigger fails to run with it (tested in Chrome). The owner decides before 5b.3: drop Lenis, or raise the budget. Phones load none of these libraries (LLD §8). As built in 5b.2, the home page loads about 4.9 KB of JavaScript on phones and 12.7 KB from 768 px up.

Case-study pages: same budgets; the architecture diagram (SVG) ≤ 40 KB.

## 2. Techniques by layer

### Network and CDN
- Static HTML on Vercel's global edge network → served from the closest city (Mumbai/Chennai for Indian visitors).
- HTTP/2 and HTTP/3, TLS 1.3, Brotli compression (automatic on Vercel).
- Hashed assets cached for 1 year with `immutable` → repeat visits download nothing but HTML.
- No third-party domains on the critical path (fonts self-hosted, no Google Fonts, no CDN scripts).

### HTML
- Fully pre-rendered at build: zero server work per request.
- Critical CSS inlined by Astro for small stylesheets → no render-blocking CSS request.
- Hero `<h1>` is the LCP element and is in the first 14 KB of HTML (first TCP round-trip).

### JavaScript
- Astro ships **0 KB framework JS** by default.
- With the page: the theme script (≈0.3 KB) and `effects.ts` (a few KB), no library.
- **After first paint only:** `motion/index.ts` runs after `load` + `requestIdleCallback` and uses `import()` for each effect, so libraries are separate chunks that never block rendering or LCP.
- **By device:** phones get no library; tablets add cobe; desktop (fine pointer, ≥ 1024 px) adds GSAP, ScrollTrigger and Lenis. Reduced motion requests none of them.
- cobe is imported only when the globe tile is in view.
- Loops (neural field, globe, marquees) stop off screen and in hidden tabs. The neural field and the globe do not animate below 768 px: in 5b.2 the field's redraw loop alone raised phone blocking time to about 2 s in Lighthouse.
- Vercel Analytics script loaded with `defer` (≈1 KB).
- Chat UI is **not loaded** until the visitor clicks "Ask" (`import()` on click).
- No Three.js, Framer Motion, jQuery, icon fonts, or Mermaid in the browser.

### CSS
- Tailwind v4 generates only the classes used (expected ≈10–15 KB gzip).
- Animate `transform`, `opacity` and `box-shadow`; never `width`, `height`, `top`, `left`. Small paint-only exceptions: `stroke-dashoffset` (diagrams, radar), `clip-path` (diagram wipe), `color` on the name's letters (one wave).

### Fonts
- Self-hosted **Inter Variable** and **JetBrains Mono Variable**, latin subset, `woff2` only.
- `<link rel="preload" as="font" type="font/woff2" crossorigin>` for Inter only (used above the fold).
- `font-display: swap` + metric-matched fallback (`size-adjust`, `ascent-override`) → **no layout shift** when the font swaps.
- JetBrains Mono not preloaded (used for small labels; swap is barely visible).

### Images
- `astro:assets` `<Image>` / `<Picture>`: AVIF first, WebP fallback, widths 480/768/1200/1600, correct `sizes`.
- Every image has `width` and `height` → space reserved → CLS 0.
- `loading="lazy"` and `decoding="async"` for everything below the fold.
- Diagrams as optimised SVG (run through SVGO); screenshots ≤ 120 KB each after compression.

### Navigation (makes clicks feel instant)
- Astro prefetch: `prefetch: { defaultStrategy: "hover" }`, and `viewport` for featured project cards → the case-study page is already downloaded before the click.
- Native CSS View Transitions (`@view-transition { navigation: auto; }`) → smooth card-to-page animation with **zero JS**.

### Chat (phase 7)
- Retrieval with a prebuilt BM25 index (≈2 ms), no embedding model at runtime → small, fast cold start.
- Streaming (Server-Sent Events): first words appear in ≤ 900 ms p50.
- Low-confidence questions are answered with a fixed refusal **without calling the LLM** (0 ms LLM time).
- Function region close to the LLM API; `max_tokens: 400`; 10 s timeout.

## 3. How to measure

| When | Tool | Command / place |
|---|---|---|
| Every push / PR | Lighthouse CI (budgets above) | `pnpm lhci` in GitHub Actions |
| Before launch | WebPageTest, Mumbai, Moto G4, 4G | webpagetest.org |
| Before launch | PageSpeed Insights | pagespeed.web.dev |
| After launch | Real users (LCP, INP, CLS) | Vercel → Speed Insights |
| Bundle check | Build output sizes | `pnpm build` → gzip size of `dist/_astro/*.js`: phone set ≤ 50 KB, everything ≤ 60 KB |
| Desktop (Phase 5b) | Lighthouse desktop preset + Chrome Performance panel | Desktop is where the libraries run; `lhci` only measures mobile |

## 4. Launch checklist

- [ ] Lighthouse mobile: Performance ≥ 95, Accessibility 100, Best Practices ≥ 95, SEO 100
- [ ] LCP ≤ 1.8 s, CLS ≤ 0.02, TBT ≤ 150 ms on home and on one case-study page
- [ ] Home page total transfer ≤ 350 KB; JS ≤ 50 KB on phones, ≤ 60 KB on desktop
- [ ] No request to a third-party domain before first paint
- [ ] All images have width/height and modern formats
- [ ] Fonts: only Inter preloaded; no layout shift on swap
- [ ] Hover a project card → its page appears in the Network tab before clicking
- [ ] Works with JavaScript disabled (all text and links; only theme, copy, view switch, motion and chat need it)
