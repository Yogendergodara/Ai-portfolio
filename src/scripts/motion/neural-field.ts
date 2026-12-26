// The ASCII neural field behind the name (DESIGN §9.2): nodes drift, near pairs are joined by dashes drawn as
// characters. From 1024 px, where the tile has room between the role line and the pitch, twelve nodes settle there
// into the corners of three boxes (the stages of an agent, data-flow), hold, and drift off again. A canvas, no
// library. On phones, with reduced motion or paused it is one still frame: redrawing it
// all the time kept a phone's main thread busy (Lighthouse blocking time went from hundreds of ms to about 2 s).
import { loop, motionOff, onThemeChange } from "./env";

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
const BOX = 34; // px: height of a stage's box

/** How far the flow has formed (0 to 1) at `t` seconds into the 12 s cycle: drift, settle, hold, leave. */
const formed = (t: number) => {
  const at = t % 12;
  const s = Math.max(0, Math.min(1, (at - 3) / 1.2, (9.4 - at) / 1.2));
  return s * s * (3 - 2 * s);
};

export function neuralField(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  if (!context) return;
  let width = 0;
  let height = 0;
  let nodes: Node[] = [];
  let accent = "";
  let accent2 = "";
  const labels = canvas.dataset.flow?.split("|") ?? [];
  const [, heading, pitch] = canvas.parentElement!.children; // canvas, name and role, pitch and button
  let boxes: { x: number; y: number; w: number }[] = [];
  let clock = 1.5; // the first flow forms 1.5 s after the start
  let wide = false;
  /** From 1024 px the field fades out towards the text on the left (below that the CSS masks the canvas). */
  const fade = (x: number) => (wide ? Math.max(0, Math.min(1, (x / width - 0.35) / 0.55)) : 1);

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

    // Where the flow goes: the free band between the heading block and the pitch.
    boxes = [];
    const above = heading.getBoundingClientRect();
    const top = above.bottom - box.top;
    const gap = pitch.getBoundingClientRect().top - above.bottom;
    const widths = labels.map((label) => context.measureText(label).width + 24);
    let x = above.left - box.left;
    const space = Math.min(56, (width - 2 * x - widths.reduce((a, b) => a + b, 0)) / 2);
    wide = matchMedia("(min-width: 1024px)").matches;
    if (wide && gap >= 64 && space >= 24) {
      boxes = widths.map((w) => {
        const here = { x, y: top + (gap - BOX) / 2, w };
        x += w + space;
        return here;
      });
    }
  };

  /** A line of dash characters from a to b. */
  const link = (a: { x: number; y: number }, b: { x: number; y: number }, alpha: number) => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const length = Math.hypot(dx, dy);
    const slope = Math.abs(dy / (dx || 0.001));
    const dash = slope < 0.4 ? "-" : slope > 2.4 ? "|" : dx * dy > 0 ? "\\" : "/";
    context.globalAlpha = alpha;
    for (let d = STEP; d < length - STEP / 2; d += STEP) {
      context.fillText(dash, a.x + (dx * d) / length, a.y + (dy * d) / length);
    }
  };

  const draw = () => {
    context.clearRect(0, 0, width, height);
    context.fillStyle = accent;
    // With motion off the desktop still frame shows the flow formed.
    const s = boxes.length ? (motionOff() ? 1 : formed(clock)) : 0;
    const at = nodes.map((n, i) => {
      const b = boxes[i >> 2]; // nodes 0-11: four corners each of three boxes
      if (!b) return n;
      const x = b.x + (i & 1 ? b.w : 0);
      const y = b.y + (i & 2 ? BOX : 0);
      return { x: n.x + (x - n.x) * s, y: n.y + (y - n.y) * s, mark: n.mark };
    });
    for (const [i, a] of at.entries()) {
      for (const [j, b] of at.slice(i + 1).entries()) {
        const length = Math.hypot(b.x - a.x, b.y - a.y);
        const corner = boxes.length && Math.min(i, i + 1 + j) < 12;
        // the field stays dimmer than the flow, which is drawn at full strength
        const alpha = 0.6 * (1 - length / LINK) * (corner ? 1 - s : 1) * fade((a.x + b.x) / 2);
        if (length <= LINK && alpha > 0) link(a, b, alpha);
      }
    }
    if (s) {
      boxes.forEach((b, i) => {
        const [p, q, r, t] = at.slice(i * 4, i * 4 + 4);
        for (const [from, to] of [
          [p, q],
          [r, t],
          [p, r],
          [q, t],
        ])
          link(from, to, s);
        const next = boxes[i + 1];
        if (!next) return;
        const y = b.y + BOX / 2;
        link({ x: b.x + b.w, y }, { x: next.x, y }, s);
        context.globalAlpha = s;
        context.fillText(">", next.x - 8, y);
      });
    }
    context.fillStyle = accent2;
    for (const [i, n] of at.entries()) {
      context.globalAlpha = boxes.length && i < 12 ? Math.max(s, fade(n.x)) : fade(n.x);
      context.fillText(n.mark, n.x, n.y);
    }
    // The labels go last, on a cleared strip, so that no field character crosses a word.
    context.fillStyle = accent;
    context.globalAlpha = s;
    boxes.forEach((b, i) => {
      if (!s) return;
      context.clearRect(b.x + 8, b.y + BOX / 2 - 8, b.w - 16, 16);
      context.fillText(labels[i], b.x + b.w / 2, b.y + BOX / 2);
    });
    context.globalAlpha = 1;
  };

  readColours();
  // Fires once as soon as it observes, so this also draws the first frame (and only once).
  const observer = new ResizeObserver(() => {
    resize();
    draw();
  });
  observer.observe(canvas);
  observer.observe(pitch); // moves when the web font arrives
  document.addEventListener("motionchange", draw); // paused: redraw as the still frame
  onThemeChange(() => {
    readColours();
    draw();
  });
  if (!matchMedia("(min-width: 768px)").matches) return;
  loop(canvas, (seconds) => {
    clock += seconds;
    for (const n of nodes) {
      n.x += n.vx * seconds;
      n.y += n.vy * seconds;
      if (n.x < 0 || n.x > width) n.vx *= -1;
      if (n.y < 0 || n.y > height) n.vy *= -1;
    }
    draw();
  });
}
