/* Theme toggle — persists choice to localStorage, falls back to OS pref */

(function () {
  var toggle = document.getElementById("theme-toggle");
  if (!toggle) return;

  var icon = toggle.querySelector(".theme-toggle-icon");
  var html = document.documentElement;

  function apply(theme) {
    html.setAttribute("data-theme", theme);
    if (icon) icon.textContent = theme === "dark" ? "☀" : "🌙";
  }

  /* --- restore saved choice --- */
  var saved = localStorage.getItem("theme");
  if (saved === "dark" || saved === "light") {
    apply(saved);
  }

  /* --- toggle --- */
  toggle.addEventListener("click", function () {
    var next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
    apply(next);
    localStorage.setItem("theme", next);
  });
})();
