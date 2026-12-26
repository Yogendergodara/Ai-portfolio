// Computes the WCAG contrast of every colour token against `bg` and `surface`, in both themes, from
// src/styles/global.css, and compares each number and each hex value with the tables in docs/DESIGN.md §2.
// Also checks the pairs that are not tokens: primary-button text on `accent`, and badge text on its 12% tint.
// Run: node scripts/check-contrast.mjs   (exit code 1 if anything differs from DESIGN §2)
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { COLOUR_TOKENS, blend, contrast, readThemeTokens } from "../src/lib/contrast.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const css = await readFile(`${root}src/styles/global.css`, "utf8");
const design = await readFile(`${root}docs/DESIGN.md`, "utf8");
const themes = readThemeTokens(css);

// ---- DESIGN §2 tables -> { token: { hex, onBg, onSurface } }
function section(startHeading, endHeading) {
  const a = design.indexOf(startHeading);
  const b = design.indexOf(endHeading, a + 1);
  return design.slice(a, b === -1 ? undefined : b);
}
const num = (cell) => {
  const m = /([\d]+\.[\d]+)/.exec(cell ?? "");
  return m ? Number(m[1]) : null;
};
// Table columns (cells[0] is the empty text before the first "|"):
//   dark:  | token | hex | use | on bg | on surface |   -> cells 4 and 5
//   light: | token | hex | on bg | on surface |         -> cells 3 and 4
function parseTable(text, hasUseColumn) {
  const out = {};
  for (const line of text.split("\n")) {
    const c = line.split("|").map((x) => x.trim());
    const tok = /^`([a-z0-9-]+)`$/.exec(c[1] ?? "");
    const hex = /^`(#[0-9A-Fa-f]{6})`$/.exec(c[2] ?? "");
    if (!tok || !hex) continue;
    out[tok[1]] = {
      hex: hex[1].toLowerCase(),
      onBg: num(hasUseColumn ? c[4] : c[3]),
      onSurface: num(hasUseColumn ? c[5] : c[4]),
    };
  }
  return out;
}
const D = {
  dark: parseTable(section("### 2.1", "### 2.2"), true),
  light: parseTable(section("### 2.2", "### 2.3"), false),
};

let problems = 0;
const TOL = 0.011; // DESIGN rounds to 2 decimals
const fmt = (n) => (n == null ? "  -  " : n.toFixed(2).padStart(5));

for (const theme of ["dark", "light"]) {
  const tokens = themes[theme];
  console.log(`\n=== ${theme} theme: token contrast (computed from global.css) vs DESIGN §2 ===`);
  console.log("token       hex      on bg  (DESIGN)  on surface  (DESIGN)  status");
  for (const name of COLOUR_TOKENS) {
    const hex = tokens[name];
    const ref = D[theme][name];
    const onBg = name === "bg" ? null : contrast(hex, tokens.bg);
    const onSurface = name === "bg" || name === "surface" ? null : contrast(hex, tokens.surface);
    const issues = [];
    if (!ref) issues.push("not in DESIGN");
    else {
      if (ref.hex !== hex) issues.push(`hex ${hex} != DESIGN ${ref.hex}`);
      if (ref.onBg != null && (onBg == null || Math.abs(onBg - ref.onBg) > TOL))
        issues.push("on bg differs");
      if (ref.onSurface != null && (onSurface == null || Math.abs(onSurface - ref.onSurface) > TOL))
        issues.push("on surface differs");
    }
    if (issues.length) problems++;
    console.log(
      `${name.padEnd(11)} ${hex}  ${fmt(onBg)}  (${fmt(ref?.onBg)})   ${fmt(onSurface)}     (${fmt(ref?.onSurface)})    ${issues.length ? "MISMATCH: " + issues.join("; ") : "matches"}`,
    );
  }

  // pairs that are not tokens
  const t = tokens;
  const btn = contrast(t.bg, t.accent);
  console.log(
    `primary button: text (bg) on accent  ${btn.toFixed(2)}  ${btn >= 4.5 ? "AA ok" : "BELOW AA"}`,
  );
  if (btn < 4.5) problems++;
  // Badge fills (global.css --badge-*-bg): a 12% tint, except the light Silver Medal badge, whose fill is `bg`.
  for (const [name, colour, plainFillInLight] of [
    ["warning (Silver Medal)", t.warning, true],
    ["accent-2 (Hackathon)", t["accent-2"], false],
  ]) {
    for (const base of ["bg", "surface"]) {
      const plain = theme === "light" && plainFillInLight;
      const fill = plain ? t.bg : blend(colour, t[base], 0.12);
      const r = contrast(colour, fill);
      console.log(
        `badge ${name} text on ${plain ? "its white fill" : "its 12% tint"} over ${base}  ${r.toFixed(2)}  ${r >= 4.5 ? "AA ok" : "BELOW AA"}`,
      );
      if (r < 4.5) problems++;
    }
  }
  // outline badges (team, research, open source): coloured text straight on the page or card
  for (const name of ["warning", "accent", "muted"]) {
    for (const base of ["bg", "surface"]) {
      const r = contrast(t[name], t[base]);
      console.log(
        `outline badge text ${name} on ${base}  ${r.toFixed(2)}  ${r >= 4.5 ? "AA ok" : "BELOW AA"}`,
      );
      if (r < 4.5) problems++;
    }
  }
}

// DESIGN rule: `subtle` is for large text and icons only; just report it, DESIGN already says so.
console.log(problems ? `\n${problems} problem(s)` : "\nAll tokens match DESIGN §2.");
process.exit(problems ? 1 : 0);
