/*
  AI SEND Studio: display preferences, the last library used and saved-data keys, defined once.

  Runs in the <head>, before the page draws, so there is no flash of the wrong theme.
  js/app.js reads window.ASS_PREFS, so the storage keys, text sizes and validation rules
  live only here. To add a text size: add it to "sizes" below and add a matching
  :root[data-size="..."] rule in css/styles.css.
*/
(function () {
  var c = window.ASS_CONFIG || {};
  var themes = c.themes || ["dark", "buff"];
  var defaultLook = c.defaultTheme || "dark";
  var sizes = [
    { id: "default", label: "Default" },
    { id: "large", label: "Large" },
    { id: "xl", label: "Extra large" }
  ];
  var sizeIds = sizes.map(function (s) { return s.id; });

  var P = window.ASS_PREFS = {
    keys: {
      look: "ass-look", size: "ass-size", mode: "ass-mode", welcomed: "ass-welcomed",
      stars: "ass-stars", recent: "ass-recent",                  // prompt library
      adminStars: "ass-admin-stars", adminRecent: "ass-admin-recent" // AI Admin Assistant
    },
    themes: themes,
    defaultLook: defaultLook,
    lookNames: { dark: "Dark", buff: "Buff", light: "Light" },
    sizes: sizes,
    defaultSize: "default",
    validLook: function (v) { return themes.indexOf(v) > -1 ? v : defaultLook; },
    validSize: function (v) { return sizeIds.indexOf(v) > -1 ? v : "default"; },
    sizeLabel: function (v) { for (var i = 0; i < sizes.length; i++) if (sizes[i].id === v) return sizes[i].label; return v; },
    apply: function (look, size) {
      document.documentElement.setAttribute("data-look", P.validLook(look));
      document.documentElement.setAttribute("data-size", P.validSize(size));
    }
  };

  var look = null, size = null, mode = null;
  try {
    look = localStorage.getItem(P.keys.look);
    size = localStorage.getItem(P.keys.size);
    mode = localStorage.getItem(P.keys.mode);
  } catch (e) { /* storage unavailable: use defaults */ }
  P.apply(look, size);
  // Which library was last used: "admin" (AI Admin Assistant) or the prompt library.
  document.documentElement.setAttribute("data-mode", mode === "admin" ? "admin" : "classroom");
})();
