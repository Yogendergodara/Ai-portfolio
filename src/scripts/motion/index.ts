// The only entry of the motion code (LLD §8): runs after the page has loaded and is idle, decides what this device
// gets, and import()s only that. A failed import leaves the static page as it is.
import { reducedMotion } from "./env";

const webgl = () => {
  const canvas = document.createElement("canvas");
  return !!(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
};
const keepStatic = () => {
  /* the static page is complete without this effect */
};

function start() {
  const field = document.querySelector<HTMLCanvasElement>("canvas[data-neural]");
  if (field) import("./neural-field").then((m) => m.neuralField(field)).catch(keepStatic);

  const box = document.querySelector<HTMLElement>("[data-globe]");
  if (!box || reducedMotion.matches || !matchMedia("(min-width: 768px)").matches || !webgl())
    return;
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    import("./globe").then((m) => m.globe(box)).catch(keepStatic);
  }).observe(box);
}

const whenIdle = () => {
  if ("requestIdleCallback" in window) requestIdleCallback(start, { timeout: 2000 });
  else setTimeout(start, 200);
};
if (document.readyState === "complete") whenIdle();
else addEventListener("load", whenIdle, { once: true });
