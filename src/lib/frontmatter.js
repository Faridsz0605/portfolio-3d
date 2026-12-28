const parseValue = (value) => {
  const trimmed = value.trim();
  if (trimmed === "true") return true;
  if (trimmed === "false") return false;
  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    return trimmed
      .slice(1, -1)
      .split(",")
      .map((item) => item.trim().replace(/^['"]|['"]$/g, ""))
      .filter(Boolean);
  }
  return trimmed.replace(/^['"]|['"]$/g, "");
};

export const parseMarkdown = (raw) => {
  if (!raw.startsWith("---")) return { data: {}, content: raw };
  const closing = raw.indexOf("\n---", 3);
  if (closing === -1) return { data: {}, content: raw };

  const data = {};
  raw
    .slice(3, closing)
    .trim()
    .split("\n")
    .forEach((line) => {
      const i = line.indexOf(":");
      if (i === -1) return;
      data[line.slice(0, i).trim()] = parseValue(line.slice(i + 1));
    });

  return { data, content: raw.slice(closing + 4).trimStart() };
};
