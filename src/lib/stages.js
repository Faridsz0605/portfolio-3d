// A color says what stage the data is in: raw, refined or ready to use.
export const STAGES = ["raw", "refined", "ready"];

// Icons of the places where data is ready to be used.
const SERVING = new Set(["wh", "cube", "net"]);

export const stepStage = (icons, i) => {
  if (i === 0) return "raw";
  return SERVING.has(icons[i]) || i === icons.length - 1 ? "ready" : "refined";
};

/** For plain stacks: the first is raw and the last quarter, at least one, is ready. */
export const layerStage = (i, n) => {
  if (i === 0) return "raw";
  return i >= n - Math.max(1, Math.floor(n / 4)) ? "ready" : "refined";
};

export const toneClass = (stage) => `tone-${stage}`;
