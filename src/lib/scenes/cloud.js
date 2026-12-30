import { MID, esc, line, view } from "../scene3d.js";
import { STAGES, toneClass } from "../stages.js";

// Where the first four issuers sit; any more take their own spot on a spiral.
const HUBS = [[-6, 4, 2], [6, 3.5, -3], [-3, -4, -5], [4, -4, 5]];
const hubAt = (i) => HUBS[i] ?? [Math.cos(i * 2.4) * 7, ((i % 3) - 1) * 3, Math.sin(i * 2.4) * 7];

/** One dot per certification, tied to the hub of its issuer. `lit` picks an issuer. */
export const draw = ({ groups, lit, yaw, pitch }) => {
  const v = view(280, 220, 21);
  v.set(yaw, pitch);
  const hubs = groups.map((_, i) => hubAt(i));
  const ties = hubs.flatMap((a, i) => hubs.slice(i + 1).map((b) => line(v, a, b, "var(--line)"))).join("");

  let count = 0; // the stages take turns across all the dots
  const items = groups.flatMap(({ items }, i) =>
    items.map((_, k) => {
      const angle = k * 2.4 + i;
      const radius = items.length > 1 ? 3.1 : 1.8;
      const [x, y, z] = hubs[i];
      const at = [x + Math.cos(angle) * radius, y + ((k % 3) - 1) * 1.7, z + Math.sin(angle) * radius];
      const [cx, cy, near] = v.p(at);
      const close = (near + 12) / 24;
      const on = i === lit;
      const stage = STAGES[count++ % STAGES.length];
      const r = (3 + close * 4 + (on ? 1.5 : 0)).toFixed(1);
      const dot = `<circle data-node class="${toneClass(stage)}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r}" style="fill:var(--tone);opacity:${(on ? 1 : 0.45 + close * 0.55).toFixed(2)}"/>`;
      return { z: near, s: line(v, hubs[i], at, on ? `var(--${stage})` : MID, on ? 1.8 : 1) + dot };
    }),
  );

  groups.forEach(({ issuer }, i) => {
    const [cx, cy, near] = v.p(hubs[i]);
    const tone = i === lit ? "--signal" : "--ink";
    // The paper outline keeps a name readable over the lines behind it.
    const name = `<text x="${cx.toFixed(1)}" y="${(cy - 17).toFixed(1)}" text-anchor="middle" style="paint-order:stroke;stroke:var(--paper);stroke-width:5px;fill:var(${tone})">${esc(issuer)}</text>`;
    const ring = `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="9" style="fill:var(--paper);stroke:var(${tone});stroke-width:1.5"/>`;
    items.push({ z: near + 20, s: `<g data-hub="${i}">${ring}${name}</g>` }); // hubs stay on top
  });

  return ties + items.sort((a, b) => a.z - b.z).map((item) => item.s).join("");
};

draw.target = (_, { py, turn }) => ({ yaw: 0.4 + turn, pitch: 0.28 + py * 0.3 });
draw.rate = { yaw: 1 }; // the drag is the motion
