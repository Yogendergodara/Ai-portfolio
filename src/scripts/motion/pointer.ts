// Mouse only: tiles and cards lean up to 4° towards the pointer, the primary buttons lean up to 6 px towards it
// when it comes near, and a pill follows it over projects (DESIGN §9.2).
const TILT = 4; // degrees
const PULL = 6; // px
const REACH = 40; // px around a button

const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));

export function pointer() {
  const root = document.documentElement;
  const buttons = [...document.querySelectorAll<HTMLElement>(".btn-primary")];
  let tile: HTMLElement | null = null;
  let last: PointerEvent | null = null;
  let frame = 0;
  root.classList.add("tilting");
  const tip = document.createElement("div");
  tip.className = "cursor-pill";
  tip.setAttribute("aria-hidden", "true");
  tip.hidden = true;
  document.body.append(tip);

  const level = () => {
    if (tile) tile.style.removeProperty("transform");
    tile = null;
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
    // Over a button or another link the pill would be in the way, and would promise the wrong thing.
    const over = (target as Element).closest(".card-link, button")
      ? null
      : (target as Element).closest<HTMLElement>("[data-cursor]");
    tip.hidden = !over;
    if (over) {
      tip.textContent = over.dataset.cursor ?? "";
      tip.style.translate = `${Math.min(x + 16, innerWidth - tip.offsetWidth - 24)}px ${y + 18}px`;
    }
    for (const button of buttons) {
      const box = button.getBoundingClientRect();
      const near =
        x > box.left - REACH &&
        x < box.right + REACH &&
        y > box.top - REACH &&
        y < box.bottom + REACH;
      if (near) {
        const dx = clamp((x - box.left - box.width / 2) * 0.2, PULL);
        const dy = clamp((y - box.top - box.height / 2) * 0.2, PULL);
        button.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
      } else button.style.removeProperty("translate");
    }
  };
  const move = (event: PointerEvent) => {
    last = event;
    frame ||= requestAnimationFrame(apply);
  };
  const out = () => {
    last = null;
    level();
    tip.hidden = true;
    buttons.forEach((b) => b.style.removeProperty("translate"));
  };
  document.addEventListener("pointermove", move, { passive: true });
  root.addEventListener("pointerleave", out);
  addEventListener("scroll", out, { passive: true });

  return () => {
    cancelAnimationFrame(frame);
    document.removeEventListener("pointermove", move);
    root.removeEventListener("pointerleave", out);
    removeEventListener("scroll", out);
    root.classList.remove("tilting");
    out();
    tip.remove();
  };
}
