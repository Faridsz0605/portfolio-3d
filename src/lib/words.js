// An answer is faded in word by word. Each piece keeps the whitespace after it,
// so line breaks survive and the pieces join back into the exact text.
export const splitWords = (text) => text.match(/^\s+|\S+\s*/g) ?? [];

/** Milliseconds between words: quick, and at most 2.5 s for the whole answer. */
export const wordDelay = (count) => Math.min(35, 2500 / count);
