// Convert a screenshot to WebP: width <= 1600 px, size <= 120 KB (lowers quality until it fits).
// Usage: node scripts/to-webp.mjs in.png out.webp [maxWidth]
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const [input, output, maxWidth = "1600"] = process.argv.slice(2);
if (!input || !output) {
  console.error("usage: node scripts/to-webp.mjs in.png out.webp [maxWidth]");
  process.exit(1);
}
const LIMIT = 120 * 1024;
const src = await readFile(input);
const meta = await sharp(src).metadata();
const width = Math.min(meta.width ?? 1600, Number(maxWidth));
let q = 82;
let buf;
for (; q >= 40; q -= 6) {
  buf = await sharp(src)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: q, effort: 6 })
    .toBuffer();
  if (buf.length <= LIMIT) break;
}
if (buf.length > LIMIT) {
  // still too big: shrink the width step by step
  for (let w = width - 100; w >= 800 && buf.length > LIMIT; w -= 100) {
    buf = await sharp(src).resize({ width: w }).webp({ quality: 60, effort: 6 }).toBuffer();
  }
}
await writeFile(output, buf);
const out = await sharp(buf).metadata();
console.log(
  `${output}: ${out.width}x${out.height}, ${(buf.length / 1024).toFixed(1)} KB (quality ${q})`,
);
if (buf.length > LIMIT) {
  console.error("WARNING: still above 120 KB");
  process.exit(2);
}
