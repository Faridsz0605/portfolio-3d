import { useState } from "react";

import { PLATE } from "../lib/plate";
import { layerStage, toneClass } from "../lib/stages";
import { useHydrated } from "../lib/useHydrated";

const { planes, records, grid, boxes, net, labels, posts, dots } = PLATE;

const layers = [
  <>
    <path className="art-line art-fill" d={planes[0]} />
    {records.map((r, i) => <circle key={i} className="fill-ink" cx={r.x} cy={r.y} r={r.r} />)}
  </>,
  <>
    <path className="art-ink art-fill" d={planes[1]} />
    {grid.map((d) => <path key={d} className="art-line" d={d} />)}
  </>,
  <>
    <path className="art-ink art-fill" d={planes[2]} />
    {boxes.map((box) => (
      <g key={box.faces}>
        <path className="art-ink art-fill" d={box.faces} />
        <path className="art-ink" d={box.edges} />
      </g>
    ))}
  </>,
  <>
    <path className="plate-rim art-fill" d={planes[3]} />
    {net.edges.map((d) => <path key={d} className="plate-edge" d={d} />)}
    {net.nodes.map((n) => <circle key={`${n.x} ${n.y}`} className="plate-node" cx={n.x} cy={n.y} r="4" />)}
  </>,
];

/** The hero drawing. `state` is "idle", "busy" or "on"; CSS does the rest. */
const Plate = ({ state, copy }) => {
  // It assembles when the page loads, not each time the visitor navigates back.
  const hydrated = useHydrated();
  const [assemble] = useState(!hydrated);

  return (
    <svg
      viewBox={PLATE.viewBox}
      role="img"
      aria-label={copy.label}
      data-state={state}
      className={`plate w-full overflow-visible ${assemble ? "plate-assemble" : ""}`}
    >
      {posts.map((d) => <path key={d} className="art-line" strokeDasharray="2 5" d={d} />)}
      {layers.map((layer, i) => (
        <g key={i} className={`plate-layer-${i} ${toneClass(layerStage(i, layers.length))}`}>
          {layer}
          <path className="art-line" d={labels[i].leader} />
          <text x={labels[i].x} y={labels[i].y} className="fill-ink font-sans text-sm font-semibold">{copy.layers[i]}</text>
        </g>
      ))}
      {dots.map((dot, i) => (
        <circle key={i} className="plate-dot" cx={dot.x} cy={dot.y} r="3.5" style={{ animationDelay: dot.delay }} />
      ))}
    </svg>
  );
};

export default Plate;
