import { useContext } from "react";

import { LocaleContext } from "./context.js";
import { localePath } from "./paths.js";

export const useLocale = () => {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used inside <LocaleLayout>");
  return { ...ctx, path: (p) => localePath(p, ctx.locale) };
};
