// The two libraries, and only here: GSAP with ScrollTrigger, imported at 768 px and wider when motion is allowed.
//   - the pinned reel of featured projects (at least 1024 × 700): `position: sticky` holds it, the scroll slides it
//     and snaps to each card; --at (0, 1, 2, fractions in between) drives the cards, the counter and the bar (CSS)
//   - diagrams wipe in with the scroll, the contact heading fills with the scroll
// Only what is still below the screen is changed, so nothing moves under the reader's eyes. The reel may also be
// built while on screen but not yet scrolled into: that is how it comes back after switching from List to Bento.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const below = (el: Element) => el.getBoundingClientRect().top > innerHeight;
const CLOSED = { clipPath: "inset(0% 100% 0% 0%)" };
const OPEN = { clipPath: "inset(0% 0% 0% 0%)", ease: "none" };

export function scroll() {
  const reel = document.querySelector<HTMLElement>("[data-reel]");
  const view = reel?.querySelector<HTMLElement>("[data-reel-view]");
  const track = reel?.querySelector<HTMLElement>("[data-reel-track]");
  const undo: (() => void)[] = [];

  const context = gsap.context(() => {
    const wipe = (panel: Element, scrollTrigger: ScrollTrigger.Vars) => {
      const picture = panel.querySelector("img");
      if (picture) gsap.fromTo(picture, CLOSED, { ...OPEN, scrollTrigger });
    };
    const done = new Set<Element>();

    const tall = matchMedia("(min-width: 1024px) and (min-height: 700px)").matches;
    // offsetParent: not in the List view.
    if (reel?.offsetParent && view && track && tall && reel.getBoundingClientRect().top > 0) {
      const cards = [...track.children] as HTMLElement[];
      cards.forEach((card) => card.classList.add("is-visible")); // no fade while sliding
      reel.classList.add("reel-on");
      const last = cards.length - 1;
      const distance = () => cards[last].offsetLeft - cards[0].offsetLeft;
      const top = () => Math.max(72, Math.round((innerHeight - view.offsetHeight) / 2));
      const size = () => {
        reel.style.setProperty("--reel-top", `${top()}px`);
        reel.style.height = `${view.offsetHeight + distance()}px`;
      };
      size();
      ScrollTrigger.addEventListener("refreshInit", size);
      // The card in front gets .active (its text enters, its numbers count) once the reel has been seen.
      let seen = false;
      let front = -1;
      const show = (progress: number) => {
        const at = progress * last;
        reel.style.setProperty("--at", at.toFixed(3));
        const i = Math.round(at);
        reel.classList.toggle("moving", Math.abs(at - i) > 0.01);
        if (!seen || i === front) return;
        front = i;
        cards.forEach((card, k) => card.classList.toggle("active", k === i));
        cards[i]
          .querySelectorAll("[data-count]:not(.go)")
          .forEach((n) => n.dispatchEvent(new Event("countup", { bubbles: true })));
      };
      const slide = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        // GSAP calls this while the tween is still being made, so it must not use `slide`.
        onUpdate(this: gsap.core.Tween) {
          show(this.progress());
        },
        scrollTrigger: {
          trigger: reel,
          start: () => `top ${top()}px`,
          end: () => `+=${distance()}`,
          scrub: 1,
          // To the nearest card: with inertia, a jump was carried past the card it landed on.
          snap: { snapTo: 1 / last, duration: 0.5, ease: "power2.inOut", inertia: false },
          invalidateOnRefresh: true,
        },
      });
      ScrollTrigger.create({
        trigger: reel,
        start: "top 60%",
        once: true,
        onEnter: () => {
          seen = true;
          show(slide.progress());
        },
      });
      cards.forEach((card, i) => {
        const panel = card.querySelector("[data-wipe]");
        if (!panel) return;
        done.add(panel);
        if (i === 0) {
          wipe(panel, {
            trigger: reel,
            start: "top 90%",
            end: () => `top ${top()}px`,
            scrub: true,
          });
        } else {
          wipe(panel, {
            trigger: card,
            containerAnimation: slide,
            start: "left 100%",
            end: "left 30%",
            scrub: true,
          });
        }
      });
      const go = (i: number, behavior: ScrollBehavior) => {
        const { start, end } = slide.scrollTrigger!;
        scrollTo({ top: start + ((end - start) * i) / last, behavior });
      };
      // Wheel and trackpad: one card per gesture, however hard the flick. A gesture ends after 200 ms of quiet.
      let held: ReturnType<typeof setTimeout> | 0 = 0;
      const wheel = (event: WheelEvent) => {
        const by = event.deltaY;
        if (event.ctrlKey || !by) return;
        if (!held) {
          const { start, end } = slide.scrollTrigger!;
          const step = (end - start) / last;
          // Counted in cards, from the end the gesture comes from, so that both directions read the same.
          const from = (by > 0 ? scrollY - start : end - scrollY) / step;
          const next = Math.max(0, Math.floor(from + 1.05));
          // Not reaching the reel, or already at its far card: the page scrolls as usual.
          if (next > last || from + Math.abs(by) / step <= 0) return;
          go(by > 0 ? next : last - next, "smooth");
        }
        event.preventDefault();
        clearTimeout(held);
        held = setTimeout(() => (held = 0), 200);
      };
      addEventListener("wheel", wheel, { passive: false });
      // Keyboard: bring the focused card to the front.
      const focus = (event: FocusEvent) => {
        const target = event.target as Element;
        const i = cards.findIndex((card) => card.contains(target));
        if (i >= 0 && target.matches(":focus-visible")) go(i, "instant");
      };
      track.addEventListener("focusin", focus);
      undo.push(() => {
        const inside = reel.getBoundingClientRect();
        const reading = inside.top < 0 && inside.bottom > 0;
        track.removeEventListener("focusin", focus);
        removeEventListener("wheel", wheel);
        ScrollTrigger.removeEventListener("refreshInit", size);
        reel.classList.remove("reel-on", "moving");
        reel.style.removeProperty("height");
        reel.style.removeProperty("--reel-top");
        if (reading) reel.scrollIntoView({ behavior: "instant" }); // stay with the cards
      });
    }

    document.querySelectorAll("[data-wipe]").forEach((panel) => {
      if (done.has(panel) || !below(panel)) return;
      wipe(panel, { trigger: panel, start: "top 90%", end: "top 50%", scrub: true });
    });

    document.querySelectorAll("[data-fill]").forEach((heading) => {
      if (!below(heading)) return;
      gsap.fromTo(
        heading,
        { "--fill": "0%" },
        {
          "--fill": "100%",
          ease: "none",
          scrollTrigger: { trigger: heading, start: "top 90%", end: "clamp(top 60%)", scrub: true },
        },
      );
    });
  });

  return () => {
    context.revert();
    undo.forEach((fn) => fn());
    ScrollTrigger.refresh();
  };
}
