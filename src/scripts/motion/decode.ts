// Section eyebrows scramble into their text as they scroll into view, once (DESIGN §9.2). The type is monospace, so
// nothing moves. Those already on screen when this starts are left alone: they have been read.
const GLYPHS = "!<>-_\\/[]{}=+*^?#";
const TIME = 450; // ms

export function decode() {
  const known = new WeakSet<Element>();
  const running = new Set<() => void>();

  const scramble = (el: HTMLElement) => {
    const final = el.textContent?.trim() ?? "";
    const shown = document.createElement("span");
    shown.setAttribute("aria-hidden", "true");
    const spoken = document.createElement("span");
    spoken.className = "sr-only";
    spoken.textContent = final;
    el.replaceChildren(shown, spoken);
    const start = performance.now();
    let frame = 0;
    const end = () => {
      cancelAnimationFrame(frame);
      el.textContent = final;
      running.delete(end);
    };
    const tick = (now: number) => {
      const t = (now - start) / TIME;
      if (t >= 1) return end();
      const solved = Math.floor(Math.max(t, 0) * final.length);
      shown.textContent = [...final]
        .map((c, i) =>
          i < solved || c === " " ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
        )
        .join("");
      frame = requestAnimationFrame(tick);
    };
    running.add(end);
    tick(start);
  };

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const first = !known.has(entry.target);
      known.add(entry.target);
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (!first) scramble(entry.target as HTMLElement);
    }
  });
  document
    .querySelectorAll("p.text-eyebrow, h2.text-eyebrow")
    .forEach((el) => observer.observe(el));

  return () => {
    observer.disconnect();
    running.forEach((end) => end());
  };
}
