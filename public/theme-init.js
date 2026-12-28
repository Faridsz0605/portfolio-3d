// Runs before first paint (blocking <script src>, CSP forbids inline). Dark unless the user picked light.
// The "js" class lets CSS hide scroll-reveal elements only when JavaScript can show them again.
document.documentElement.classList.add("js");
try {
  var t = localStorage.getItem("theme") === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]').content = t === "light" ? "#ece7e1" : "#1a1818";
} catch {
  document.documentElement.dataset.theme = "dark";
}
