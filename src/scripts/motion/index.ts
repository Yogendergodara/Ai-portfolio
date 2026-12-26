// The only entry of the motion code (LLD §8): runs after the page has loaded and is idle, decides what this device
// gets, and import()s only that. With reduced motion or "Pause motion" no effect module is requested, and running
// effects are undone. A failed import leaves the static page as it is.
import { motionOff, onMotionChange, reducedMotion } from "./env";

const wide = matchMedia("(min-width: 768px)");
const mouse = matchMedia("(hover: hover) and (pointer: fine)");

const webgl = () => {
  const canvas = document.createElement("canvas");
  return !!(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
};
const keepStatic = () => {
  /* the static page is complete without this effect */
};
const has = (selector: string) => !!document.querySelector(selector);

const stops: (() => void)[] = [];
let run = 0; // an import that arrives after motion was switched off again must not start

function stopAll() {
  run++;
  stops.splice(0).forEach((stop) => stop());
}

function startAll() {
  stopAll();
  if (motionOff()) return;
  const mine = run;
  const use = <T>(load: () => Promise<T>, start: (module: T) => () => void) => {
    load()
      .then((module) => {
        if (mine === run) stops.push(start(module));
      })
      .catch(keepStatic);
  };

  if (has("[data-draw], [data-wipe], [data-fill]"))
    use(
      () => import("./draw-in"),
      (m) => m.drawIn(wide.matches),
    );
  if (has("p.text-eyebrow, h2.text-eyebrow"))
    use(
      () => import("./decode"),
      (m) => m.decode(),
    );
  if (has("[data-ticker]"))
    use(
      () => import("./ticker"),
      (m) => m.tickers(wide.matches),
    );
  if (wide.matches && has("[data-reel], [data-wipe], [data-fill]"))
    use(
      () => import("./scroll"),
      (m) => m.scroll(),
    );
  if (wide.matches && mouse.matches)
    use(
      () => import("./pointer"),
      (m) => m.pointer(),
    );
}

function start() {
  const field = document.querySelector<HTMLCanvasElement>("canvas[data-neural]");
  if (field) import("./neural-field").then((m) => m.neuralField(field)).catch(keepStatic);

  const box = document.querySelector<HTMLElement>("[data-globe]");
  if (box && !reducedMotion.matches && wide.matches && webgl()) {
    new IntersectionObserver(([entry], observer) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import("./globe").then((m) => m.globe(box)).catch(keepStatic);
    }).observe(box);
  }

  startAll();
  onMotionChange(startAll);
  wide.addEventListener("change", startAll);
}

const whenIdle = () => {
  if ("requestIdleCallback" in window) requestIdleCallback(start, { timeout: 2000 });
  else setTimeout(start, 200);
};
if (document.readyState === "complete") whenIdle();
else addEventListener("load", whenIdle, { once: true });
