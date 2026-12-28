// Loaded with the transcript, on the first question.
const TIMEOUT_MS = 30_000;
const safe = (url) => typeof url === "string" && (/^https:\/\//.test(url) || /^\/(?!\/)/.test(url));

/** -> { answer, sources, status }, or null when there is no usable reply. */
export const ask = async (url, body) => {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const data = await response.json();
    if (typeof data.answer !== "string" || !Array.isArray(data.sources)) return null;
    return { answer: data.answer, status: data.status, sources: data.sources.filter((s) => safe(s?.url)) };
  } catch {
    return null;
  }
};
