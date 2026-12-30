import { roleDates } from "../../content/timeline.js";
import { box, esc, line, view } from "../scene3d.js";
import { layerStage } from "../stages.js";

export const firstYear = (roles) => Math.min(...roles.flatMap((r) => roleDates[r.id]?.[0].slice(0, 4) ?? []));

/** Each dated role as months since January of the first year; at least one long. */
export const roleSpans = (roles, now) => {
  const year = firstYear(roles);
  const month = (date) => (Number(date.slice(0, 4)) - year) * 12 + Number(date.slice(5)) - 1;
  return roles.flatMap(({ id }) => {
    if (!roleDates[id]) return [];
    const [start, end] = roleDates[id];
    return [{ id, from: month(start), to: Math.max(month(end ?? now), month(start) + 1) }];
  });
};

const WIDTH = 28.8; // the whole time axis
const DEPTH = 22; // all the rows
const FRONT = DEPTH / 2;

/** One block per role on a floor of months: its length is the time, the open one rises. */
export const draw = ({ roles, year, open, yaw, pitch, up, grow }) => {
  const v = view(232, 250, 13);
  v.set(yaw, pitch);
  const months = Math.max(24, Math.ceil(Math.max(...roles.map((r) => r.to)) / 12) * 12);
  const x = (m) => (m - months / 2) * (WIDTH / months);
  let floor = "";

  // The first year stays inside the drawing, also with the larger labels of a phone.
  for (let m = 0; m <= months; m += 12) {
    const [tx, ty] = v.p([x(m), 0, FRONT + 1.3]);
    floor += line(v, [x(m), 0, -FRONT], [x(m), 0, FRONT]);
    floor += `<text class="quiet" x="${Math.max(24, tx).toFixed(1)}" y="${(ty + 12).toFixed(1)}" text-anchor="middle">${year + m / 12}</text>`;
  }
  for (let z = -FRONT; z <= FRONT; z += DEPTH / 4) floor += line(v, [x(0), 0, z], [x(months), 0, z], "var(--line)");

  const row = DEPTH / roles.length;
  const blocks = roles.map((role, n) => {
    const z = -FRONT + (roles.length - 1 - n) * row + row * 0.136; // the latest role in front
    const length = (x(role.to) - x(role.from)) * Math.max(0.03, grow);
    const solid = box(v, [x(role.from), 0, z], [length, 1.7 + up[n] * 3, row * 0.727], { on: up[n], tone: layerStage(roles.length - 1 - n, roles.length) }); // oldest is raw
    const [tx, ty] = v.p([x(months) + 0.9, 0, z + row * 0.36]);
    const name = `<text x="${tx.toFixed(1)}" y="${(ty + 5).toFixed(1)}"${role.i === open ? ' class="lit"' : ""}>${esc(role.name)}</text>`;
    return { z, s: `<g data-i="${role.i}">${solid.s}${name}</g>` };
  });

  return floor + blocks.sort((a, b) => a.z - b.z).map((b) => b.s).join("");
};

draw.target = ({ roles, open }, { progress, px, py }) => ({
  yaw: -0.8 + progress * 0.5 + px * 0.3,
  pitch: 0.62 + py * 0.15,
  up: roles.map((r) => (r.i === open ? 1 : 0)),
  grow: 1,
});
draw.rate = { up: 0.12, grow: 0.05 };
draw.from = () => ({ grow: 0 });
