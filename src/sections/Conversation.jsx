// Loaded on the first question, so it stays out of the initial bundle.
import { useEffect, useRef } from "react";
import { Link } from "react-router";

const Source = ({ title, url }) =>
  url.startsWith("/") && !url.endsWith(".pdf") ? (
    <Link to={url} className="link">{title}</Link>
  ) : (
    <a href={url} className="link" target="_blank" rel="noopener noreferrer">{title}</a>
  );

/** The turns of a conversation; scrolls its box so the newest question is on top. */
const Conversation = ({ turns, copy }) => {
  const list = useRef(null);

  useEffect(() => {
    const box = list.current?.parentElement;
    const last = list.current?.lastElementChild;
    if (box && last) box.scrollTop = last.offsetTop;
  }, [turns]);

  return (
    <ol ref={list}>
      {turns.map((turn, i) => (
        <li key={i} className="border-b border-line py-6 last:border-0">
          <p className="break-words font-display text-2xl leading-snug">
            <span className="sr-only">{copy.you}: </span>
            {turn.q}
          </p>
          {turn.pending ? (
            <p className="mt-3 animate-pulse text-muted">{copy.thinking}</p>
          ) : (
            <div className="chat-answer">
              <p className="mt-3 max-w-[62ch] whitespace-pre-line break-words leading-8 text-muted">
                <span className="sr-only">{copy.answer}: </span>
                {turn.answer}
              </p>
              {turn.sources.length > 0 && (
                <div className="mt-4 flex flex-wrap items-baseline gap-x-5 gap-y-2 text-sm">
                  <p className="text-muted">{copy.sources}:</p>
                  <ul className="contents">
                    {turn.sources.map((source) => (
                      <li key={source.url}>
                        <Source {...source} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </li>
      ))}
    </ol>
  );
};

export default Conversation;
