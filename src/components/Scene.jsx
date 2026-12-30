import { useRef, useState } from "react";

import { finalState, useScene } from "../lib/useScene";

/**
 * One 3D piece. The SVG is a picture with a name: never a tab stop, and whatever
 * can be picked in it (`data-i`) can also be picked from the list beside it.
 */
const Scene = ({ draw, params, label, viewBox, className = "", interactive = false, onPick }) => {
  // Set once: later frames are written by the loop, and React must not undo them.
  const [markup] = useState(() => ({ __html: draw(finalState(draw, params)) }));
  const ref = useScene(draw, params, interactive);
  const pressed = useRef(null);

  // Not onClick: a frame can replace the shape between press and release.
  const press = (e) => {
    const hit = e.target.closest("[data-i]");
    pressed.current = hit && { i: Number(hit.getAttribute("data-i")), x: e.clientX, y: e.clientY };
  };
  const release = (e) => {
    const from = pressed.current;
    pressed.current = null;
    if (from && Math.hypot(e.clientX - from.x, e.clientY - from.y) < 8) onPick(from.i);
  };

  return (
    <svg
      ref={ref}
      role="img"
      aria-label={label}
      viewBox={viewBox}
      className={`scene ${interactive ? "cursor-grab active:cursor-grabbing" : ""} ${className}`}
      dangerouslySetInnerHTML={markup}
      {...(onPick && { onPointerDown: press, onPointerUp: release })}
    />
  );
};

export default Scene;
