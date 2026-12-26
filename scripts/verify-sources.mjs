// Checks that every metric on the site is backed by its source (docs/CONTENT.md rule: no number without a source).
// For each project metric (value, label, source) in src/content/projects/*/index.mdx it finds the matching
// entry in scripts/source-evidence/<slug>.json, fetches the source from GitHub, and confirms that
//   1. the URL answers HTTP 200 (and a #anchor matches a real heading of the README),
//   2. the quoted evidence text really appears in that source, and
//   3. the metric value itself appears inside the evidence text.
// Needs network. Run: node scripts/verify-sources.mjs   (exit code 1 if anything is not confirmed)
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import { campaignTerminal } from "../src/data/terminal.ts";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const PROJECTS = join(ROOT, "src/content/projects");
const EVIDENCE = join(ROOT, "scripts/source-evidence");
const OWNER = "Yogendergodara";

const cache = new Map();
async function get(url, json = false) {
  const key = url;
  if (!cache.has(key)) {
    cache.set(
      key,
      fetch(url, {
        headers: {
          "user-agent": "portfolio-source-check",
          // Optional: lifts the GitHub API limit (60 requests/hour without a token).
          ...(process.env.GITHUB_TOKEN && url.startsWith("https://api.github.com/")
            ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
            : {}),
        },
      }).then(async (r) => ({
        ok: r.ok,
        status: r.status,
        body: r.ok ? (json ? await r.json() : await r.text()) : null,
      })),
    );
  }
  return cache.get(key);
}

// Normalise markdown noise so a quote can be compared with the source text.
const norm = (s) =>
  String(s)
    .replace(/\\u00a0|\u00a0/g, " ")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[*`_]/g, "")
    .replace(/\\\|/g, "|")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

// github-slugger: lowercase, drop punctuation, spaces -> hyphens, duplicates get -1, -2.
function headingSlugs(markdown) {
  const seen = new Map();
  const slugs = new Set();
  let inCode = false;
  for (const line of markdown.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) inCode = !inCode;
    if (inCode) continue;
    const m = /^#{1,6}\s+(.*?)\s*#*\s*$/.exec(line);
    if (!m) continue;
    const text = m[1].replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*`_]/g, "");
    let slug = text
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, "")
      .replace(/ /g, "-");
    const n = seen.get(slug) ?? 0;
    seen.set(slug, n + 1);
    slugs.add(n === 0 ? slug : `${slug}-${n}`);
  }
  return slugs;
}

async function loadSource(url) {
  const u = new URL(url);
  const [, owner, repo, kind, , ...path] = u.pathname.split("/");
  if (u.hostname !== "github.com" || owner !== OWNER)
    return { error: "source must be on github.com/" + OWNER };
  if (kind === "blob") {
    const raw = `https://raw.githubusercontent.com/${owner}/${repo}/main/${path.join("/")}`;
    const r = await get(raw);
    return r.ok
      ? { text: r.body, md: /\.md$/i.test(raw), raw }
      : { error: `HTTP ${r.status} for ${raw}` };
  }
  // repo page: README (+ headings) and the repo description
  const readme = await get(`https://raw.githubusercontent.com/${owner}/${repo}/main/README.md`);
  if (!readme.ok) return { error: `HTTP ${readme.status} for README of ${repo}` };
  // The description is only needed for a bare repo URL (no #anchor), e.g. the medal on the repo page.
  let description = "";
  if (!u.hash) {
    const meta = await get(`https://api.github.com/repos/${owner}/${repo}`, true);
    if (!meta.ok)
      return {
        error: `GitHub API HTTP ${meta.status} reading the repo description (rate limit? set GITHUB_TOKEN)`,
      };
    description = meta.body.description ?? "";
  }
  return {
    text: readme.body + "\n" + description,
    md: true,
    anchor: u.hash.replace(/^#/, ""),
    slugs: headingSlugs(readme.body),
  };
}

const rows = [];
let failures = 0;
for (const slug of (await readdir(PROJECTS)).sort()) {
  let mdx;
  try {
    mdx = await readFile(join(PROJECTS, slug, "index.mdx"), "utf8");
  } catch {
    continue;
  }
  const fm = parse(/^---\r?\n([\s\S]*?)\r?\n---/.exec(mdx.replace(/^\uFEFF/, ""))[1]);
  let evidence = [];
  try {
    evidence = JSON.parse(
      (await readFile(join(EVIDENCE, `${slug}.json`), "utf8")).replace(/^\uFEFF/, ""),
    );
  } catch {
    /* handled below: every metric will fail without evidence */
  }
  for (const m of fm.metrics ?? []) {
    const problems = [];
    const claim =
      evidence.find((e) => e.source === m.source && norm(e.value) === norm(m.value)) ??
      evidence.find((e) => e.source === m.source && norm(e.evidence).includes(norm(m.value)));
    if (!claim) problems.push("no evidence entry for this metric");
    const src = await loadSource(m.source);
    if (src.error) problems.push(src.error);
    else {
      if (src.anchor && !src.slugs.has(src.anchor))
        problems.push(`anchor #${src.anchor} is not a heading`);
      if (claim) {
        const ev = norm(claim.evidence);
        if (!norm(src.text).includes(ev)) problems.push("evidence quote not found in the source");
        // Every number in the metric value ("0.098 → 0.0086" has two) must appear in the evidence quote.
        const numbers = (s) =>
          (String(s).match(/\d[\d,]*(?:\.\d+)?/g) ?? []).map((n) => n.replace(/,/g, ""));
        // An entry may carry "manual": "why" when the quote spells the number in words ("two servers") or the
        // value is qualitative; the quote must still be found in the source.
        if (!claim.manual) {
          const have = new Set(numbers(claim.evidence));
          const want = numbers(m.value);
          const missing = want.filter((n) => !have.has(n));
          if (missing.length)
            problems.push(`number(s) ${missing.join(", ")} not inside the evidence quote`);
          if (!want.length)
            problems.push(
              'value has no number to check (add "manual": "why" to the evidence entry)',
            );
        }
      }
    }
    if (problems.length) failures++;
    rows.push({
      project: slug,
      value: m.value,
      label: m.label,
      status: problems.length
        ? "NOT CONFIRMED: " + problems.join("; ")
        : claim?.manual
          ? `confirmed (manual: ${claim.manual})`
          : "confirmed",
      source: m.source,
    });
  }
}

// Every radar area a project claims needs a quote (value "area:<name>"); the quote itself is checked below.
for (const slug of (await readdir(PROJECTS)).sort()) {
  const fm = parse(
    (await readFile(join(PROJECTS, slug, "index.mdx"), "utf8")).split(/^---\s*$/m)[1],
  );
  const entries = JSON.parse(
    (await readFile(join(EVIDENCE, `${slug}.json`), "utf8")).replace(/^\uFEFF/, ""),
  );
  for (const area of fm.areas ?? []) {
    if (entries.some((e) => e.value === `area:${area}`)) continue;
    console.log(`FAIL ${slug}: area "${area}" has no evidence entry`);
    failures++;
  }
}

// Every other claim in the evidence files (numbers used in the prose) must also be found in its source.
let extra = 0;
let extraFailed = 0;
for (const file of (await readdir(EVIDENCE)).filter((f) => f.endsWith(".json")).sort()) {
  const entries = JSON.parse((await readFile(join(EVIDENCE, file), "utf8")).replace(/^\uFEFF/, ""));
  for (const e of entries) {
    extra++;
    const src = await loadSource(e.source);
    const problems = [];
    if (src.error) problems.push(src.error);
    else {
      if (src.anchor && !src.slugs.has(src.anchor))
        problems.push(`anchor #${src.anchor} is not a heading`);
      if (!norm(src.text).includes(norm(e.evidence)))
        problems.push("evidence quote not found in the source");
    }
    if (problems.length) {
      extraFailed++;
      console.log(
        `FAIL claim ${file} | ${e.value} | ${e.label ?? ""}\n       ${e.source}\n       ${problems.join("; ")}`,
      );
    }
  }
}
console.log(`${extra - extraFailed}/${extra} evidence entries found in their sources`);
failures += extraFailed;

// Terminal replay (src/data/terminal.ts): every line must appear word for word, character for character
// (no normalisation at all), in the GitHub file it cites.
let termTotal = 0;
let termFailed = 0;
for (const [i, line] of campaignTerminal.lines.entries()) {
  termTotal++;
  const src = await loadSource(line.source.url);
  const problems = [];
  if (src.error) problems.push(src.error);
  else {
    if (src.anchor && !src.slugs.has(src.anchor))
      problems.push(`anchor #${src.anchor} is not a heading`);
    if (!src.text.includes(line.text)) problems.push("line not found word for word in the source");
  }
  if (problems.length) {
    termFailed++;
    console.log(
      `FAIL terminal line ${i + 1}: ${line.text}\n       ${line.source.url}\n       ${problems.join("; ")}`,
    );
  }
}
console.log(
  `${termTotal - termFailed}/${termTotal} terminal lines found word for word in their sources`,
);
failures += termFailed;

for (const r of rows)
  console.log(
    `${r.status.startsWith("confirmed") ? "ok  " : "FAIL"} ${r.project} | ${r.value} | ${r.label}\n       ${r.source}${r.status.startsWith("confirmed") ? "" : "\n       " + r.status}`,
  );
console.log(
  `\n${rows.filter((r) => r.status.startsWith("confirmed")).length}/${rows.length} metrics confirmed`,
);
process.exit(failures ? 1 : 0);
