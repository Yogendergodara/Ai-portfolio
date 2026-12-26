# Performance and Low-Latency Plan

**Target:** the site should feel instant on a mid-range Android phone on 4G in India.

## 1. Budgets (CI fails if broken)

Measured with Lighthouse, mobile profile (simulated slow 4G, 4× CPU slowdown).

| Metric | Budget | Why it matters |
|---|---|---|
| Lighthouse Performance | **100** target, **≥ 95** hard gate | Overall lab score |
| LCP (Largest Contentful Paint) | **≤ 1.8 s** | When the main content (hero name) is visible |
| FCP (First Contentful Paint) | ≤ 1.2 s | First pixels |
| CLS (Cumulative Layout Shift) | **≤ 0.02** | Nothing jumps while loading |
| TBT (Total Blocking Time) | **≤ 50 ms** | Page responds to taps immediately |
| INP (real users, p75) | ≤ 100 ms | Measured by Vercel Speed Insights |
| TTFB (cached HTML) | ≤ 200 ms | CDN edge response |

**Weight budget, home page, first visit:**

| Resource | Budget (transferred) |
|---|---|
| HTML | ≤ 40 KB |
| CSS | ≤ 20 KB (inlined if small) |
| JavaScript | **≤ 15 KB** (theme + reveal + analytics) |
| Fonts | ≤ 110 KB (2 woff2 files, latin subset) |
| Images above the fold | 0 KB (hero is text) |
| **Total first load** | **≤ 350 KB** |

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
- Only inline scripts: theme (≈0.3 KB), reveal observer (≈0.5 KB), copy-email (≈0.2 KB).
- Vercel Analytics script loaded with `defer` (≈1 KB).
- Chat UI is **not loaded** until the visitor clicks "Ask" (`import()` on click).
- No Framer Motion, no jQuery, no icon fonts, no Mermaid in the browser.

### CSS
- Tailwind v4 generates only the classes used (expected ≈10–15 KB gzip).
- Animate only `transform`, `opacity`, `box-shadow`; never `width`, `height`, `top`, `left`.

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
| Bundle check | Build output sizes | `pnpm build` → check `dist/_astro/*.js` total ≤ 15 KB gzip |

## 4. Launch checklist

- [ ] Lighthouse mobile: Performance 100, Accessibility 100, Best Practices 100, SEO 100
- [ ] LCP ≤ 1.8 s, CLS ≤ 0.02, TBT ≤ 50 ms on home and on one case-study page
- [ ] Home page total transfer ≤ 350 KB; JS ≤ 15 KB
- [ ] No request to a third-party domain before first paint
- [ ] All images have width/height and modern formats
- [ ] Fonts: only Inter preloaded; no layout shift on swap
- [ ] Hover a project card → its page appears in the Network tab before clicking
- [ ] Works with JavaScript disabled (everything except theme toggle, copy button and chat)
