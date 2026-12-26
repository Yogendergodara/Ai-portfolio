// Draws the static globe shown in the hero where the live one does not run (phones, reduced motion, no JS, no
// WebGL): src/assets/globe-dots.svg, an orthographic view centred on India, land as dots. The world map is the
// 256x128 land/sea texture inside cobe (MIT), the same one the live globe uses; it has no political borders.
// Run after changing the view: node scripts/gen-globe.mjs
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const require = createRequire(import.meta.url);
const bundle = await readFile(require.resolve("cobe"), "utf8");
const png = Buffer.from(bundle.match(/data:image\/png;base64,([A-Za-z0-9+/=]+)/)[1], "base64");
const { data: map, info } = await sharp(png)
  .greyscale()
  .raw()
  .toBuffer({ resolveWithObject: true });

const LAT0 = (20 * Math.PI) / 180; // the middle of the view: India
const LON0 = (79 * Math.PI) / 180;
const SAMPLES = 9000;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

let path = "";
for (let i = 0; i < SAMPLES; i++) {
  // Even spread over the sphere (Fibonacci lattice).
  const lat = Math.asin(1 - (2 * (i + 0.5)) / SAMPLES);
  const lon = ((i * GOLDEN) % (2 * Math.PI)) - Math.PI;
  const u = Math.floor(((lon + Math.PI) / (2 * Math.PI)) * info.width) % info.width;
  const v = Math.min(info.height - 1, Math.floor((0.5 - lat / Math.PI) * info.height));
  if (map[v * info.width + u] < 128) continue; // sea
  const front =
    Math.sin(LAT0) * Math.sin(lat) + Math.cos(LAT0) * Math.cos(lat) * Math.cos(lon - LON0);
  if (front <= 0.05) continue; // the far side
  const x = 100 * Math.cos(lat) * Math.sin(lon - LON0);
  const y =
    -100 * (Math.cos(LAT0) * Math.sin(lat) - Math.sin(LAT0) * Math.cos(lat) * Math.cos(lon - LON0));
  path += `M${x.toFixed(1)} ${y.toFixed(1)}h0`;
}

// Black on transparent: the page uses it as a CSS mask, so the dots take the theme's colour.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-102 -102 204 204"><path d="${path}" stroke="#000" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>\n`;
const out = fileURLToPath(new URL("../src/assets/globe-dots.svg", import.meta.url));
await writeFile(out, svg);
console.log(`globe-dots.svg: ${svg.length} bytes`);
