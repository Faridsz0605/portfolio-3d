import { box, esc, line, view } from "../scene3d.js";
import { layerStage } from "../stages.js";

/** A package of three parts: each one drops into place once its field is ready, then it leaves. */
export const draw = ({ filled, labels, yaw, pitch, fill, sent }) => {
  const v = view(280, 235, 22);
  v.set(yaw, pitch);
  let svg = "";
  for (const a of [-4, 4]) svg += line(v, [a, 0, -4], [a, 0, 4], "var(--line)") + line(v, [-4, 0, a], [4, 0, a], "var(--line)");

  labels.forEach((label, i) => {
    const gap = (1 - fill[i]) * (1.2 + i * 0.9);
    const y = i * 1.8 + gap;
    const part = box(v, [-3, y + sent * 9, -3], [6, 1.7, 6], { on: fill[i], dim: !filled[i], tone: layerStage(i, labels.length) });
    svg += `<g opacity="${(1 - sent).toFixed(2)}">${part.s}</g>`;
    if (sent) return;
    const [, ty] = v.p([0, y + 0.8, 0]);
    svg += `<text x="430" y="${(ty + 5).toFixed(1)}"${filled[i] ? "" : ' class="quiet"'}>${esc(label)}</text>`;
  });
  return svg;
};

draw.target = ({ filled, gone }, { px }) => ({
  yaw: -0.75 + px * 0.5,
  pitch: 0.5,
  fill: filled.map(Number),
  sent: gone ? 1 : 0,
});
draw.rate = { fill: 0.12, sent: 0.05 };
