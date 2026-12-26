// Writes public/resume.pdf: a one-page PLACEHOLDER (no personal data, no phone number).
// Replace the file with the real resume once the owner supplies a version without a phone number.
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const out = fileURLToPath(new URL("../public/resume.pdf", import.meta.url));
const text = [
  "Yogender Godara - AI Engineer",
  "Resume: placeholder file.",
  "The current resume is available on request.",
  "Contact: github.com/Yogendergodara",
];
const content =
  "BT /F1 20 Tf 72 740 Td (" +
  text[0] +
  ") Tj ET\n" +
  text
    .slice(1)
    .map((t, i) => `BT /F1 13 Tf 72 ${700 - i * 24} Td (${t}) Tj ET`)
    .join("\n");

const objs = [
  "<< /Type /Catalog /Pages 2 0 R >>",
  "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
  "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
  `<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}\nendstream`,
  "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
];
let pdf = "%PDF-1.4\n";
const offsets = [];
objs.forEach((o, i) => {
  offsets.push(Buffer.byteLength(pdf));
  pdf += `${i + 1} 0 obj\n${o}\nendobj\n`;
});
const xref = Buffer.byteLength(pdf);
pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
pdf += offsets.map((o) => String(o).padStart(10, "0") + " 00000 n \n").join("");
pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
await writeFile(out, pdf, "latin1");
console.log(`wrote ${out} (${pdf.length} bytes)`);
