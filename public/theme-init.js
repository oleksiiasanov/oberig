// Applies the saved theme before the first paint (dark is the default). Kept as a file so the
// Content-Security-Policy (script-src 'self') allows it.
try {
  if (localStorage.getItem("dvision-theme") === "light") document.documentElement.dataset.theme = "light";
} catch (error) {
  // Storage unavailable: keep the default dark theme.
}
