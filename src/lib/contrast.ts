// WCAG 2.x contrast maths and a reader for the theme tokens in global.css.
// Erasable TypeScript only (no enums, no parameter properties), so plain Node can run it too:
// scripts/check-contrast.mjs imports this file.

export type Rgb = [number, number, number];
export type Tokens = Record<string, string>;

export function hexToRgb(hex: string): Rgb {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? [...h].map((c) => c + c).join("") : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as Rgb;
}

/** Relative luminance (WCAG 2.x). */
export function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contrast ratio between two colours (hex strings or rgb triples), 1 to 21. */
export function contrast(a: string | Rgb, b: string | Rgb): number {
  const la = luminance(typeof a === "string" ? hexToRgb(a) : a);
  const lb = luminance(typeof b === "string" ? hexToRgb(b) : b);
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/** `fg` painted at `alpha` over `bg`, as an rgb triple (for tinted badge backgrounds). */
export function blend(fg: string, bg: string, alpha: number): Rgb {
  const f = hexToRgb(fg);
  const b = hexToRgb(bg);
  return [0, 1, 2].map((i) => Math.round(f[i] * alpha + b[i] * (1 - alpha))) as Rgb;
}

function readBlock(css: string, selector: RegExp): Tokens {
  const m = selector.exec(css);
  const out: Tokens = {};
  if (!m) return out;
  for (const t of m[1].matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{3,6})\s*;/g)) {
    out[t[1]] = t[2].toLowerCase();
  }
  return out;
}

/** Reads the hex colour tokens of both themes from the text of global.css. */
export function readThemeTokens(css: string): { dark: Tokens; light: Tokens } {
  return {
    dark: readBlock(css, /:root,\s*\[data-theme="dark"\]\s*\{([^}]*)\}/),
    light: readBlock(css, /\[data-theme="light"\]\s*\{([^}]*)\}/),
  };
}

/** The colour tokens that carry text or UI colour, in the order of DESIGN §2. */
export const COLOUR_TOKENS = [
  "bg",
  "surface",
  "surface-2",
  "border",
  "text",
  "muted",
  "subtle",
  "accent",
  "accent-2",
  "success",
  "warning",
  "danger",
] as const;
