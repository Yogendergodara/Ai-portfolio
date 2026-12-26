// The ASCII neural field behind the name (DESIGN §9.2): nodes drift, near pairs are joined by dashes drawn as
// characters. A canvas, no library. On phones, with reduced motion or paused it is one still frame: redrawing it
// all the time kept a phone's main thread busy (Lighthouse blocking time went from hundreds of ms to about 2 s).
import { loop, onThemeChange } from "./env";

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  mark: string;
}

const LINK = 120; // px: how far apart two nodes may be and still be joined
const STEP = 14; // px between the characters of a link
const MARKS = ["o", "+", "*", "o", "+"];

export function neuralField(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  if (!context) return;
  let width = 0;
  let height = 0;
  let nodes: Node[] = [];
  let accent = "";
  let accent2 = "";

  const readColours = () => {
    const style = getComputedStyle(document.documentElement);
    accent = style.getPropertyValue("--accent").trim();
    accent2 = style.getPropertyValue("--accent-2").trim();
  };

  // A small fixed random sequence: the still frame looks the same on every visit.
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const resize = () => {
    const box = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    width = box.width;
    height = box.height;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.font = "12px ui-monospace, monospace";
    context.textAlign = "center";
    context.textBaseline = "middle";
    seed = 7;
    nodes = Array.from({ length: Math.min(48, Math.round((width * height) / 7000)) }, (_, i) => ({
      x: random() * width,
      y: random() * height,
      vx: (random() - 0.5) * 14, // px per second
      vy: (random() - 0.5) * 14,
      mark: MARKS[i % MARKS.length],
    }));
  };

  const draw = () => {
    context.clearRect(0, 0, width, height);
    context.fillStyle = accent;
    for (const [i, a] of nodes.entries()) {
      for (const b of nodes.slice(i + 1)) {
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const length = Math.hypot(dx, dy);
        if (length > LINK) continue;
        const slope = Math.abs(dy / (dx || 0.001));
        const dash = slope < 0.4 ? "-" : slope > 2.4 ? "|" : dx * dy > 0 ? "\\" : "/";
        context.globalAlpha = 1 - length / LINK;
        for (let d = STEP; d < length - STEP / 2; d += STEP) {
          context.fillText(dash, a.x + (dx * d) / length, a.y + (dy * d) / length);
        }
      }
    }
    context.globalAlpha = 1;
    context.fillStyle = accent2;
    for (const n of nodes) context.fillText(n.mark, n.x, n.y);
  };

  readColours();
  // Fires once as soon as it observes, so this also draws the first frame (and only once).
  new ResizeObserver(() => {
    resize();
    draw();
  }).observe(canvas);
  onThemeChange(() => {
    readColours();
    draw();
  });
  if (!matchMedia("(min-width: 768px)").matches) return;
  loop(canvas, (seconds) => {
    for (const n of nodes) {
      n.x += n.vx * seconds;
      n.y += n.vy * seconds;
      if (n.x < 0 || n.x > width) n.vx *= -1;
      if (n.y < 0 || n.y > height) n.vy *= -1;
    }
    draw();
  });
}
