// Local link checker for dist/ (run after `pnpm build`). CI also runs lychee on Ubuntu.
// Checks every internal href/src in every built HTML file: the target file must exist and, if the
// link has a #fragment, that id must exist in the target page. External links are not fetched here.
// Absolute http(s) links, including the canonical site URL, are skipped (the site is not live yet).
import { readdir, readFile, stat } from "node:fs/promises";
import { join, relative, resolve, sep } from "node:path";

const DIST = resolve("dist");

async function walk(dir) {
  const out = [];
  for (const name of await readdir(dir)) {
    const p = join(dir, name);
    if ((await stat(p)).isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}

async function exists(p) {
  try {
    return (await stat(p)).isFile();
  } catch {
    return false;
  }
}

async function resolveTarget(pathname) {
  const clean = decodeURIComponent(pathname).replace(/\/+$/, "");
  const candidates = [
    join(DIST, clean),
    join(DIST, clean, "index.html"),
    join(DIST, clean + ".html"),
  ];
  for (const c of candidates) if (await exists(c)) return c;
  return null;
}

const files = (await walk(DIST)).filter((f) => f.endsWith(".html"));
const idCache = new Map();
async function idsOf(file) {
  if (!idCache.has(file)) {
    const html = await readFile(file, "utf8");
    idCache.set(file, new Set([...html.matchAll(/\sid=["']([^"']+)["']/g)].map((m) => m[1])));
  }
  return idCache.get(file);
}

let checked = 0;
const errors = [];
for (const file of files) {
  const html = await readFile(file, "utf8");
  const pageUrl =
    "/" +
    relative(DIST, file)
      .split(sep)
      .join("/")
      .replace(/index\.html$/, "");
  for (const m of html.matchAll(/\s(?:href|src)=["']([^"']+)["']/g)) {
    const raw = m[1];
    if (/^(mailto:|tel:|javascript:|data:)/i.test(raw)) continue;
    if (/^https?:\/\//i.test(raw)) continue; // external, or the canonical site URL (excluded until live)
    const url = new URL(raw, "http://x" + pageUrl);
    checked++;
    const target = url.pathname === pageUrl ? file : await resolveTarget(url.pathname);
    if (!target) {
      errors.push(`${relative(DIST, file)}: broken link ${raw}`);
      continue;
    }
    if (url.hash.length > 1 && target.endsWith(".html")) {
      const id = decodeURIComponent(url.hash.slice(1));
      if (!(await idsOf(target)).has(id))
        errors.push(`${relative(DIST, file)}: missing anchor ${raw}`);
    }
  }
}

console.log(`Checked ${checked} internal links in ${files.length} HTML files.`);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("No broken internal links.");
