/* Applies saved display preferences before the page draws, so there is no flash of the wrong theme. */
(function () {
  var c = window.ASS_CONFIG || {};
  var themes = c.themes || ["dark", "buff"];
  var look = c.defaultTheme || "dark";
  var size = "default";
  try {
    var t = localStorage.getItem("ass-look");
    var s = localStorage.getItem("ass-size");
    if (t && themes.indexOf(t) > -1) look = t;
    if (s === "large" || s === "xl") size = s;
  } catch (e) { /* storage unavailable: use defaults */ }
  document.documentElement.setAttribute("data-look", look);
  document.documentElement.setAttribute("data-size", size);
})();
