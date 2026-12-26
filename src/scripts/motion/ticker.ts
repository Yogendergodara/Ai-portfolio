// The tag rows (Ticker.astro) step one tag at a time: the first tag slides out and joins the end. The row's CSS
// hides whatever does not fit, so a tag is never shown cut off. Tags are moved with `order`, not in the DOM, so
// screen readers keep the list as written.
import { motionOff } from "./env";

const SLIDE = 400; // ms

function row(track: HTMLElement, every: number, followScroll: boolean) {
  const view = track.parentElement as HTMLElement;
  const right = track.dataset.ticker === "right";
  const place = (tag: HTMLElement) => Number(tag.style.order);
  const queue = ([...track.children] as HTMLElement[]).sort((a, b) => place(a) - place(b)); // as on screen
  let low = Math.min(0, ...queue.map(place));
  let high = Math.max(0, ...queue.map(place));
  const decorative = !!track.closest("[data-skill-rows]");
  let timer = 0;
  let last = 0;
  let visible = false;
  let hover = false;
  let moving: Animation | null = null;

  const step = () => {
    if (moving || hover || document.hidden || queue.length < 2) return;
    last = performance.now();
    const tag = (right ? queue.pop() : queue.shift()) as HTMLElement;
    if (right) tag.style.order = String(--low); // to the front first, then slide in
    const shift = tag.offsetWidth + parseFloat(getComputedStyle(track).columnGap || "0");
    const away = `translateX(${-shift}px)`;
    // `forwards`: the end position is held until the tag has been reordered, so no frame shows the old place.
    const timing: KeyframeAnimationOptions = {
      duration: SLIDE,
      easing: "ease-in-out",
      fill: "forwards",
    };
    const slide = track.animate({ transform: right ? [away, "none"] : ["none", away] }, timing);
    const fade = tag.animate({ opacity: right ? [0, 1] : [1, 0] }, timing);
    moving = slide;
    slide.onfinish = () => {
      moving = null;
      if (right) queue.unshift(tag);
      else {
        queue.push(tag);
        tag.style.order = String(++high);
      }
      slide.cancel();
      fade.cancel();
    };
  };

  const run = () => {
    clearInterval(timer);
    if (visible && !motionOff()) timer = setInterval(step, every) as unknown as number;
  };
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    run();
  });
  observer.observe(view);
  const enter = () => (hover = true);
  const leave = () => (hover = false);
  view.addEventListener("pointerenter", enter);
  view.addEventListener("pointerleave", leave);
  // Scrolling hurries the rows along.
  const hurry = () => {
    if (visible && performance.now() - last > 600) step();
  };
  if (followScroll) addEventListener("scroll", hurry, { passive: true });

  return () => {
    clearInterval(timer);
    moving?.cancel();
    observer.disconnect();
    view.removeEventListener("pointerenter", enter);
    view.removeEventListener("pointerleave", leave);
    removeEventListener("scroll", hurry);
    // the wrapped list reads as written; a decorative row just freezes where it is
    if (!decorative) queue.forEach((tag) => tag.style.removeProperty("order"));
  };
}

export function tickers(wide: boolean) {
  const stops = [...document.querySelectorAll<HTMLElement>("[data-ticker]")].map((track, i) =>
    // the skill rows (decorative) follow the scroll on larger screens; the hero's stack strip does not
    row(track, 2500 + i * 400, wide && !!track.closest("[data-skill-rows]")),
  );
  return () => stops.forEach((stop) => stop());
}
