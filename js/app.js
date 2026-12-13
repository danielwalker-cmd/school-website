/*
  AI SEND Studio: core behaviour.

  Content lives in /data (prompts, examples, tools, In focus, settings). This file should not
  need editing to add, remove, reorder or change prompts.

  Stored in localStorage on this browser only: display preferences, starred prompt ids and
  recently used prompt ids. Nothing is sent to any server by this code.
*/
(function () {
  "use strict";

  var CONFIG = window.ASS_CONFIG || {};
  var PROMPTS = window.ASS_PROMPTS || [];
  var CATEGORIES = window.ASS_CATEGORIES || [];
  var SYNONYMS = window.ASS_SYNONYMS || {};
  var TOOLS = window.ASS_TOOLS || [];
  var FOCUS = window.ASS_IN_FOCUS || {};
  var THEMES = CONFIG.themes || ["dark", "buff"];
  var DEFAULT_LOOK = CONFIG.defaultTheme || "dark";
  var RECENT_LIMIT = CONFIG.recentLimit || 4;
  var LOOK_NAMES = { dark: "Dark", buff: "Buff", light: "Light" };
  var SIZE_NAMES = { "default": "Default", large: "Large", xl: "Extra large" };
  var KEY = { look: "ass-look", size: "ass-size", stars: "ass-stars", recent: "ass-recent", welcomed: "ass-welcomed" };
  var REDUCED = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var IS_MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");

  /* ---------- Icons (named in data/prompts.js) ---------- */
  var ICONS = {
    pencil: '<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>',
    document: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    book: '<path d="M3 5.5c3-1.2 6-1.2 9 .8 3-2 6-2 9-.8V19c-3-1.2-6-1.2-9 .8-3-2-6-2-9-.8zM12 6.3v13.5"/>',
    whiteboard: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M7 20l2-4M17 20l-2-4M7 8.5h6M7 11.5h9"/>',
    cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5M22 9v6"/>',
    lightbulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    checklist: '<path d="M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17M11 6h9M11 12h9M11 18h9"/>',
    speech: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/>',
    layout: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 9v12"/>',
    story: '<path d="M6 3h11a2 2 0 0 1 2 2v16l-3-2-3 2V5"/><path d="M6 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7"/>',
    accessibility: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="7.5" r="1.3"/><path d="M7.5 10l4.5 1 4.5-1M12 11v3.5M12 14.5l-2.5 4M12 14.5l2.5 4"/>',
    review: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20l-4.5-4.5M7.5 10.5l2 2 3.5-3.5"/>'
  };
  var STAR = '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>';
  var COPY = '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>';
  var TICK = '<path d="M5 12.5l4.5 4.5L19 7.5"/>';
  var CHEV = '<path d="M6 9l6 6 6-6"/>';
  var SHIELD = '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>';
  function svg(body, cls) { return '<svg class="i' + (cls ? " " + cls : "") + '" aria-hidden="true" viewBox="0 0 24 24">' + body + "</svg>"; }

  /* ---------- Helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
    setRaw: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) { /* storage unavailable */ } }
  };
  var byId = {};
  PROMPTS.forEach(function (p) { byId[p.id] = p; });
  var catLabel = {};
  CATEGORIES.forEach(function (c) { catLabel[c.id] = c.label; });
  function validIds(list) { return (Array.isArray(list) ? list : []).filter(function (id, i, a) { return byId[id] && a.indexOf(id) === i; }); }

  /* Text in [square brackets] is highlighted wherever prompts are shown. */
  function highlight(text) { return esc(text).replace(/\[([^\]]+)\]/g, '<mark class="ph">[$1]</mark>'); }

  var announceTimer;
  function announce(msg) {
    var el = $("announce");
    el.textContent = "";
    clearTimeout(announceTimer);
    announceTimer = setTimeout(function () { el.textContent = msg; }, 80);
  }

  /* ---------- State ---------- */
  var state = {
    query: "",
    category: "all",
    starredOnly: false,
    stars: validIds(store.get(KEY.stars, [])),
    recent: validIds(store.get(KEY.recent, [])).slice(0, RECENT_LIMIT),
    open: {},
    examples: {},
    toolTab: TOOLS.length ? TOOLS[0].id : ""
  };

  /* ---------- Prompt rendering ---------- */
  var FIELD_LINE = /^[A-Z][^:\n\[\]]{0,40}: \[[^\]]+\]$/;
  function promptHtml(text) {
    var paras = text.split(/\n\s*\n/);
    var fields = [];
    while (paras.length && FIELD_LINE.test(paras[0].trim())) fields.push(paras.shift().trim());
    var html = "";
    if (fields.length) {
      html += '<div class="fields"><p class="fields-label">Information to add</p>' +
        fields.map(function (f) { return "<p>" + highlight(f) + "</p>"; }).join("") + "</div>";
    }
    paras.forEach(function (para) {
      var lines = para.split("\n").filter(function (l) { return l.trim(); });
      if (lines.every(function (l) { return /^- /.test(l); })) {
        html += "<ul>" + lines.map(function (l) { return "<li>" + highlight(l.slice(2)) + "</li>"; }).join("") + "</ul>";
      } else if (lines.every(function (l) { return /^\d+\. /.test(l); })) {
        html += "<ol>" + lines.map(function (l) { return "<li>" + highlight(l.replace(/^\d+\. /, "")) + "</li>"; }).join("") + "</ol>";
      } else {
        html += "<p>" + lines.map(highlight).join("<br>") + "</p>";
      }
    });
    return html;
  }
  function needsUploadNote(p) { return /attach|paste lesson content|powerpoint/i.test(p.prompt); }

  function exampleHtml(p, pid) {
    var ex = p.example;
    return '<div class="example" id="ex-' + pid + '"' + (state.examples[pid] ? "" : " hidden") + ">" +
      '<div class="example-head"><h4>Illustrative example: ' + esc(ex.title) + "</h4>" +
      "<p>Written for AI SEND Studio to show the kind of output to expect. It is not a verified Copilot output, and any output still needs checking.</p></div>" +
      ex.blocks.map(function (b) {
        var cls = "ex-block" + (b.kind ? " " + b.kind : "");
        return '<div class="' + cls + '">' +
          (b.label ? "<h5>" + esc(b.label) + "</h5>" : "") +
          (b.paras || []).map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("") +
          (b.items ? '<ul class="' + (b.plain ? "plain" : "") + '">' + b.items.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" : "") +
          (b.after || []).map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("") +
          "</div>";
      }).join("") +
      "</div>";
  }

  function cardHtml(p) {
    var pid = p.id;
    var starred = state.stars.indexOf(p.id) > -1;
    var open = !!state.open[pid];
    var exOpen = !!state.examples[pid];
    return '<article class="card' + (open ? " is-open" : "") + '" id="card-' + pid + '" aria-labelledby="t-' + pid + '">' +
      '<div class="card-head">' +
        '<span class="card-icon">' + svg(ICONS[p.icon] || ICONS.document) + "</span>" +
        '<div><h3 id="t-' + pid + '">' + esc(p.title) + '</h3><p class="card-desc">' + esc(p.description) + "</p></div>" +
        '<button class="icon-btn star" type="button" data-star="' + pid + '" aria-pressed="' + starred + '" aria-label="Star ' + esc(p.title) + '" title="' + (starred ? "Remove from starred" : "Add to starred") + '">' + svg(STAR) + "</button>" +
      "</div>" +
        '<div class="card-actions">' +
          '<button class="btn-primary" type="button" data-copy="' + pid + '">' + svg(COPY) + '<span class="lbl">Copy prompt</span><span class="sr-only">: ' + esc(p.title) + "</span></button>" +
          '<button class="btn" type="button" data-preview="' + pid + '" aria-expanded="' + open + '" aria-controls="pv-' + pid + '">Preview<span class="sr-only">: ' + esc(p.title) + "</span>" + svg(CHEV, "chev") + "</button>" +
        "</div>" +
        '<div class="preview" id="pv-' + pid + '"' + (open ? "" : " hidden") + ">" +
          '<p class="preview-guide">Paste into Copilot and replace the text in square brackets.</p>' +
          (needsUploadNote(p) ? '<p class="upload-note">' + svg(SHIELD) + "<span>Before attaching or pasting lesson materials, remove names, confidential notes and other identifying details.</span></p>" : "") +
          '<div class="prompt-text" id="pt-' + pid + '">' + promptHtml(p.prompt) + "</div>" +
          '<div class="preview-foot">' +
            (p.example ? '<button class="text-btn" type="button" data-example="' + pid + '" aria-expanded="' + exOpen + '" aria-controls="ex-' + pid + '">See an example<span class="sr-only">: ' + esc(p.title) + "</span>" + svg(CHEV, "chev") + "</button>" : "") +
            '<button class="text-btn" type="button" data-preview="' + pid + '" data-close-preview aria-controls="pv-' + pid + '">Close preview<span class="sr-only">: ' + esc(p.title) + "</span></button>" +
          "</div>" +
          (p.example ? exampleHtml(p, pid) : "") +
        "</div>" +
    "</article>";
  }

  /* ---------- Search ---------- */
  var STOP = {};
  ("a an the and or of to for in on at with my our their his her its is are be can cant can't cannot " +
   "do does doesnt doesn't dont don't wont won't need needs want how what who which some any into from " +
   "pupil pupils student students child children kid kids class lesson someone they them it i me " +
   "struggles struggle struggling finds find hard difficult difficulty trouble able unable").split(" ")
    .forEach(function (w) { STOP[w] = 1; });
  var haystacks = {};
  PROMPTS.forEach(function (p) {
    haystacks[p.id] = (" " + [p.title, p.description,
      (p.categories || []).map(function (c) { return catLabel[c] || c; }).join(" "),
      (p.keywords || []).join(" ")].join(" | ") + " ").toLowerCase().replace(/[’']/g, "'");
  });
  function normalise(q) { return q.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9'\- ]+/g, " ").replace(/\s+/g, " ").trim(); }
  function termGroups(q) {
    q = " " + normalise(q) + " ";
    var groups = [];
    Object.keys(SYNONYMS).sort(function (a, b) { return b.length - a.length; }).forEach(function (k) {
      if (k.indexOf(" ") > -1 && q.indexOf(" " + k + " ") > -1) {
        groups.push([k].concat(SYNONYMS[k]));
        q = q.replace(" " + k + " ", " ");
      }
    });
    q.trim().split(" ").forEach(function (w) {
      if (!w || STOP[w]) return;
      var g = [w];
      if (SYNONYMS[w]) g = g.concat(SYNONYMS[w]);
      groups.push(g);
    });
    return groups;
  }
  function termHit(h, t) {
    if (t.length <= 3) return new RegExp("[^a-z]" + t.replace(/[^a-z0-9]/g, "") + "s?[^a-z]").test(h);
    if (h.indexOf(t) > -1) return true;
    if (/s$/.test(t) && h.indexOf(t.slice(0, -1)) > -1) return true; // plural typed, singular stored
    if (/ing$/.test(t) && t.length > 6 && h.indexOf(t.slice(0, -3)) > -1) return true;
    return false;
  }
  function score(p, groups) {
    var h = haystacks[p.id];
    return groups.reduce(function (n, g) { return n + (g.some(function (t) { return termHit(h, t); }) ? 1 : 0); }, 0);
  }
  function visiblePrompts() {
    var list = PROMPTS.filter(function (p) {
      if (state.category !== "all" && (p.categories || []).indexOf(state.category) < 0) return false;
      if (state.starredOnly && state.stars.indexOf(p.id) < 0) return false;
      return true;
    });
    var groups = termGroups(state.query);
    if (!state.query.trim()) return list;
    if (!groups.length) return list; // only common words typed
    // Prompts matching every meaningful word; if none do, those matching the most words.
    var scored = list.map(function (p) { return { p: p, s: score(p, groups) }; });
    var best = scored.reduce(function (m, x) { return Math.max(m, x.s); }, 0);
    if (!best) return [];
    return scored.filter(function (x) { return x.s === best; }).map(function (x) { return x.p; });
  }

  /* ---------- Rendering ---------- */
  function renderFilters() {
    var chips = [{ id: "all", label: "All" }].concat(CATEGORIES);
    $("filters").innerHTML = chips.map(function (c) {
      return '<button class="chip" type="button" data-cat="' + esc(c.id) + '" aria-pressed="' + (state.category === c.id) + '">' + esc(c.label) + "</button>";
    }).join("");
    $("starred-filter").setAttribute("aria-pressed", state.starredOnly);
  }

  function renderGrid(announceIt) {
    var list = visiblePrompts();
    $("grid").innerHTML = list.map(cardHtml).join("");
    var filtered = !!state.query.trim() || state.category !== "all" || state.starredOnly;
    var n = list.length, total = PROMPTS.length;
    var msg = filtered ? "Showing " + n + " of " + total + " prompts" : total + " prompts";
    $("count").textContent = msg;
    $("clear-filters").hidden = !filtered;
    $("clear-search").hidden = !state.query;
    $("empty").hidden = n > 0;
    if (!n) {
      var em;
      if (state.starredOnly && !state.stars.length) em = "You haven’t starred any prompts yet. Use the star on a prompt card to save it here.";
      else if (state.query.trim()) em = "Nothing matches “" + state.query.trim() + "”" + (state.category !== "all" || state.starredOnly ? " with these filters" : "") + ". Try a broader word, such as vocabulary, steps or assessment.";
      else em = "No prompts match these filters.";
      $("empty-msg").textContent = em;
    }
    if (announceIt) announce(n ? msg : "No prompts match. " + $("empty-msg").textContent);
  }

  function renderRecent() {
    var ids = validIds(state.recent);
    $("recent").hidden = !ids.length;
    $("recent-list").innerHTML = ids.map(function (id) {
      var p = byId[id];
      return '<li class="recent-item"><span>' + esc(p.title) + '</span><button class="icon-btn" type="button" data-copy="' + id + '" aria-label="Copy prompt: ' + esc(p.title) + '" title="Copy prompt">' + svg(COPY) + "</button></li>";
    }).join("");
  }

  function renderFocus() {
    var ids = validIds(FOCUS.promptIds);
    var on = FOCUS.enabled === true && ids.length > 0;
    $("in-focus").hidden = !on;
    if (!on) return;
    $("in-focus-label").textContent = FOCUS.label || "In focus";
    $("in-focus-title").textContent = FOCUS.title || "In focus";
    $("in-focus-desc").textContent = FOCUS.description || "";
    $("in-focus-desc").hidden = !FOCUS.description;
    $("in-focus-list").innerHTML = ids.map(function (id) {
      return '<li><button class="text-btn" type="button" data-goto="' + id + '">' + esc(byId[id].title) + "</button></li>";
    }).join("");
  }

  function renderTools() {
    $("tool-tabs").innerHTML = TOOLS.map(function (sec) {
      var sel = sec.id === state.toolTab;
      return '<button class="tab" type="button" role="tab" id="tab-' + esc(sec.id) + '" aria-controls="panel-' + esc(sec.id) + '" aria-selected="' + sel + '" tabindex="' + (sel ? 0 : -1) + '">' + esc(sec.title) + "</button>";
    }).join("");
    $("tool-panels").innerHTML = TOOLS.map(function (sec) {
      return '<div class="tool-panel" role="tabpanel" id="panel-' + esc(sec.id) + '" aria-labelledby="tab-' + esc(sec.id) + '"' + (sec.id === state.toolTab ? "" : " hidden") + ">" +
        sec.items.map(function (t) {
          var tid = sec.id + "-" + t.id;
          return '<div class="tool">' +
            '<p class="tool-title" id="tt-' + tid + '">' + esc(t.title) + "</p>" +
            '<button class="icon-btn" type="button" data-tool-copy="' + esc(sec.id) + "|" + esc(t.id) + '" aria-label="Copy: ' + esc(t.title) + '" title="Copy">' + svg(COPY) + "</button>" +
            '<p class="tool-text" id="tx-' + tid + '">' + highlight(t.text) + "</p>" +
            '<button class="text-btn" type="button" data-tool-full="' + tid + '" aria-expanded="false" aria-controls="tx-' + tid + '"><span class="lbl">Show full wording</span><span class="sr-only">: ' + esc(t.title) + "</span></button>" +
            "</div>";
        }).join("") +
        "</div>";
    }).join("");
  }

  /* ---------- Clipboard ---------- */
  function legacyCopy(text) {
    var active = document.activeElement;
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "0";
    ta.style.left = "0";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    if (active && active.focus) active.focus();
    return ok;
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  /* Copy failure notice (role="alert"). Success is shown in the "Prompt copied" dialog instead. */
  var toastTimer, toastHold = false;
  function showError(title, message) {
    $("toast-title").textContent = title;
    $("toast-name").textContent = message;
    $("toast").hidden = false;
    scheduleToastHide();
  }
  function scheduleToastHide() {
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { if (!toastHold) $("toast").hidden = true; }, (CONFIG.toastSeconds || 8) * 1000);
  }
  function hideToast() { clearTimeout(toastTimer); $("toast").hidden = true; }

  /* "Prompt copied" dialog, shared by every copy action */
  function showCopied(opener) {
    hideToast();
    var d = $("copied");
    if (d.open) { d.classList.remove("is-closing"); return; }
    openDialog("copied", opener);
  }

  function setPreview(pid, open) {
    state.open[pid] = open;
    var pv = $("pv-" + pid);
    if (pv) { pv.hidden = !open; pv.parentNode.classList.toggle("is-open", open); }
    all('[data-preview="' + pid + '"]:not([data-close-preview])').forEach(function (b) { b.setAttribute("aria-expanded", open); });
  }

  function copyPrompt(id, btn) {
    var p = byId[id];
    if (!p) return;
    copyText(p.prompt).then(function (ok) {
      if (ok) {
        state.recent = [id].concat(state.recent.filter(function (x) { return x !== id; })).slice(0, RECENT_LIMIT);
        store.set(KEY.recent, state.recent);
        if (btn && btn.classList.contains("btn-primary")) {
          var lbl = btn.querySelector(".lbl");
          btn.classList.add("is-done");
          if (lbl) lbl.textContent = "Copied";
          setTimeout(function () { btn.classList.remove("is-done"); if (lbl) lbl.textContent = "Copy prompt"; }, 1600);
        }
        var inRecent = btn && btn.closest("#recent-list");
        renderRecent();
        var opener = btn;
        if (inRecent) opener = document.querySelector('#recent-list [data-copy="' + id + '"]') || $("search");
        showCopied(opener);
      } else {
        // Show the prompt and select it so it can be copied with the keyboard.
        if (!$("pt-" + id)) { clearAll(); }
        setPreview(id, true);
        var el = $("pt-" + id);
        if (el) {
          el.scrollIntoView({ block: "nearest" });
          var r = document.createRange();
          r.selectNodeContents(el);
          var sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(r);
        }
        showError("Couldn’t copy automatically", "The prompt for " + p.title + " is open and selected. Press " + (IS_MAC ? "Cmd + C" : "Ctrl + C") + " to copy it.");
      }
    });
  }

  /* ---------- Dialogs (native dialog: focus stays inside; Escape closes) ----------
     Dialogs with the "animated" class play a short exit animation before closing. */
  var openers = {};
  function openDialog(id, opener) {
    var d = $(id);
    if (!d || d.open) return;
    openers[id] = opener || document.activeElement;
    if (id === "prefs") { syncPrefs(); resetConfirms(); }
    d.classList.remove("is-closing");
    if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", "");
    var first = d.querySelector("[data-autofocus]") || d.querySelector(".dialog-head .close");
    if (first) first.focus({ preventScroll: true });
    d.scrollTop = 0; // long dialogs (e.g. welcome on a phone) open at their heading
  }
  function finishClose(d) {
    d.classList.remove("is-closing");
    if (typeof d.close === "function") d.close(); else { d.removeAttribute("open"); restoreFocus(d); }
  }
  function closeDialog(d) {
    if (!d.open || d.classList.contains("is-closing")) return;
    if (d.id === "welcome") store.setRaw(KEY.welcomed, "1");
    if (!d.classList.contains("animated") || REDUCED.matches) { finishClose(d); return; }
    d.classList.add("is-closing");
    var done = false;
    var end = function () { if (done) return; done = true; finishClose(d); };
    d.addEventListener("animationend", function h(e) { if (e.target === d) { d.removeEventListener("animationend", h); end(); } });
    setTimeout(end, 400); // safety net if the animation does not run
  }
  function restoreFocus(d) {
    var o = openers[d.id];
    if (d.id === "welcome") o = $("search");
    if (o && document.contains(o) && o.focus) o.focus();
  }
  all("dialog").forEach(function (d) {
    d.addEventListener("close", function () { restoreFocus(d); });
    d.addEventListener("cancel", function (e) { // Escape
      if (d.classList.contains("animated")) { e.preventDefault(); closeDialog(d); }
    });
    d.addEventListener("click", function (e) {
      if (e.target === d && d.id !== "welcome") closeDialog(d); // a click on the backdrop
      else if (e.target.closest("[data-close]")) closeDialog(d);
    });
  });
  function anyDialogOpen() { return !!document.querySelector("dialog[open]"); }
  document.addEventListener("click", function (e) {
    var o = e.target.closest("[data-open]");
    if (o) openDialog(o.getAttribute("data-open"), o);
  });
  // Choosing "Open school Copilot" in the copied dialog opens Copilot in a new tab and closes the dialog.
  $("copied").querySelector(".copied-go").addEventListener("click", function () { closeDialog($("copied")); });
  $("welcome-enter").addEventListener("click", function () { closeDialog($("welcome")); });

  /* ---------- Display preferences ---------- */
  function renderLookOptions() {
    $("look-options").innerHTML = THEMES.map(function (t) {
      return '<label class="opt look-' + esc(t) + '"><input type="radio" name="look" value="' + esc(t) + '"><span>' + esc(LOOK_NAMES[t] || t) + "</span></label>";
    }).join("");
  }
  function currentLook() { return document.documentElement.getAttribute("data-look") || DEFAULT_LOOK; }
  function currentSize() { return document.documentElement.getAttribute("data-size") || "default"; }
  function syncPrefs() {
    all('input[name="look"]').forEach(function (r) { r.checked = r.value === currentLook(); });
    all('input[name="size"]').forEach(function (r) { r.checked = r.value === currentSize(); });
  }
  function setLook(look) { document.documentElement.setAttribute("data-look", THEMES.indexOf(look) > -1 ? look : DEFAULT_LOOK); }
  function setSize(size) { document.documentElement.setAttribute("data-size", SIZE_NAMES[size] ? size : "default"); }
  $("prefs").addEventListener("change", function (e) {
    var r = e.target;
    if (r.name === "look") { setLook(r.value); store.setRaw(KEY.look, r.value); announce((LOOK_NAMES[r.value] || r.value) + " appearance selected"); }
    if (r.name === "size") { setSize(r.value); store.setRaw(KEY.size, r.value); announce("Text size: " + SIZE_NAMES[r.value]); }
  });
  $("reset-prefs").addEventListener("click", function () {
    store.del(KEY.look); store.del(KEY.size);
    setLook(DEFAULT_LOOK); setSize("default"); syncPrefs();
    announce("Display preferences reset to " + (LOOK_NAMES[DEFAULT_LOOK] || DEFAULT_LOOK) + " appearance and default text size");
  });

  /* Clearing starred prompts and recent history: two-step confirmation inside the panel */
  function resetConfirms() {
    all(".confirm-group").forEach(function (g) {
      g.querySelector(".confirm").hidden = true;
      g.querySelector("[data-clear-start]").hidden = false;
    });
  }
  $("prefs").addEventListener("click", function (e) {
    var g = e.target.closest(".confirm-group");
    if (!g) return;
    var which = g.getAttribute("data-clear");
    var count = which === "stars" ? state.stars.length : state.recent.length;
    var noun = which === "stars" ? "starred prompt" : "recently used prompt";
    if (e.target.closest("[data-clear-start]")) {
      if (!count) { announce("There are no " + noun + "s to clear."); g.querySelector("[data-clear-start]").focus(); return; }
      g.querySelector(".confirm-text").textContent = "Clear " + count + " " + noun + (count === 1 ? "" : "s") + "?";
      g.querySelector("[data-clear-start]").hidden = true;
      g.querySelector(".confirm").hidden = false;
      g.querySelector("[data-clear-cancel]").focus();
    } else if (e.target.closest("[data-clear-cancel]")) {
      resetConfirms();
      g.querySelector("[data-clear-start]").focus();
    } else if (e.target.closest("[data-clear-confirm]")) {
      if (which === "stars") { state.stars = []; store.del(KEY.stars); state.starredOnly = false; renderFilters(); }
      else { state.recent = []; store.del(KEY.recent); }
      renderGrid(false); renderRecent();
      resetConfirms();
      g.querySelector("[data-clear-start]").focus();
      announce((which === "stars" ? "Starred prompts" : "Recently used prompts") + " cleared from this browser");
    }
  });

  /* ---------- Search and filters ---------- */
  var searchTimer;
  $("search").addEventListener("input", function (e) {
    state.query = e.target.value;
    renderGrid(false);
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () { renderGrid(true); }, 600);
  });
  $("search").addEventListener("keydown", function (e) {
    if (e.key === "Escape" && state.query) { e.preventDefault(); clearSearch(); }
  });
  function clearSearch() { state.query = ""; $("search").value = ""; renderGrid(true); $("search").focus(); }
  function clearAll() { state.query = ""; $("search").value = ""; state.category = "all"; state.starredOnly = false; renderFilters(); renderGrid(false); }
  $("clear-search").addEventListener("click", clearSearch);
  $("clear-filters").addEventListener("click", function () { clearAll(); announce(PROMPTS.length + " prompts"); $("search").focus(); });
  $("empty-clear").addEventListener("click", function () { clearAll(); announce(PROMPTS.length + " prompts"); $("search").focus(); });
  $("filters").addEventListener("click", function (e) {
    var b = e.target.closest("[data-cat]");
    if (!b) return;
    state.category = b.getAttribute("data-cat");
    renderFilters(); renderGrid(true);
    var again = document.querySelector('[data-cat="' + state.category + '"]');
    if (again) again.focus();
  });
  $("starred-filter").addEventListener("click", function () { state.starredOnly = !state.starredOnly; renderFilters(); renderGrid(true); });

  /* ---------- Cards ---------- */
  function onCardClick(e) {
    var s = e.target.closest("[data-star]");
    if (s) {
      var id = s.getAttribute("data-star");
      var on = state.stars.indexOf(id) < 0;
      state.stars = on ? state.stars.concat(id) : state.stars.filter(function (x) { return x !== id; });
      store.set(KEY.stars, state.stars);
      renderGrid(false);
      var again = document.querySelector('[data-star="' + id + '"]');
      if (again) { again.focus(); if (on) { again.classList.add("is-pop"); setTimeout(function () { again.classList.remove("is-pop"); }, 200); } }
      else $("starred-filter").focus();
      announce((on ? "Added to" : "Removed from") + " starred: " + byId[id].title);
      return;
    }
    var c = e.target.closest("[data-copy]");
    if (c) { copyPrompt(c.getAttribute("data-copy"), c); return; }
    var pv = e.target.closest("[data-preview]");
    if (pv) {
      var pid = pv.getAttribute("data-preview");
      var closing = pv.hasAttribute("data-close-preview") || state.open[pid];
      setPreview(pid, !closing);
      if (pv.hasAttribute("data-close-preview")) { var t = document.querySelector('[data-preview="' + pid + '"]:not([data-close-preview])'); if (t) t.focus(); }
      return;
    }
    var ex = e.target.closest("[data-example]");
    if (ex) {
      var eid = ex.getAttribute("data-example");
      var show = !state.examples[eid];
      state.examples[eid] = show;
      ex.setAttribute("aria-expanded", show);
      $("ex-" + eid).hidden = !show;
    }
  }
  $("grid").addEventListener("click", onCardClick);
  $("recent-list").addEventListener("click", onCardClick);
  $("in-focus-list").addEventListener("click", function (e) {
    var b = e.target.closest("[data-goto]");
    if (!b) return;
    var id = b.getAttribute("data-goto");
    if (!$("card-" + id)) clearAll();
    var card = $("card-" + id);
    if (!card) return;
    card.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    card.classList.add("is-flash");
    setTimeout(function () { card.classList.remove("is-flash"); }, 1500);
    var first = card.querySelector("[data-copy]");
    if (first) first.focus({ preventScroll: true });
  });

  /* ---------- Prompt tools drawer ---------- */
  function selectTab(id, focus) {
    state.toolTab = id;
    all('#tool-tabs [role="tab"]').forEach(function (t) {
      var sel = t.id === "tab-" + id;
      t.setAttribute("aria-selected", sel);
      t.tabIndex = sel ? 0 : -1;
      if (sel && focus) t.focus();
    });
    all("#tool-panels [role=tabpanel]").forEach(function (p) { p.hidden = p.id !== "panel-" + id; });
  }
  $("tool-tabs").addEventListener("click", function (e) {
    var t = e.target.closest('[role="tab"]');
    if (t) selectTab(t.id.replace("tab-", ""), false);
  });
  $("tool-tabs").addEventListener("keydown", function (e) {
    var ids = TOOLS.map(function (s) { return s.id; });
    var i = ids.indexOf(state.toolTab), next = null;
    if (e.key === "ArrowRight") next = ids[(i + 1) % ids.length];
    else if (e.key === "ArrowLeft") next = ids[(i - 1 + ids.length) % ids.length];
    else if (e.key === "Home") next = ids[0];
    else if (e.key === "End") next = ids[ids.length - 1];
    if (next) { e.preventDefault(); selectTab(next, true); }
  });
  $("tool-panels").addEventListener("click", function (e) {
    var full = e.target.closest("[data-tool-full]");
    if (full) {
      var tid = full.getAttribute("data-tool-full");
      var open = full.getAttribute("aria-expanded") !== "true";
      full.setAttribute("aria-expanded", open);
      full.querySelector(".lbl").textContent = open ? "Show less" : "Show full wording";
      $("tx-" + tid).classList.toggle("is-full", open);
      return;
    }
    var cp = e.target.closest("[data-tool-copy]");
    if (!cp) return;
    var parts = cp.getAttribute("data-tool-copy").split("|");
    var sec = TOOLS.filter(function (s) { return s.id === parts[0]; })[0];
    var tool = sec && sec.items.filter(function (t) { return t.id === parts[1]; })[0];
    if (!tool) return;
    copyText(tool.text).then(function (ok) {
      if (ok) {
        cp.innerHTML = svg(TICK);
        cp.classList.add("is-done");
        setTimeout(function () { cp.innerHTML = svg(COPY); cp.classList.remove("is-done"); }, 1600);
        showCopied(cp);
      } else {
        var tid2 = sec.id + "-" + tool.id;
        var tx = $("tx-" + tid2);
        tx.classList.add("is-full");
        var r = document.createRange(); r.selectNodeContents(tx);
        var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
        showError("Couldn’t copy automatically", "The wording for " + tool.title + " is shown and selected. Press " + (IS_MAC ? "Cmd + C" : "Ctrl + C") + " to copy it.");
      }
    });
  });

  /* ---------- Toast ---------- */
  $("toast-close").addEventListener("click", hideToast);
  $("toast").addEventListener("mouseenter", function () { toastHold = true; clearTimeout(toastTimer); });
  $("toast").addEventListener("mouseleave", function () { toastHold = false; scheduleToastHide(); });
  $("toast").addEventListener("focusin", function () { toastHold = true; clearTimeout(toastTimer); });
  $("toast").addEventListener("focusout", function () { toastHold = false; scheduleToastHide(); });

  /* ---------- Keyboard shortcut: Ctrl + K (Cmd + K on Mac) focuses search ---------- */
  document.addEventListener("keydown", function (e) {
    var mod = IS_MAC ? e.metaKey : e.ctrlKey;
    if (mod && !e.altKey && !e.shiftKey && (e.key === "k" || e.key === "K")) {
      if (anyDialogOpen()) return;
      e.preventDefault();
      var s = $("search");
      s.focus(); s.select();
      s.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Escape" && !$("toast").hidden && !anyDialogOpen() && document.activeElement !== $("search")) {
      hideToast();
    }
  });

  /* ---------- Recently used: clear from the list itself ---------- */
  $("recent-clear").addEventListener("click", function () {
    state.recent = []; store.del(KEY.recent); renderRecent();
    announce("Recently used prompts cleared from this browser");
    $("search").focus();
  });

  /* ---------- Sticky header: reserve its full height, shrink to frosted glass on scroll ---------- */
  var header = document.querySelector(".site-header");
  function measureHeader() {
    if (!header.classList.contains("is-compact")) document.documentElement.style.setProperty("--header-h", header.offsetHeight + "px");
  }
  function onScroll() {
    var y = window.scrollY || window.pageYOffset || 0;
    var compact = header.classList.contains("is-compact");
    if (!compact && y > 40) header.classList.add("is-compact");
    else if (compact && y < 8) header.classList.remove("is-compact");
  }
  if (window.ResizeObserver) new ResizeObserver(measureHeader).observe(header);
  window.addEventListener("resize", measureHeader);
  window.addEventListener("load", measureHeader);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureHeader);
  window.addEventListener("scroll", onScroll, { passive: true });
  measureHeader();
  onScroll();

  /* ---------- Start ---------- */
  all("[data-copilot]").forEach(function (a) { if (CONFIG.copilotUrl) a.href = CONFIG.copilotUrl; });
  all("[data-version]").forEach(function (el) { el.textContent = CONFIG.version || "1.0"; });
  if (CONFIG.charterUrl) { $("charter-full").href = CONFIG.charterUrl; $("charter-full").hidden = false; }
  if (IS_MAC) { $("search-hint").textContent = "⌘ K"; $("search-hint").setAttribute("aria-label", "Keyboard shortcut: Command K"); }
  renderLookOptions();
  renderFilters();
  renderGrid(false);
  renderRecent();
  renderFocus();
  renderTools();

  /* First visit: show the welcome dialog once */
  var welcomed = null;
  try { welcomed = localStorage.getItem(KEY.welcomed); } catch (e) { welcomed = null; }
  if (!welcomed) openDialog("welcome");
})();
