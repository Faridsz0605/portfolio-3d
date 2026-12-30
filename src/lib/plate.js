// The hero plate: four isometric layers, from loose records up to a model.
// Everything is computed once, from a seeded generator, so the prerendered
// drawing and the browser's are the same string.
const CX = 165;
const SIZE = 165;
const Z = [330, 225, 120, 8]; // records, tables, warehouse, model

let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const at = (u, v, z) => [(CX + (u - v) * SIZE * 0.866).toFixed(1), (z + (u + v) * SIZE * 0.5).toFixed(1)];
const iso = (u, v, z) => at(u, v, z).join(" ");
const steps = (n) => Array.from({ length: n }, (_, i) => i);
const plane = (z) => `M${iso(0, 0, z)}L${iso(1, 0, z)}L${iso(1, 1, z)}L${iso(0, 1, z)}Z`;

const records = steps(110).map(() => {
  const [x, y] = at(0.04 + random() * 0.92, 0.04 + random() * 0.92, Z[0]);
  return { x, y, r: (1 + random() * 1.3).toFixed(1) };
});

const grid = [
  ...steps(8).map((i) => `M${iso(0, (i + 1) / 9, Z[1])}L${iso(1, (i + 1) / 9, Z[1])}`),
  ...steps(3).map((i) => `M${iso((i + 1) / 4, 0, Z[1])}L${iso((i + 1) / 4, 1, Z[1])}`),
];

const boxes = steps(3).flatMap((a) =>
  steps(3).map((b) => {
    const u = 0.1 + a * 0.29;
    const v = 0.1 + b * 0.29;
    const w = 0.2;
    const height = 14 + ((a * 5 + b * 7) % 4) * 9;
    const q = (x, y, lift) => iso(x, y, Z[2] - lift);
    return {
      faces: `M${q(u, v + w, 0)}L${q(u, v + w, height)}L${q(u, v, height)}L${q(u + w, v, height)}L${q(u + w, v, 0)}L${q(u + w, v + w, 0)}Z`,
      edges: [
        `M${q(u, v + w, height)}L${q(u + w, v + w, height)}L${q(u + w, v, height)}M${q(u + w, v + w, height)}L${q(u + w, v + w, 0)}`,
        ...steps(5).map((k) => {
          const y = v + w - (w * (k + 1)) / 6;
          return `M${q(u + w, y, 0)}L${q(u + w, y, height)}`;
        }),
      ].join(""),
    };
  }),
);

const columns = [3, 4, 4, 2].map((n, i) => steps(n).map((j) => at(0.14 + i * 0.24, (j + 1) / (n + 1), Z[3])));
const net = {
  edges: columns.slice(1).flatMap((next, i) => columns[i].flatMap((a) => next.map((b) => `M${a.join(" ")}L${b.join(" ")}`))),
  nodes: columns.flat().map(([x, y]) => ({ x, y })),
};

const corners = [[1, 0], [0, 1], [1, 1]];

export const PLATE = {
  viewBox: "0 0 440 520",
  planes: Z.map(plane),
  records,
  grid,
  boxes,
  net,
  // Where each layer's name hangs.
  labels: Z.map((z) => {
    const x = CX + SIZE * 0.866;
    const y = z + SIZE / 2;
    return { leader: `M${(x + 4).toFixed(1)} ${y}h22`, x: (x + 32).toFixed(1), y: y + 5 };
  }),
  posts: corners.map(([u, v]) => `M${iso(u, v, Z[3])}L${iso(u, v, Z[0])}`),
  // Three dots per post climb while a question is being answered.
  dots: corners.flatMap(([u, v]) => {
    const [x, y] = at(u, v, Z[0]);
    return steps(3).map((k) => ({ x, y, delay: `${(k * 0.55 + u * 0.2).toFixed(2)}s` }));
  }),
};

/** What the plate shows for the latest turn of a conversation. */
export const plateState = (turns) => {
  const last = turns.at(-1);
  if (last?.pending) return "busy";
  return last?.status === "answered" ? "on" : "idle";
};
