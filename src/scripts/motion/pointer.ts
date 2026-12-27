// Mouse only (DESIGN §9.2): tiles and cards lean up to 4° towards the pointer, and the custom cursor takes over from
// the native one: a dot on the pointer and a ring that grows over links and becomes the pill over projects. The two
// elements are in the layout; their looks and the ring's lag are CSS.
const TILT = 4; // degrees

export function pointer() {
  const root = document.documentElement;
  const dot = document.querySelector<HTMLElement>(".cur-dot")!;
  const ring = document.querySelector<HTMLElement>(".cur-ring")!;
  const off = new AbortController();
  const options = { passive: true, signal: off.signal };
  let tile: HTMLElement | null = null;
  let last: PointerEvent | null = null;
  let seen: EventTarget | null = null;
  let frame = 0;
  root.classList.add("tilting");

  const level = () => {
    tile?.style.removeProperty("transform");
    tile = null;
  };
  // What is under the pointer. Over a button or a metric link inside a project the pill would promise the wrong thing.
  const look = (target: EventTarget | null) => {
    if (target === seen) return;
    seen = target;
    const el = target as Element;
    const project = !el.closest(".card-link, button") && el.closest<HTMLElement>("[data-cursor]");
    ring.textContent = project ? project.dataset.cursor! : "";
    ring.dataset.on = project ? "pill" : el.closest("a, button, summary") ? "link" : "";
  };
  const apply = () => {
    frame = 0;
    if (!last) return;
    const { clientX: x, clientY: y, target } = last;
    const hit = (target as Element).closest<HTMLElement>(".bento > *, .card-interactive");
    if (hit !== tile) level();
    tile = hit;
    if (tile) {
      const box = tile.getBoundingClientRect();
      const across = (x - box.left) / box.width - 0.5;
      const down = (y - box.top) / box.height - 0.5;
      tile.style.transform = `perspective(900px) rotateX(${(-2 * TILT * down).toFixed(2)}deg) rotateY(${(2 * TILT * across).toFixed(2)}deg)`;
    }
    look(target);
    dot.style.translate = ring.style.translate = `${x}px ${y}px`;
    ring.classList.toggle("flip", x > innerWidth - 260); // the pill opens to the left near the right edge
    root.classList.add("cursor-on");
  };
  // Back to the native cursor: the pointer left the window, a finger, or a key (so no focus ring is ever covered).
  const out = () => {
    last = null;
    level();
    root.classList.remove("cursor-on");
  };
  const move = (event: PointerEvent) => {
    if (event.pointerType === "touch") return out();
    last = event;
    frame ||= requestAnimationFrame(apply);
  };
  document.addEventListener("pointermove", move, options);
  document.addEventListener("pointerdown", move, options);
  // Also sent after a scroll has brought something else under a pointer that did not move.
  document.addEventListener("pointerover", (event) => look(event.target), options);
  document.addEventListener("keydown", out, options);
  root.addEventListener("pointerleave", out, options);
  addEventListener("scroll", level, options);

  return () => {
    cancelAnimationFrame(frame);
    off.abort();
    root.classList.remove("tilting");
    out();
  };
}
