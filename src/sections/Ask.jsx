import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Link } from "react-router";

import { useLocale } from "../i18n/useLocale";
import { CHAT_URL, chatEnabled } from "../lib/chatConfig";
import { getServerTurns, getTurns, setTurns, subscribe } from "../lib/chatStore";
import { defaultSources } from "../lib/chatSources";
import { useHydrated } from "../lib/useHydrated";

export const MAX_TURNS = 10;
const HISTORY = 3;

let runtime;
let loaded;
const load = () =>
  (runtime ??= Promise.all([import("./Conversation.jsx"), import("../lib/chatClient.js")]).then(
    ([view, client]) => (loaded = { Conversation: view.default, ask: client.ask }),
    (error) => {
      runtime = undefined; // try again next time
      throw error;
    },
  ));

const row = "block h-full w-full border-b border-line py-3.5 text-left text-sm leading-6 transition-colors duration-200 hover:border-ink";

/**
 * The composer, the suggested questions and the conversation. Until JavaScript
 * runs (or when no chat API is configured) each suggestion is a link to the page
 * that answers it.
 */
const Ask = () => {
  const { t, locale, path } = useLocale();
  const c = t.chat;
  const hydrated = useHydrated();
  const turns = useSyncExternalStore(subscribe, () => getTurns(locale), getServerTurns);
  const [value, setValue] = useState("");
  const [, setReady] = useState(Boolean(loaded));
  const input = useRef(null);
  const startOver = useRef(null);
  const interactive = chatEnabled && hydrated;
  const pending = turns.some((turn) => turn.pending);
  const full = turns.length >= MAX_TURNS && !pending;
  const Conversation = loaded?.Conversation;

  // Coming back to a conversation started earlier in this visit.
  useEffect(() => {
    if (turns.length && !loaded) load().then(() => setReady(true), () => {});
  }, [turns.length]);

  const send = async (question) => {
    const q = question.trim();
    if (!q || getTurns(locale).some((turn) => turn.pending) || getTurns(locale).length >= MAX_TURNS) return;
    // Questions the API refused are never sent back to it.
    const history = turns.filter((x) => x.status === "answered" || x.status === "unknown").slice(-HISTORY).map((x) => x.q);
    const index = getTurns(locale).length;
    const unavailable = { answer: c.unavailable, sources: defaultSources(t, locale), status: "fallback" };
    const settle = (result) => {
      const typing = input.current?.form.contains(document.activeElement);
      setTurns(locale, (all) => all.map((x, i) => (i === index ? { q, ...result } : x)));
      // The last answer removes the composer: hand its focus on instead of losing it.
      if (typing && index + 1 >= MAX_TURNS) requestAnimationFrame(() => startOver.current?.focus());
    };

    setValue("");
    setTurns(locale, (all) => [...all, { q, pending: true }]);
    input.current?.focus();
    try {
      const { ask } = await load();
      setReady(true);
      settle((await ask(CHAT_URL, { message: q, history, locale })) ?? unavailable);
    } catch {
      settle(unavailable);
    }
  };

  const restart = () => {
    setTurns(locale, () => getServerTurns());
    requestAnimationFrame(() => input.current?.focus());
  };

  return (
    <div className="mt-8">
      {chatEnabled && (
        <>
          <p id="ask-intro" className="text-base text-muted">{c.subtitle}</p>

          {/* The log exists before its first entry so screen readers announce it. Its
              height is fixed once open, so a late answer does not move the page. */}
          <div
            role="log"
            aria-label={c.log}
            tabIndex={turns.length ? 0 : undefined}
            className={turns.length ? "relative mt-4 h-[min(26rem,44svh)] overflow-y-auto overscroll-contain border-t border-line pr-2" : undefined}
          >
            {turns.length > 0 && Conversation && <Conversation key={locale} turns={turns} copy={c} />}
            {turns.length > 0 && !Conversation && (
              <p className="py-6 text-muted">
                {turns.at(-1).pending ? c.thinking : c.unavailable}{" "}
                {!turns.at(-1).pending && <Link to={path("/about")} className="link">{t.nav.about}</Link>}
              </p>
            )}
          </div>

          {full ? (
            <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-line pt-6">
              <p id="ask-done" className="text-sm">{c.done}</p>
              <button ref={startOver} type="button" aria-describedby="ask-done" className="btn-ghost" onClick={restart}>
                {c.restart}
              </button>
            </div>
          ) : (
            <form
              className="composer mt-4 flex items-center gap-3 border-b border-ink pb-3"
              onSubmit={(e) => {
                e.preventDefault();
                send(value);
              }}
            >
              <label htmlFor="ask" className="sr-only">{c.inputLabel}</label>
              <input
                ref={input}
                id="ask"
                name="question"
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onFocus={() => load().catch(() => {})}
                placeholder={c.placeholder}
                maxLength={500}
                autoComplete="off"
                enterKeyHint="send"
                aria-describedby="ask-notice"
                className="min-w-0 flex-1 bg-transparent py-2 font-display text-xl text-ink caret-signal placeholder:text-muted md:text-3xl"
              />
              <button type="submit" className="btn-primary px-4 disabled:opacity-60 sm:px-7" disabled={!hydrated || pending}>
                {pending ? c.sending : c.send}
              </button>
            </form>
          )}
        </>
      )}

      {turns.length === 0 && (
        <ul aria-label={c.suggestionsLabel} className="mt-4 grid gap-x-8 sm:grid-cols-2">
          {c.suggestions.map((s) => (
            <li key={s.q}>
              {interactive ? (
                <button type="button" className={row} onClick={() => send(s.q)}>{s.q}</button>
              ) : (
                <Link to={path(s.to)} className={row}>{s.q}</Link>
              )}
            </li>
          ))}
        </ul>
      )}

      {chatEnabled && <p id="ask-notice" className="mt-5 max-w-xl text-xs leading-5 text-muted">{c.notice}</p>}
    </div>
  );
};

export default Ask;
