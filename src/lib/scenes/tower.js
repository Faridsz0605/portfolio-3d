import { box, line, view } from "../scene3d.js";
import { layerStage } from "../stages.js";

const HEIGHT = 21.2;
// How finely each layer's top is ruled, so the slabs can be told apart.
const RULES = [5, 8, 3, 6, 4, 5, 7, 9];

/** One slab per stack layer, in pipeline order from the top; the active one slides out. */
export const draw = ({ layers, active, yaw, pitch, out }) => {
  const v = view(250, 455, 19);
  v.set(yaw, pitch);
  let svg = "";

  for (let i = layers - 1; i >= 0; i--) {
    const x = out[i] * 3.6;
    const ruled = (_, y) => {
      let s = "";
      const n = RULES[i % RULES.length];
      for (let k = 1; k < n; k++) {
        const at = -5 + (10 * k) / n;
        s += line(v, [at + x, y, -5], [at + x, y, 5], undefined, 0.8) + line(v, [x - 5, y, at], [x + 5, y, at], undefined, 0.8);
      }
      return s;
    };
    const slab = box(v, [x - 5, (layers - 1 - i) * (HEIGHT / layers), -5], [10, 1.15, 10], {
      on: out[i],
      tone: layerStage(i, layers),
      top: i === 0 || i === active ? ruled : undefined,
    });
    svg += `<g data-layer="${i}">${slab.s}</g>`;
  }
  return svg;
};

draw.target = ({ layers, active }, { progress, px, py }) => ({
  yaw: -0.8 + progress * 0.5 + px * 0.4,
  pitch: 0.5 + py * 0.12,
  out: Array.from({ length: layers }, (_, i) => (i === active ? 1 : 0)),
});
draw.rate = { out: 0.13 };
