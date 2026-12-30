import { useEffect, useRef } from "react";

import { ease } from "./scene3d.js";

// A piece is `draw(values) -> svg string`, with
//   draw.target(params, env) -> the numbers it is heading for,
//   draw.rate  (optional) how fast each one gets there, 0..1 per frame,
//   draw.from  (optional) where they start the first time the piece is seen.
const REST = { progress: 0.5, px: 0, py: 0, turn: 0 };

/** The finished, motionless values: what is prerendered and what reduced motion shows. */
export const finalState = (draw, params, turn = 0) => ({ ...params, ...draw.target(params, { ...REST, turn }) });

/** How far an element has crossed the screen: 0 as it enters, 1 once it is gone. */
export const scrollProgress = (el) => {
  const r = el.getBoundingClientRect();
  return Math.min(1, Math.max(0, (window.innerHeight - r.top) / (window.innerHeight + r.height)));
};

// One loop for every piece on screen. It stops when they all settle.
const live = new Set();
const pointer = { px: 0, py: 0 };
let frame = 0;

const tick = () => {
  frame = 0;
  // Every layout read comes before the first write.
  const reads = [...live].map((piece) => [piece, piece.read()]);
  let busy = false;
  for (const [piece, env] of reads) busy = piece.step(env) || busy;
  if (busy) wake();
};

const wake = () => {
  if (!frame && live.size && !document.hidden) frame = requestAnimationFrame(tick);
};

const sleep = () => {
  cancelAnimationFrame(frame);
  frame = 0;
};

const move = (values, goal, rate = {}) => {
  let moving = false;
  for (const [key, to] of Object.entries(goal)) {
    const from = values[key];
    const k = rate[key] ?? 0.06;
    if (Array.isArray(to)) values[key] = to.map((n, i) => ease(from?.[i] ?? n, n, k));
    else values[key] = ease(from ?? to, to, k);
    moving ||= [].concat(values[key]).some((n, i) => n !== [].concat(to)[i]);
  }
  return moving;
};

/** Animates the drawing inside the returned ref. `interactive` pieces turn and can be dragged. */
export const useScene = (draw, params, interactive = false) => {
  const ref = useRef(null);
  const latest = useRef(params);
  const update = useRef(null);

  useEffect(() => {
    const svg = ref.current;
    const section = svg.closest("section") ?? svg;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let visible = false;
    let seen = false;
    let drawn = "";
    let drag = null;
    let turn = 0;
    let speed = 0;
    let values;

    const paint = (state) => {
      const next = draw({ ...latest.current, ...state });
      if (next !== drawn) svg.innerHTML = drawn = next;
    };

    const piece = {
      read: () => ({ ...pointer, progress: scrollProgress(section) }),
      step: (env) => {
        if (interactive && drag === null) {
          speed *= 0.95;
          turn += speed + 0.0022;
        }
        const moving = move(values, draw.target(latest.current, { ...env, turn }), draw.rate);
        paint(values);
        return moving || interactive;
      },
    };

    // Something changed: show it now (reduced motion) or let the loop get there.
    const refresh = () => {
      if (!visible || document.hidden) return;
      if (still) paint(finalState(draw, latest.current, turn));
      else wake();
    };
    update.current = refresh;

    const observer = new IntersectionObserver((entries) => {
      visible = entries.at(-1).isIntersecting;
      if (!visible) {
        live.delete(piece);
        return;
      }
      // Only the numbers that move: the params are read fresh on every frame.
      if (!seen && !still) values = { ...draw.target(latest.current, { ...REST, turn }), ...draw.from?.(latest.current) };
      seen = true;
      if (!still) live.add(piece);
      refresh();
    });
    observer.observe(svg);

    const onPointer = (e) => {
      pointer.px = e.clientX / window.innerWidth - 0.5;
      pointer.py = e.clientY / window.innerHeight - 0.5;
      refresh();
    };
    const onVisibility = () => (document.hidden ? sleep() : refresh());
    const onDown = (e) => {
      drag = e.clientX;
      svg.setPointerCapture?.(e.pointerId);
    };
    const onDrag = (e) => {
      if (drag === null) return;
      speed = (e.clientX - drag) * 0.008;
      turn += speed;
      drag = e.clientX;
      refresh();
    };
    const onUp = () => (drag = null);

    const listeners = [
      [window, "scroll", refresh],
      [window, "resize", refresh],
      [window, "pointermove", onPointer],
      [document, "visibilitychange", onVisibility],
      ...(interactive
        ? [[svg, "pointerdown", onDown], [svg, "pointermove", onDrag], [svg, "pointerup", onUp], [svg, "pointercancel", onUp]]
        : []),
    ];
    for (const [target, type, fn] of listeners) target.addEventListener(type, fn, { passive: true });

    return () => {
      observer.disconnect();
      for (const [target, type, fn] of listeners) target.removeEventListener(type, fn);
      live.delete(piece);
      if (!live.size) sleep();
    };
  }, [draw, interactive]);

  useEffect(() => {
    latest.current = params;
    update.current();
  }, [params]);

  return ref;
};
