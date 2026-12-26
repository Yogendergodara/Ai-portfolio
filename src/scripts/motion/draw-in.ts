// One-off "draws itself" effects, on view, without a library: the radar outline, and below 768 px the diagram wipe
// and the closing line's fill (larger screens scrub those with the scroll: scroll.ts). Only things still below the
// screen are prepared, so nothing already seen is taken away. The styles are in global.css (.draw-pending/.draw-run).
export function drawIn(scrubbed: boolean) {
  const known = new WeakSet<Element>();
  const targets = [
    ...document.querySelectorAll<HTMLElement>(
      scrubbed ? "[data-draw]" : "[data-draw], [data-wipe], [data-fill]",
    ),
  ];
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const el = entry.target;
      if (!known.has(el)) {
        known.add(el);
        if (entry.boundingClientRect.top < (entry.rootBounds?.height ?? innerHeight)) {
          observer.unobserve(el); // on screen or above it: leave it as it is
        } else el.classList.add("draw-pending");
        continue;
      }
      if (!entry.isIntersecting) continue;
      el.classList.add("draw-run");
      observer.unobserve(el);
    }
  });
  targets.forEach((el) => observer.observe(el));

  return () => {
    observer.disconnect();
    targets.forEach((el) => el.classList.remove("draw-pending", "draw-run"));
  };
}
