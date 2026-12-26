// Dev helper: render an SVG to PNG so a diagram can be looked at. Usage: node scripts/svg-to-png.mjs in.svg out.png [width]
import sharp from "sharp";

const [input, output, width = "1600"] = process.argv.slice(2);
if (!input || !output) {
  console.error("usage: node scripts/svg-to-png.mjs in.svg out.png [width]");
  process.exit(1);
}
await sharp(input, { density: 96 })
  .resize({ width: Number(width) })
  .png()
  .toFile(output);
console.log(`wrote ${output}`);
