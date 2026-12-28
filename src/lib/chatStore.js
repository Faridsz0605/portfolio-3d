// The conversation lives in memory, per language: following a source link and
// coming back keeps it, reloading or closing the tab forgets it.
const EMPTY = [];
const turns = { en: EMPTY, es: EMPTY };
const listeners = new Set();

export const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const getTurns = (locale) => turns[locale];
export const getServerTurns = () => EMPTY;
export const setTurns = (locale, update) => {
  turns[locale] = update(turns[locale]);
  listeners.forEach((listener) => listener());
};
