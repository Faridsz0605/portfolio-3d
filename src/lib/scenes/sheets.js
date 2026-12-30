import { MID, box, line, view } from "../scene3d.js";
import { layerStage } from "../stages.js";

// The written lines of the top sheet: depth and where each one ends; the first two are its title.
const TEXT = [[-3.4, 1.2], [-2.4, 2.6], [-0.8, 3], [0.2, 2.2], [1.2, 3.1], [2.2, 2.8], [3.2, 0.8]];

/** A pile of notes that fans open. */
export const draw = ({ yaw, pitch, spread }) => {
  const v = view(280, 215, 24);
  v.set(yaw, pitch);
  let svg = "";
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.35;
    const written = (_, y) =>
      TEXT.map(([z, end], k) =>
        line(v, [x - 3.5, y, z], [x + end, y, z], k < 2 ? "var(--signal)" : MID, k < 2 ? 2.6 : 1.2),
      ).join("");
    svg += box(v, [x - 4.5, (i - 2) * spread * 1.25, -5.5], [9, 0.12, 11], {
      on: i === 4 ? 1 : 0,
      top: i === 4 ? written : undefined,
      tone: layerStage(i, 5),
    }).s;
  }
  return svg;
};

draw.target = (_, { progress, px, py }) => ({
  yaw: -0.55 + px * 0.6,
  pitch: 0.62 + py * 0.3,
  spread: 0.35 + Math.sin(progress * Math.PI),
});
