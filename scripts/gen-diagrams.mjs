// Generates src/content/projects/<slug>/architecture.svg from <slug>/diagram.json, in the shared
// style of docs/DESIGN.md §7: 1600x1000 canvas, surface-2 background, rounded boxes whose fill is
// 10% of the stroke colour, one colour meaning per kind, left-to-right flow, max 9 boxes.
// Run: node scripts/gen-diagrams.mjs   (then it optimises every SVG with SVGO)
//
// diagram.json:
//   { "boxes": [{ "id", "label", "note"?, "kind": "code|llm|verify|human|infra", "col": 0, "row": 0 }],
//     "edges": [["from", "to", "optional edge label"]] }
// `row` may be fractional (e.g. 0.5) to centre a box between two rows.
// Every edge is drawn as animated dashes (DESIGN §9.1): cyan, or violet when it touches an `llm` box.
import { readdir, readFile, writeFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { optimize } from "svgo";

const ROOT = fileURLToPath(new URL("../src/content/projects/", import.meta.url));
const W = 1600;
const H = 1000;
const BG = "#151D31";
const TEXT = "#E8ECF4";
const MUTED = "#9AA4B8";
const KINDS = {
  code: { color: "#22D3EE", name: "Deterministic code" },
  llm: { color: "#A78BFA", name: "LLM / AI model" },
  verify: { color: "#34D399", name: "Verification / output" },
  human: { color: "#FBBF24", name: "Human or decision point" },
  infra: { color: "#9AA4B8", name: "Infrastructure / data" },
};
const SANS = "Inter, 'Segoe UI', system-ui, sans-serif";
const MONO = "'JetBrains Mono', ui-monospace, Consolas, monospace";

const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function wrap(text, maxChars) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const w of words) {
    if ((line + " " + w).trim().length > maxChars && line) {
      lines.push(line);
      line = w;
    } else line = (line + " " + w).trim();
  }
  if (line) lines.push(line);
  return lines;
}

function build(spec, slug) {
  const { boxes, edges = [] } = spec;
  if (boxes.length > 9) throw new Error(`${slug}: more than 9 boxes`);
  const ids = new Set(boxes.map((b) => b.id));
  for (const [a, b] of edges)
    if (!ids.has(a) || !ids.has(b)) throw new Error(`${slug}: bad edge ${a}->${b}`);
  for (const b of boxes) if (!KINDS[b.kind]) throw new Error(`${slug}: bad kind ${b.kind}`);

  const cols = Math.max(...boxes.map((b) => b.col)) + 1;
  const rows = Math.max(...boxes.map((b) => b.row)) + 1;
  const padX = 64;
  const top = 64;
  const legendH = 120;
  const colW = (W - 2 * padX) / cols;
  const boxW = Math.min(colW - 96, 320);
  const innerChars = Math.floor((boxW - 36) / 10.6); // 18px Inter semi-bold
  const noteChars = Math.floor((boxW - 36) / 8.6); // 14px mono

  for (const b of boxes) {
    b.labelLines = wrap(b.label, innerChars).slice(0, 3);
    b.noteLines = b.note ? wrap(b.note, noteChars).slice(0, 4) : [];
  }
  const boxH = Math.max(
    ...boxes.map(
      (b) =>
        22 +
        b.labelLines.length * 24 +
        (b.noteLines.length ? 10 + b.noteLines.length * 19 : 0) +
        18,
    ),
    110,
  );
  const rowH = (H - top - legendH) / Math.max(rows, 1);
  for (const b of boxes) {
    b.x = padX + colW * b.col + (colW - boxW) / 2;
    b.cy = top + rowH * (b.row + 0.5);
    b.y = b.cy - boxH / 2;
  }
  const byId = Object.fromEntries(boxes.map((b) => [b.id, b]));

  let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">`;
  // Live edges (DESIGN §9.1): dashes flow along every arrow, 1.2 s linear, forever. The main path is cyan,
  // an edge into or out of an LLM step is violet. The reduced-motion rule lives INSIDE the SVG, so it also
  // works when the file is shown as an <img> (the OS setting is honoured there too). stroke-dashoffset is a
  // paint property: it never affects layout.
  out += `<style>.e{fill:none;stroke-width:2;stroke-dasharray:6 6;animation:f 1.2s linear infinite}@keyframes f{to{stroke-dashoffset:-12}}@media (prefers-reduced-motion:reduce){.e{animation:none}}</style>`;
  const marker = (id, color) =>
    `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${color}"/></marker>`;
  out += `<defs>${marker("ac", KINDS.code.color)}${marker("av", KINDS.llm.color)}</defs>`;
  out += `<rect width="${W}" height="${H}" fill="${BG}"/>`;

  // edges first, under the boxes
  for (const [a, b, label] of edges) {
    const s = byId[a];
    const d = byId[b];
    let x1, y1, x2, y2, path, mx, my;
    if (d.col > s.col) {
      x1 = s.x + boxW;
      y1 = s.cy;
      x2 = d.x - 4;
      y2 = d.cy;
      const dx = (x2 - x1) / 2;
      path =
        y1 === y2
          ? `M${x1} ${y1}H${x2}`
          : `M${x1} ${y1}C${x1 + dx} ${y1} ${x2 - dx} ${y2} ${x2} ${y2}`;
      mx = (x1 + x2) / 2;
      my = (y1 + y2) / 2;
    } else if (d.col === s.col) {
      const down = d.cy > s.cy;
      x1 = s.x + boxW / 2;
      y1 = down ? s.y + boxH : s.y;
      y2 = down ? d.y - 4 : d.y + boxH + 4;
      path = `M${x1} ${y1}V${y2}`;
      mx = x1;
      my = (y1 + y2) / 2;
    } else throw new Error(`${slug}: edge ${a}->${b} flows right to left`);
    const llm = s.kind === "llm" || d.kind === "llm";
    out += `<path class="e" d="${path}" stroke="${llm ? KINDS.llm.color : KINDS.code.color}" marker-end="url(#${llm ? "av" : "ac"})"/>`;
    if (label) {
      const w = label.length * 8.4 + 16;
      out += `<rect x="${mx - w / 2}" y="${my - 12}" width="${w}" height="22" rx="6" fill="${BG}"/>`;
      out += `<text x="${mx}" y="${my + 4}" text-anchor="middle" font-family="${MONO}" font-size="14" fill="${MUTED}">${esc(label)}</text>`;
    }
  }

  for (const b of boxes) {
    const k = KINDS[b.kind].color;
    out += `<rect x="${b.x}" y="${b.y}" width="${boxW}" height="${boxH}" rx="12" fill="${k}" fill-opacity=".10" stroke="${k}" stroke-width="1.5"/>`;
    let ty = b.y + 22 + 16;
    for (const l of b.labelLines) {
      out += `<text x="${b.x + 18}" y="${ty}" font-family="${SANS}" font-size="18" font-weight="600" fill="${TEXT}">${esc(l)}</text>`;
      ty += 24;
    }
    ty += b.noteLines.length ? -2 : 0;
    for (const l of b.noteLines) {
      out += `<text x="${b.x + 18}" y="${ty + 12}" font-family="${MONO}" font-size="14" fill="${MUTED}">${esc(l)}</text>`;
      ty += 19;
    }
  }

  // legend: only the kinds this diagram uses
  const used = [...new Set(boxes.map((b) => b.kind))];
  let lx = padX;
  const ly = H - 56;
  for (const kind of used) {
    const { color, name } = KINDS[kind];
    out += `<rect x="${lx}" y="${ly - 12}" width="18" height="18" rx="4" fill="${color}" fill-opacity=".10" stroke="${color}" stroke-width="1.5"/>`;
    out += `<text x="${lx + 28}" y="${ly + 2}" font-family="${SANS}" font-size="15" fill="${MUTED}">${esc(name)}</text>`;
    lx += 28 + name.length * 8.6 + 36;
  }
  out += "</svg>";
  return out;
}

// "Pause motion" cannot reach inside an <img>, but an image's address can: `…svg#paused` makes the element with that
// id the :target, and the rule below then stops the dashes. Added after SVGO, which would drop the empty group.
function pausable(svg) {
  if (!svg.includes("</style>")) throw new Error("diagram has no <style> to extend");
  return svg.replace(
    "</style>",
    '#paused:target~.e,#paused:target~* .e{animation-play-state:paused}</style><g id="paused"/>',
  );
}

const only = process.argv[2];
let count = 0;
for (const slug of await readdir(ROOT)) {
  if (only && slug !== only) continue;
  const specPath = join(ROOT, slug, "diagram.json");
  try {
    await stat(specPath);
  } catch {
    continue;
  }
  const spec = JSON.parse((await readFile(specPath, "utf8")).replace(/^\uFEFF/, ""));
  const svg = build(spec, slug);
  // SVGO 4's default preset keeps the viewBox (needed for scaling). `inlineStyles` is switched off: it would
  // copy the .e rule onto every edge as an inline style, and an inline style beats the reduced-motion rule.
  const { data } = optimize(svg, {
    multipass: true,
    plugins: [{ name: "preset-default", params: { overrides: { inlineStyles: false } } }],
  });
  const outPath = join(specPath, "..", "architecture.svg");
  await writeFile(outPath, pausable(data));
  console.log(`${slug}: ${spec.boxes.length} boxes, ${Buffer.byteLength(data)} bytes`);
  count++;
}
console.log(`${count} diagram(s) generated`);
