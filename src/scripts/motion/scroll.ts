// The two libraries, and only here: GSAP with ScrollTrigger, imported at 768 px and wider when motion is allowed.
//   - the pinned reel of featured projects (at least 1024 × 700): `position: sticky` holds it, the scroll slides it
//   - diagrams wipe in with the scroll, the contact heading fills with the scroll
//   - the rows of the List view bend with the scroll speed (at least 1024 px)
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
      const distance = () => track.scrollWidth - view.clientWidth;
      const top = () => Math.max(72, Math.round((innerHeight - view.offsetHeight) / 2));
      const size = () => {
        reel.style.setProperty("--reel-top", `${top()}px`);
        reel.style.height = `${view.offsetHeight + distance()}px`;
      };
      size();
      ScrollTrigger.addEventListener("refreshInit", size);
      const slide = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: reel,
          start: () => `top ${top()}px`,
          end: () => `+=${distance()}`,
          scrub: 0.5,
          invalidateOnRefresh: true,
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
            start: "left 90%",
            end: "left 40%",
            scrub: true,
          });
        }
      });
      // Keyboard: bring the focused card to the front.
      const focus = (event: FocusEvent) => {
        const target = event.target as Element;
        const i = cards.findIndex((card) => card.contains(target));
        const trigger = slide.scrollTrigger;
        if (i < 0 || !trigger || !target.matches(":focus-visible")) return;
        const y = trigger.start + ((trigger.end - trigger.start) * i) / (cards.length - 1);
        window.scrollTo({ top: y, behavior: "instant" });
      };
      track.addEventListener("focusin", focus);
      undo.push(() => {
        const inside = reel.getBoundingClientRect();
        const reading = inside.top < 0 && inside.bottom > 0;
        track.removeEventListener("focusin", focus);
        ScrollTrigger.removeEventListener("refreshInit", size);
        reel.classList.remove("reel-on");
        reel.style.removeProperty("height");
        reel.style.removeProperty("--reel-top");
        if (reading) reel.scrollIntoView({ behavior: "instant" }); // stay with the cards
      });
    }

    const list = document.querySelector<HTMLElement>(".view-list");
    if (list?.offsetParent && matchMedia("(min-width: 1024px)").matches) {
      let rest = 0;
      const flat = () => list.style.removeProperty("--bend");
      ScrollTrigger.create({
        trigger: list,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const bend = gsap.utils.clamp(-2, 2, self.getVelocity() / -700);
          list.style.setProperty("--bend", `${bend.toFixed(2)}deg`);
          clearTimeout(rest);
          rest = window.setTimeout(flat, 120);
        },
      });
      undo.push(() => {
        clearTimeout(rest);
        flat();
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
