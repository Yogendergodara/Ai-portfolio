// The site's only client script (besides the 400-byte theme script in <head>). Astro bundles and minifies it.
//   - theme toggle (one delegated click handler, any number of toggles)
//   - one IntersectionObserver: reveal on scroll, count-up, terminal replay, pause of the animated border
//   - phone menu: close after a choice, on Escape, on a click outside
//   - cursor spotlight (one delegated pointermove listener, rAF-throttled, pointer devices only)
// Everything is progressive enhancement: the HTML already holds the final text and visible content; with
// reduced motion nothing is animated and the final state is shown at once. Only transform and opacity
// animate in CSS; the count-up changes text, which never changes the width (min-width in ch + tabular-nums).

const root = document.documentElement;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ------------------------------------------------------------------------------------------ theme toggle
const syncToggles = () => {
  const dark = root.dataset.theme !== "light";
  document
    .querySelectorAll("[data-theme-toggle]")
    .forEach((b) => b.setAttribute("aria-pressed", String(dark)));
};
syncToggles();
document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element) || !event.target.closest("[data-theme-toggle]")) return;
  const next = root.dataset.theme === "light" ? "dark" : "light";
  root.classList.add("theme-fade"); // 200 ms colour cross-fade, removed again below
  root.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch {
    /* storage blocked: the choice just does not persist */
  }
  syncToggles();
  setTimeout(() => root.classList.remove("theme-fade"), 250);
});

// ------------------------------------------------------------------------------------------ phone menu
// <details> opens and closes by itself; this only closes it after a choice, on Escape and on a click elsewhere.
const menu = document.querySelector<HTMLDetailsElement>("[data-menu]");
if (menu) {
  document.addEventListener("click", (event) => {
    const target = event.target as Element;
    if (!menu.contains(target) || target.closest("a")) menu.open = false;
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !menu.open) return;
    menu.open = false;
    menu.querySelector("summary")?.focus();
  });
}

// ------------------------------------------------------------------------------------------ count-up
const easeOut = (t: number) => 1 - (1 - t) ** 3;

function countUp(el: HTMLElement) {
  const final = el.textContent ?? "";
  const target = Number(el.dataset.count);
  const decimals = Number(el.dataset.decimals ?? 0);
  const prefix = el.dataset.prefix ?? "";
  const suffix = el.dataset.suffix ?? "";
  const format = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: el.dataset.grouped === "true",
  });
  el.textContent = prefix + format.format(0) + suffix;
  el.classList.add("go"); // visible again (it is held back until now, see global.css)
  const start = performance.now();
  const step = (now: number) => {
    // rAF hands over the frame's start time, which can be a hair earlier than `start`: clamp at 0
    const t = Math.min(Math.max((now - start) / 900, 0), 1);
    el.textContent = t < 1 ? prefix + format.format(target * easeOut(t)) + suffix : final;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ------------------------------------------------------------------------------------------ terminal replay
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function playTerminal(pre: HTMLElement) {
  const lines = [...pre.querySelectorAll<HTMLElement>("[data-line]")];
  const texts = lines.map((l) => l.textContent ?? "");
  // Keep the exact (fractional) height of the terminal and of every line block while the text is blank. On a
  // narrow screen a line wraps to several rows, so a blank one-row block would grow and push the next ones down.
  pre.style.minHeight = `${pre.getBoundingClientRect().height}px`;
  for (const l of lines) {
    const block = l.parentElement as HTMLElement;
    block.style.minHeight = `${block.getBoundingClientRect().height}px`;
  }
  lines.forEach((l) => (l.textContent = ""));
  pre.classList.add("go");
  for (const [i, line] of lines.entries()) {
    if (line.dataset.line === "cmd") {
      // The typing caret is a character at the end of the typed text (a moving element would count as layout
      // shift); the blinking caret appears after the last line, once the replay is done.
      let typed = "";
      for (const ch of texts[i]) {
        typed += ch;
        line.textContent = `${typed}▌`;
        await wait(35); // 35 ms per typed character
      }
      line.textContent = typed;
      await wait(250);
    } else {
      line.textContent = texts[i]; // output appears at once, like a real terminal
      await wait(300);
    }
  }
  pre.classList.add("done"); // the caret keeps blinking
}

// ------------------------------------------------------------------------------------------ one observer
const watched = document.querySelectorAll<HTMLElement>(
  "[data-reveal], [data-count], [data-terminal], [data-border-anim]",
);

if (reduceMotion || !("IntersectionObserver" in window)) {
  // Final state at once: nothing hidden, nothing animated.
  watched.forEach((el) => el.classList.add("is-visible", "go"));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        if ("borderAnim" in el.dataset) el.classList.toggle("in-view", entry.isIntersecting); // runs only on screen
        if (!entry.isIntersecting || el.dataset.played) continue;
        el.dataset.played = "1";
        if ("reveal" in el.dataset) el.classList.add("is-visible");
        if ("count" in el.dataset) countUp(el);
        if ("terminal" in el.dataset) void playTerminal(el);
        if (!("borderAnim" in el.dataset)) observer.unobserve(el);
      }
    },
    { threshold: 0.15 },
  );
  watched.forEach((el) => observer.observe(el));
}

// ------------------------------------------------------------------------------------------ cursor spotlight
if (matchMedia("(hover: hover)").matches) {
  let frame = 0;
  let card: HTMLElement | null = null;
  let x = 0;
  let y = 0;
  document.addEventListener(
    "pointermove",
    (event) => {
      const hit = (event.target as Element).closest<HTMLElement>("[data-spotlight]");
      if (!hit) return;
      card = hit;
      x = event.clientX;
      y = event.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!card) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--x", `${x - rect.left}px`);
        card.style.setProperty("--y", `${y - rect.top}px`);
      });
    },
    { passive: true },
  );
}
