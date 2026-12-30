// The background pipelines: five sources, three processes, one output. `p` is the
// depth in the page (0 top, 1 bottom) and x is a fraction of the screen width.

// Where each stream starts, where it runs as a process and where it ends.
const LANES = [[0.06, 0.2, 0.5], [0.3, 0.2, 0.5], [0.52, 0.55, 0.5], [0.74, 0.86, 0.5], [0.96, 0.86, 0.5]];
/** The depth of one straight stretch of pipe on a long page. */
export const RUN = 0.052;

const mix = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mod5 = (n) => ((n % 5) + 5) % 5; // the top of the screen can be above depth 0

// Straight stretches joined by S curves, like plumbing: each stretch takes a lane.
const lane = (i, n) => (mod5(i * 7 + n * 13 + mod5(n * n)) / 4 - 0.5) * 2;
const bend = (i, p, run) => {
  const u = p / run + i * 0.37;
  const n = Math.floor(u);
  return mix(lane(i, n), lane(i, n + 1), smooth(0.5, 1, u - n));
};

export const laneX = (i, p, run = RUN) => {
  const [start, middle, end] = LANES[i];
  const join = smooth(0.2, 0.42, p);
  const merge = smooth(0.66, 0.9, p);
  const process = i < 2 ? 0 : i === 2 ? 2 : 3; // whose path the joined streams take
  const sway = mix(mix(bend(i, p, run), bend(process, p, run), join), bend(2, p, run), merge);
  return mix(mix(start, middle, join), end, merge) + sway * mix(0.085, 0.035, merge);
};

/** Joined streams overlap: lower their opacity so that the sum does not grow. */
export const thin = (p) => mix(mix(1, 0.62, smooth(0.3, 0.42, p)), 0.27, smooth(0.72, 0.9, p));

/** The color at a depth, from the [raw, refined, ready] triplets. */
export const stageMix = (p, [raw, refined, ready]) => {
  const k = smooth(0.25, 0.5, p);
  const m = smooth(0.62, 0.88, p);
  return raw.map((from, j) => Math.round(mix(mix(from, refined[j], k), ready[j], m)));
};

export const packets = Array.from({ length: 70 }, (_, n) => ({
  i: n % 5,
  offset: (n * 0.6180339) % 1,
  speed: 0.7 + ((n * 37) % 10) / 16,
}));

/** One canvas pixel is this many on screen: the drawing is cheap and comes out soft. */
export const SCALE = 7;
/** How far the canvas reaches past each edge of the screen, for the blur. */
export const BLEED = 40;
const SEGMENTS = 44;
const PARALLAX = 0.75; // the pipes scroll slower than the page

/** Draws the slice of the page that is on screen. Sizes are in screen pixels. */
export const paint = (ctx, { width, height, pageHeight, screenHeight, scroll, time, colors, light }) => {
  const world = pageHeight * PARALLAX + screenHeight * (1 - PARALLAX);
  const run = Math.max(RUN, 240 / world); // a short page keeps long, gentle stretches
  const top = scroll * PARALLAX - BLEED;
  const from = (top - 60) / world;
  const to = (top + screenHeight + 140) / world;
  const point = (i, p) => [laneX(i, p, run) * width, (p * world - top) / SCALE];
  const stroke = (i, a, b, alpha, overlap = 0) => {
    const [x, y] = point(i, b);
    ctx.strokeStyle = `rgba(${stageMix(a, colors)},${alpha})`;
    ctx.beginPath();
    ctx.moveTo(...point(i, a));
    ctx.lineTo(x, y + overlap);
    ctx.stroke();
  };

  ctx.clearRect(0, 0, width, height);
  ctx.lineCap = "butt"; // round ends would pile up into beads
  ctx.lineWidth = (light ? 44 : 46) / SCALE;
  for (let i = 0; i < 5; i++) {
    for (let k = 0; k < SEGMENTS; k++) {
      const a = mix(from, to, k / SEGMENTS);
      stroke(i, a, mix(from, to, (k + 1) / SEGMENTS), (light ? 0.3 : 0.34) * thin(a), 0.4);
    }
  }

  ctx.lineCap = "round";
  ctx.lineWidth = 34 / SCALE;
  for (const q of packets) {
    const p = (q.offset + time * 0.0000085 * q.speed) % 1;
    if (p >= from && p <= to) stroke(q.i, p, p + 34 / world, (light ? 0.5 : 0.62) * mix(1, 0.6, smooth(0.72, 0.9, p)));
  }
};

const TAPS = [-3, -1.5, 0, 1.5, 3]; // canvas pixels

/** One direction of a box blur: the average of shifted copies of `source`. A CSS blur
    would filter the whole screen again on every frame. */
export const soften = (ctx, source, dx, dy) => {
  ctx.clearRect(0, 0, source.width, source.height);
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = 1 / TAPS.length;
  for (const tap of TAPS) ctx.drawImage(source, tap * dx, tap * dy);
};
