// What the motion modules share: the visitor's settings and one well-behaved animation loop.

export const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

/** The "Pause motion" button (effects.ts) sets this on <html> and fires `motionchange`. */
export const isPaused = () => document.documentElement.dataset.motion === "paused";

/** Nothing may move: the visitor's system setting, or the "Pause motion" button. */
export const motionOff = () => reducedMotion.matches || isPaused();

export function onMotionChange(onChange: () => void) {
  reducedMotion.addEventListener("change", onChange);
  document.addEventListener("motionchange", onChange);
}

/**
 * Calls `draw(seconds since the last call)` at most `fps` times a second, only while `el` is on screen, the tab is
 * visible and motion is neither paused nor reduced.
 */
export function loop(el: Element, draw: (seconds: number) => void, fps = 30) {
  let visible = false;
  let frame = 0;
  let last = 0;
  const running = () => visible && !document.hidden && !isPaused() && !reducedMotion.matches;
  const tick = (time: number) => {
    frame = 0;
    if (!running()) return;
    if (!last) last = time;
    if (time - last >= 1000 / fps - 1) {
      draw(Math.min((time - last) / 1000, 0.1));
      last = time;
    }
    frame = requestAnimationFrame(tick);
  };
  const update = () => {
    if (running() && !frame) {
      last = 0;
      frame = requestAnimationFrame(tick);
    }
  };
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(el);
  document.addEventListener("visibilitychange", update);
  document.addEventListener("motionchange", update);
  reducedMotion.addEventListener("change", update);
}

/** Runs `onChange` when the theme is switched. */
export function onThemeChange(onChange: () => void) {
  new MutationObserver(onChange).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
}
