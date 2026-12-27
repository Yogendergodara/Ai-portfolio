// The script every page loads (besides the small theme script in <head>). No library; Astro bundles and minifies it.
//   - theme toggle and "Pause motion" (delegated click handlers, any number of buttons)
//   - copy email, the IST clock, the highlight of the bottom navigation
//   - one IntersectionObserver: reveal on scroll, count-up, terminal replay, pause of CSS loops off screen
//   - cursor spotlight (one delegated pointermove listener, rAF-throttled, pointer devices only)
// Heavier motion lives in motion/ and is imported after the page is idle. Everything is progressive enhancement:
// the HTML already holds the final text and visible content; with reduced motion nothing is animated and the
// final state is shown at once.

const root = document.documentElement;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const paused = () => root.dataset.motion === "paused";

// Makes a page change inside a View Transition, with `mark` on <html> while it runs; at once with motion off.
const swap = (mark: string, change: () => void) => {
  if (reduceMotion || paused() || !document.startViewTransition) return change();
  root.classList.add(mark);
  const run = document.startViewTransition(change);
  run.ready.catch(Boolean); // cut short (a second click, a resize): the change is made all the same
  void run.finished.finally(() => root.classList.remove(mark));
};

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
  try {
    localStorage.setItem("theme", next);
  } catch {
    /* storage blocked: the choice just does not persist */
  }
  swap("theme-fade", () => {
    root.dataset.theme = next;
    syncToggles();
  });
});

// ------------------------------------------------------------------------------------------ pause motion
const syncMotion = () => {
  const on = paused();
  document.querySelectorAll<HTMLElement>("[data-motion-toggle]").forEach((b) => {
    const name = (on ? b.dataset.play : b.dataset.pause) ?? "";
    b.setAttribute("aria-label", name);
    b.title = name;
  });
  // The flowing dashes are inside the diagram images: each SVG pauses them when addressed with `#paused`. The
  // query is needed too: Chrome keeps drawing the loaded image when only the fragment changes.
  const address = (url: string) =>
    url.replace(/\?paused#paused$/, "") + (on ? "?paused#paused" : "");
  document.querySelectorAll<HTMLImageElement>("img[data-diagram]").forEach((img) => {
    const src = img.getAttribute("src") ?? "";
    if (src !== address(src)) img.setAttribute("src", address(src));
  });
  document
    .querySelectorAll<HTMLAnchorElement>("a[data-diagram]")
    .forEach((a) => a.setAttribute("href", address(a.getAttribute("href") ?? "")));
};
syncMotion();
document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element) || !event.target.closest("[data-motion-toggle]")) return;
  const state = paused() ? "on" : "paused";
  // Stopping or starting everything re-lays out the page: the press is painted first, so the click stays quick.
  requestAnimationFrame(() =>
    setTimeout(() => {
      root.classList.add("entered"); // the entrance does not replay when motion comes back
      root.dataset.motion = state;
      try {
        localStorage.setItem("motion", state);
      } catch {
        /* storage blocked: the choice just does not persist */
      }
      syncMotion();
      document.dispatchEvent(new Event("motionchange"));
    }),
  );
});

// ------------------------------------------------------------------------------------------ Bento or List
const views = document.querySelectorAll<HTMLElement>("[data-view-set]");
const shown = () => root.dataset.view ?? "bento";
const syncViews = () =>
  views.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.viewSet === shown())));
syncViews();
document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const view = event.target.closest<HTMLElement>("[data-view-set]")?.dataset.viewSet;
  if (!view || view === shown()) return;
  const apply = () => {
    root.dataset.view = view;
    syncViews();
    document.dispatchEvent(new Event("motionchange")); // the scroll effects measure the page again
  };
  try {
    localStorage.setItem("view", view);
  } catch {
    /* storage blocked: the choice just does not persist */
  }
  swap("wash", apply);
});

// ------------------------------------------------------------------------------------------ copy email
document.addEventListener("click", async (event) => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest<HTMLElement>("[data-copy]");
  if (!button) return;
  const status = button.closest("[data-copy-scope]")?.querySelector("[data-copy-status]");
  let message = button.dataset.done ?? "";
  try {
    await navigator.clipboard.writeText(button.dataset.copy ?? "");
  } catch {
    message = button.dataset.failed ?? "";
  }
  if (status) status.textContent = message;
});

// ------------------------------------------------------------------------------------------ IST clock
const clocks = document.querySelectorAll<HTMLTimeElement>("time[data-ist]");
if (clocks.length) {
  const format = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const tick = () => {
    const now = new Date();
    clocks.forEach((clock) => {
      clock.textContent = `${format.format(now)} ${clock.dataset.suffix}`;
      clock.dateTime = now.toISOString();
    });
    setTimeout(tick, 60_000 - (now.getTime() % 60_000)); // on the minute
  };
  tick();
}

// ------------------------------------------------------------------------------------------ bottom navigation
// On the home page the highlight follows the section in view. Elsewhere it stays where the page put it.
// Observers, not scroll handlers: reading positions here would force a layout of the whole page during load
// (mobile browsers fire `resize` right after it), which was the longest task of the page.
const pill = document.querySelector<HTMLElement>("[data-pill]");
if (pill && "IntersectionObserver" in window) {
  const links = [...pill.querySelectorAll<HTMLAnchorElement>("a[data-section]")];
  const targets = links.map((a) => document.getElementById(a.dataset.section ?? ""));
  if (targets.some(Boolean)) {
    const passed = new Set<Element>(); // sections whose top is above a line 40 % down the screen
    let atEnd = false;
    const mark = () => {
      let active = 0;
      targets.forEach((el, i) => {
        if (el && passed.has(el)) active = i;
      });
      if (atEnd) active = links.length - 1; // the last section can be too short to reach that line
      pill.style.setProperty("--i", String(active));
      links.forEach((a, i) => {
        if (i === active) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    };
    // The observed area reaches far above the screen, so "intersecting" means "starts above the line".
    const line = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) passed.add(entry.target);
          else passed.delete(entry.target);
        }
        mark();
      },
      { rootMargin: "100000px 0px -60% 0px" },
    );
    targets.forEach((el) => el && line.observe(el));
    const footer = document.querySelector("footer");
    if (footer) {
      new IntersectionObserver(
        ([entry]) => {
          atEnd = entry.intersectionRatio >= 0.95;
          mark();
        },
        { threshold: [0, 0.95] },
      ).observe(footer);
    }
  }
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
    if (paused()) return void (el.textContent = final);
    // rAF hands over the frame's start time, which can be a hair earlier than `start`: clamp at 0
    const t = Math.min(Math.max((now - start) / 750, 0), 1);
    el.textContent = t < 1 ? prefix + format.format(target * easeOut(t)) + suffix : final;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// The project reel (motion/scroll.ts) asks for a card's numbers when that card comes to the front.
document.addEventListener("countup", (event) => {
  const el = event.target as HTMLElement;
  el.dataset.played = "1";
  countUp(el);
});

// ------------------------------------------------------------------------------------------ terminal replay
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function playTerminal(pre: HTMLElement) {
  const lines = [...pre.querySelectorAll<HTMLElement>("[data-line]")];
  const texts = lines.map((l) => l.textContent ?? "");
  // Keep the exact (fractional) height of the terminal and of every line block while the text is blank. On a
  // narrow screen a line wraps to several rows, so a blank one-row block would grow and push the next ones down.
  // Layout heights (computed style), not getBoundingClientRect: the tile may still be scaled by its entrance.
  const hold = (el: HTMLElement) => (el.style.minHeight = getComputedStyle(el).height);
  hold(pre);
  lines.forEach((l) => hold(l.parentElement as HTMLElement));
  lines.forEach((l) => (l.textContent = ""));
  pre.classList.add("go");
  for (const [i, line] of lines.entries()) {
    if (paused()) break;
    if (line.dataset.line === "cmd") {
      // The typing caret is a character at the end of the typed text (a moving element would count as layout
      // shift); the blinking caret appears after the last line, once the replay is done.
      let typed = "";
      for (const ch of texts[i]) {
        if (paused()) break;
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
  lines.forEach((l, i) => (l.textContent = texts[i])); // complete, also if motion was paused half-way
  pre.classList.add("done"); // the caret keeps blinking
}

// ------------------------------------------------------------------------------------------ one observer
const watched = document.querySelectorAll<HTMLElement>(
  "[data-reveal], [data-count], [data-terminal], [data-loop]",
);

if (reduceMotion || paused() || !("IntersectionObserver" in window)) {
  // Final state at once: nothing hidden, nothing animated.
  watched.forEach((el) => el.classList.add("is-visible", "go"));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        if ("loop" in el.dataset) el.classList.toggle("in-view", entry.isIntersecting); // CSS loops run only on screen
        if (!entry.isIntersecting || el.dataset.played) continue;
        el.dataset.played = "1";
        if ("reveal" in el.dataset) el.classList.add("is-visible");
        if ("count" in el.dataset) {
          if (paused()) el.classList.add("go");
          else countUp(el);
        }
        if ("terminal" in el.dataset) {
          if (paused()) el.classList.add("go", "done");
          else void playTerminal(el);
        }
        if (!("loop" in el.dataset)) observer.unobserve(el);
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

// Fetch a case study before the click: on hover or focus, and featured cards as soon as they are on screen.
// Our own few lines instead of Astro's prefetch script, which costs 1 KB of the JavaScript budget.
const fetched = new Set<string>();
function prefetch(a: HTMLAnchorElement) {
  const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
  if (saveData || fetched.has(a.href)) return;
  fetched.add(a.href);
  const link = document.createElement("link");
  if (!link.relList.supports("prefetch")) return void fetch(a.href); // Safari
  link.rel = "prefetch";
  link.href = a.href;
  document.head.append(link);
}
for (const type of ["pointerover", "focusin"]) {
  document.addEventListener(type, ({ target }) => {
    const a = target instanceof Element && target.closest<HTMLAnchorElement>("a[data-prefetch]");
    if (a) prefetch(a);
  });
}
const nearby = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting) continue;
    nearby.unobserve(target);
    prefetch(target as HTMLAnchorElement);
  }
});
document.querySelectorAll('a[data-prefetch="viewport"]').forEach((a) => nearby.observe(a));
