export const THEME_KEY = "theme";
export const THEME_COLOR = { dark: "#1a1818", light: "#ece7e1" };

/** Stored value -> theme. Dark is the default; anything but "light" is dark. */
export const resolveTheme = (stored) => (stored === "light" ? "light" : "dark");

export const readTheme = () => {
  try {
    return resolveTheme(localStorage.getItem(THEME_KEY));
  } catch {
    return "dark";
  }
};

export const applyTheme = (theme) => {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[theme]);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* storage blocked: the choice lasts for this page only */
  }
};
