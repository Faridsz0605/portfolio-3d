// Line drawings on a 56px grid. Colors come from the theme through the art-* classes.
const nodes = [[12, 18], [12, 38], [28, 10], [28, 28], [28, 46], [45, 28]];

const shapes = {
  db: (
    <>
      <path className="art-ink art-fill" d="M11 14v28a17 6 0 0 0 34 0V14" />
      <ellipse className="art-ink art-fill" cx="28" cy="14" rx="17" ry="6" />
      <path className="art-ink" d="M11 23a17 6 0 0 0 34 0M11 33a17 6 0 0 0 34 0" />
    </>
  ),
  app: <path className="art-ink art-fill" d="M9 11h38v34H9zM9 20h38M16 29h12M16 36h20" />,
  api: (
    <>
      <path className="art-ink art-fill" d="M9 11h38v34H9z" />
      <path className="art-ink" d="M22 20l-7 8 7 8M34 20l7 8-7 8" />
    </>
  ),
  file: (
    <>
      <path className="art-ink art-fill" d="M14 9h19l9 9v29H14z" />
      <path className="art-ink" d="M33 9v9h9M20 27h16M20 34h16M20 41h10" />
    </>
  ),
  flow: (
    <>
      <circle className="art-ink art-fill" cx="28" cy="28" r="20" />
      <path className="art-ink" d="M17 21h7l8 14h7M17 35h7l8-14h7" />
    </>
  ),
  wh: (
    <>
      <path className="art-signal art-fill" d="M6 6h44v44H6z" />
      <path className="art-signal" d="M17 6v44M28 6v44M39 6v44M6 17h44M6 28h44M6 39h44" />
    </>
  ),
  cube: (
    <>
      <path className="art-signal art-fill" d="M28 6l20 11v22L28 50 8 39V17z" />
      <path className="art-signal" d="M8 17l20 11 20-11M28 28v22M18 11.5l20 11v22M38 11.5l-20 11v22M8 28l20 11 20-11" />
    </>
  ),
  bi: (
    <>
      <path className="art-ink" d="M7 47h42" />
      <path className="art-ink art-fill" d="M13 47V33h7v14M24.5 47V23h7v24M36 47V11h7v36" />
    </>
  ),
  gate: (
    <>
      <path className="art-ink art-fill" d="M28 7l18 7v13c0 11-8 18-18 22-10-4-18-11-18-22V14z" />
      <path className="art-ink" d="M20 28l6 6 11-12" />
    </>
  ),
  find: (
    <>
      <path className="art-ink" d="M9 13h22M9 22h14M9 31h10" />
      <circle className="art-ink art-fill" cx="33" cy="30" r="10" />
      <path className="art-ink" d="M40 37l9 9" />
    </>
  ),
  net: (
    <>
      <path className="art-line" d="M12 18L28 10M12 18l16 10M12 18l16 28M12 38l16-28M12 38l16-10M12 38l16 8M28 10l17 18M28 28h17M28 46l17-18" />
      {nodes.map(([x, y]) => <circle key={`${x}-${y}`} className="fill-signal" cx={x} cy={y} r="4" />)}
    </>
  ),
  say: (
    <>
      <path className="art-ink art-fill" d="M8 11h40v27H26l-9 9v-9H8z" />
      <path className="art-ink" d="M16 20h24M16 28h15" />
    </>
  ),
  cloud: (
    <>
      <path className="art-ink art-fill" d="M16 42a10 10 0 0 1-1-20 14 14 0 0 1 27-1 10.5 10.5 0 0 1-1 21z" />
      <path className="art-ink" d="M28 37V25M23 30l5-5 5 5" />
    </>
  ),
};

const Icon = ({ name, className }) => (
  <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true" focusable="false" className={className}>
    {shapes[name]}
  </svg>
);

export default Icon;
