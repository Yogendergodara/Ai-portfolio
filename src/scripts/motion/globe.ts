// The live globe (cobe), drawn over the static one: India marked, swaying 35° to each side so the marker never
// goes round the back. 30 s per swing.
import createGlobe from "cobe";
import { loop, onThemeChange } from "./env";

const INDIA: [number, number] = [22, 79];
const PHI = (3 * Math.PI) / 2 - (79 * Math.PI) / 180; // turns longitude 79° to the front
const THETA = (20 * Math.PI) / 180;
const SWAY = 0.6; // radians

const colours = () =>
  document.documentElement.dataset.theme === "light"
    ? {
        dark: 0,
        diffuse: 1.2,
        mapBrightness: 6,
        baseColor: [0.93, 0.95, 0.98] as [number, number, number],
        markerColor: [0.05, 0.45, 0.56] as [number, number, number],
        glowColor: [0.93, 0.95, 0.98] as [number, number, number],
      }
    : {
        dark: 1,
        diffuse: 1.2,
        mapBrightness: 6,
        baseColor: [0.3, 0.34, 0.45] as [number, number, number],
        markerColor: [0.13, 0.83, 0.93] as [number, number, number],
        glowColor: [0.1, 0.14, 0.24] as [number, number, number],
      };

export function globe(box: HTMLElement) {
  const canvas = box.querySelector<HTMLCanvasElement>("[data-globe-canvas]");
  if (!canvas) return;
  const size = () => box.clientWidth;
  const instance = createGlobe(canvas, {
    devicePixelRatio: Math.min(devicePixelRatio || 1, 2),
    width: size(),
    height: size(),
    phi: PHI,
    theta: THETA,
    mapSamples: 14000,
    markers: [{ location: INDIA, size: 0.09 }],
    ...colours(),
  });
  // cobe draws when asked, and its map texture arrives a moment after creation: ask for a second's worth of
  // frames so the globe is there even if motion is paused.
  let first = 60;
  const settle = () => {
    instance.update({});
    if (first === 45) box.classList.add("live"); // the static globe fades out once this one is drawn
    if (--first > 0) requestAnimationFrame(settle);
  };
  requestAnimationFrame(settle);

  let time = 0;
  loop(box, (seconds) => {
    time += seconds;
    instance.update({ phi: PHI + SWAY * Math.sin((time * 2 * Math.PI) / 30) });
  });
  onThemeChange(() => instance.update(colours()));
  new ResizeObserver(() => instance.update({ width: size(), height: size() })).observe(box);
}
