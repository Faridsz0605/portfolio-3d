// Line drawings in 3D: an orthographic camera (x right, y up, z towards the
// viewer) and a few shapes that come out as SVG strings.
import { toneClass } from "./stages.js";

/** The muted line color of the drawings. */
export const MID = "color-mix(in srgb, var(--muted) 64%, var(--paper))";

export const view = (cx, cy, scale) => {
  let cosYaw = 1, sinYaw = 0, cosPitch = 1, sinPitch = 0;
  return {
    set(yaw, pitch) {
      cosYaw = Math.cos(yaw);
      sinYaw = Math.sin(yaw);
      cosPitch = Math.cos(pitch);
      sinPitch = Math.sin(pitch);
    },
    p([x, y, z]) {
      const right = x * cosYaw + z * sinYaw;
      const near = -x * sinYaw + z * cosYaw;
      return [cx + right * scale, cy - (y * cosPitch - near * sinPitch) * scale, y * sinPitch + near * cosPitch];
    },
  };
};

export const xy = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`;

// Corner i of a box: bit 4 is +x, bit 2 is +y, bit 1 is +z.
const FACES = [
  [[0, 1, 3, 2], "x"],
  [[4, 5, 7, 6], "x"],
  [[0, 1, 5, 4], "x"],
  [[2, 3, 7, 6], "top"],
  [[0, 2, 6, 4], "z"],
  [[1, 3, 7, 5], "z"],
];

const depth = (points) => points.reduce((sum, p) => sum + p[2], 0) / points.length;

/** The visible faces of a box, and how near its middle is for back-to-front sorting. */
export const box = (v, [x, y, z], [w, h, d], { on = 0, dim = false, top, tone } = {}) => {
  const corners = Array.from({ length: 8 }, (_, i) => v.p([x + (i & 4 ? w : 0), y + (i & 2 ? h : 0), z + (i & 1 ? d : 0)]));
  const middle = depth(corners);
  const state = `${tone ? ` ${toneClass(tone)}` : ""}${on > 0.5 ? " on" : dim ? " dim-face" : ""}`;
  let s = "";
  for (const [face, side] of FACES) {
    const q = face.map((i) => corners[i]);
    const area = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]);
    if (depth(q) <= middle + 1e-6 || Math.abs(area) < 1) continue;
    s += `<path class="face face-${side}${state}" d="M${q.map(xy).join("L")}Z"/>`;
    if (side === "top" && top) s += top(v, y + h);
  }
  return { z: v.p([x + w / 2, y + h / 2, z + d / 2])[2], s };
};

export const line = (v, a, b, stroke = MID, width = 1) =>
  `<path d="M${xy(v.p(a))}L${xy(v.p(b))}" style="fill:none;stroke:${stroke};stroke-width:${width}"/>`;

const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (text) => String(text).replace(/[&<>"']/g, (c) => ENTITIES[c]);

/** One step of an animation towards `to`; lands on it once close enough. */
export const ease = (from, to, k) => {
  const next = from + (to - from) * k;
  return Math.abs(to - next) < 0.001 ? to : next;
};
