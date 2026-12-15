/*
  AI SEND Studio: page behaviour.

  Content lives in /data (prompts, icons, examples, tools, In focus, settings). This file should not
  need editing to add, remove, reorder or change prompts, icons, search words or tools.
  Pure logic (prompt formatting, search) is in js/core.js. Display preferences and storage keys
  are defined in js/prefs-early.js.

  Stored in localStorage on this browser only: display preferences, starred prompt ids and
  recently used prompt ids. Nothing is sent to any server by this code.
*/
(function () {
  "use strict";

  var CORE = window.ASS_CORE;
  var PREFS = window.ASS_PREFS;
  var CONFIG = window.ASS_CONFIG || {};
  var ICONS = window.ASS_ICONS || {};
  var KEY = PREFS.keys;
  var RECENT_LIMIT = CONFIG.recentLimit || 4;
  var REDUCED = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var IS_MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
  var COPY_KEYS = IS_MAC ? "Cmd + C" : "Ctrl + C";
  var FEEDBACK_ON = /^https:\/\//.test(CONFIG.feedbackUrl || "");
  var esc = CORE.esc, highlight = CORE.highlight;

  /* ---------- Interface icons (prompt icons are in data/icons.js) ---------- */
  var STAR = '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>';
  var COPY = '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>';
  var TICK = '<path d="M5 12.5l4.5 4.5L19 7.5"/>';
  var CHEV = '<path d="M6 9l6 6 6-6"/>';
  var SHIELD = '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>';
  var DEFAULT_ICON = ICONS.document || '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>';
  function svg(body, cls) { return '<svg class="i' + (cls ? " " + cls : "") + '" aria-hidden="true" viewBox="0 0 24 24">' + body + "</svg>"; }

  /* ---------- Helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function on(id, type, fn) { $(id).addEventListener(type, fn); }
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    getRaw: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
    setRaw: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) { /* storage unavailable */ } }
  };

  /* ---------- The two libraries: the prompt library and the AI Admin Assistant ----------
     Each has its own prompts, filters, Prompt tools, starred prompts and Recently used.
     M is the library currently shown; the Admin switch in the header changes it. */
  var ADMIN = window.ASS_ADMIN;
  var MODES = {
    classroom: {
      id: "classroom", name: "AI SEND Studio",
      prompts: window.ASS_PROMPTS || [], categories: window.ASS_CATEGORIES || [], synonyms: window.ASS_SYNONYMS,
      tools: window.ASS_TOOLS || [], focus: window.ASS_IN_FOCUS || {},
      noteText: "Before attaching or pasting lesson materials, remove names, confidential notes and other identifying details.",
      emptyHint: "vocabulary, steps or assessment",
      keys: { stars: KEY.stars, recent: KEY.recent }
    }
  };
  if (ADMIN && Array.isArray(ADMIN.prompts)) {
    MODES.admin = {
      id: "admin", name: ADMIN.title || "AI Admin Assistant",
      prompts: ADMIN.prompts, categories: ADMIN.categories || [], synonyms: ADMIN.synonyms,
      tools: ADMIN.tools || [], focus: {},
      noteText: ADMIN.noteText || MODES.classroom.noteText,
      placeholder: ADMIN.searchPlaceholder,
      emptyHint: "email, plan or feedback",
      keys: { stars: KEY.adminStars, recent: KEY.adminRecent }
    };
  }
  Object.keys(MODES).forEach(function (k) {
    var m = MODES[k];
    m.byId = {};
    m.prompts.forEach(function (p) { m.byId[p.id] = p; });
    m.search = CORE.createSearch(m.prompts, m.categories, m.synonyms, window.ASS_STOP_WORDS);
  });
  var M = MODES[document.documentElement.getAttribute("data-mode")] || MODES.classroom;

  function validIds(list, mode) {
    var ids = (mode || M).byId;
    return (Array.isArray(list) ? list : []).filter(function (id, i, a) { return ids[id] && a.indexOf(id) === i; });
  }
  function selectContents(el) {
    var r = document.createRange();
    r.selectNodeContents(el);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(r);
  }

  var announceTimer;
  function announce(msg) {
    var el = $("announce");
    el.textContent = "";
    clearTimeout(announceTimer);
    announceTimer = setTimeout(function () { el.textContent = msg; }, 80);
  }

  /* ---------- State: change stars and recent history only through these ---------- */
  var state = {
    query: "",
    category: "all",
    starredOnly: false,
    stars: [],
    recent: [],
    open: {},
    examples: {},
    toolTab: "",
    fills: {} // answers typed into prompt cards: this page only, never saved (see "Fill-in boxes")
  };
  function loadModeState() {
    state.query = ""; state.category = "all"; state.starredOnly = false;
    state.stars = validIds(store.get(M.keys.stars, []));
    state.recent = validIds(store.get(M.keys.recent, [])).slice(0, RECENT_LIMIT);
    state.open = {}; state.examples = {};
    state.toolTab = M.tools.length ? M.tools[0].id : "";
  }
  loadModeState();
  function setStars(list) {
    state.stars = list;
    store.set(M.keys.stars, list);
  }
  /* Clearing from Display preferences clears both libraries: it is for shared computers. */
  function savedCount(kind) {
    return Object.keys(MODES).reduce(function (n, k) {
      var m = MODES[k];
      return n + (m === M ? state[kind].length : validIds(store.get(m.keys[kind], []), m).length);
    }, 0);
  }
  function clearStars() {
    state.stars = [];
    Object.keys(MODES).forEach(function (k) { store.del(MODES[k].keys.stars); });
  }
  function addRecent(id) {
    state.recent = [id].concat(state.recent.filter(function (x) { return x !== id; })).slice(0, RECENT_LIMIT);
    store.set(M.keys.recent, state.recent);
  }
  function clearRecent() {
    state.recent = [];
    Object.keys(MODES).forEach(function (k) { store.del(MODES[k].keys.recent); });
    renderRecent();
    announce("Recently used prompts cleared from this browser");
  }

  /* ---------- Prompt cards ---------- */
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

  /* ---------- Fill-in boxes ----------
     Each "Information to add" line gets a box. What staff type goes only into the prompt they copy.
     It is held in this page's memory (state.fills) and is gone when the page is closed or reloaded:
     it is never saved, sent anywhere or shown to anyone else. Paste/attach lines are done in Copilot. */
  function fieldsHtml(p, fields) {
    var vals = state.fills[p.id] || [], any = false;
    var rows = fields.map(function (line, i) {
      var f = CORE.parseField(line);
      if (!f || !f.fillable) return '<p class="fill-static">' + highlight(line) + "</p>";
      var id = "f-" + p.id + "-" + i, v = vals[i] || "";
      if (v.trim()) any = true;
      return '<div class="fill"><label class="fill-label" for="' + id + '">' + esc(f.label) + "</label>" +
        (f.multiline
          ? '<textarea class="fill-input" id="' + id + '" rows="3" data-fill="' + p.id + '" data-i="' + i + '" placeholder="' + esc(f.example) + '" aria-describedby="fh-' + p.id + '">' + esc(v) + "</textarea>"
          : '<input class="fill-input" id="' + id + '" type="text" data-fill="' + p.id + '" data-i="' + i + '" value="' + esc(v) + '" placeholder="' + esc(f.example) + '" autocomplete="off" aria-describedby="fh-' + p.id + '">') + "</div>";
    }).join("");
    return '<div class="fields"><p class="fields-label">Information to add</p>' + rows +
      '<div class="fill-foot"><p class="fill-hint" id="fh-' + p.id + '">Your answers go into the prompt you copy. They are not saved or shared. Describe the need, not the child.</p>' +
      '<button class="text-btn fill-clear" type="button" data-fill-clear="' + p.id + '"' + (any ? "" : " hidden") + ">Clear<span class=\"sr-only\"> answers for " + esc(p.title) + "</span></button></div></div>";
  }
  function hasFills(id) { return (state.fills[id] || []).some(function (v) { return v && v.trim(); }); }
  function promptToCopy(p) { return hasFills(p.id) ? CORE.fillPrompt(p.prompt, state.fills[p.id]) : p.prompt; }
  function onFillInput(e) {
    var input = e.target.closest("[data-fill]");
    if (!input) return;
    var id = input.getAttribute("data-fill");
    (state.fills[id] = state.fills[id] || [])[+input.getAttribute("data-i")] = input.value;
    var clear = document.querySelector('[data-fill-clear="' + id + '"]');
    if (clear) clear.hidden = !hasFills(id);
  }
  function clearFills(id) {
    state.fills[id] = [];
    var inputs = all('[data-fill="' + id + '"]');
    inputs.forEach(function (i) { i.value = ""; });
    var clear = document.querySelector('[data-fill-clear="' + id + '"]');
    if (clear) clear.hidden = true;
    if (inputs[0]) inputs[0].focus();
    announce("Answers cleared");
  }

  function cardHtml(p) {
    var pid = p.id;
    var starred = state.stars.indexOf(p.id) > -1;
    var open = !!state.open[pid];
    var exOpen = !!state.examples[pid];
    return '<article class="card' + (open ? " is-open" : "") + '" id="card-' + pid + '" aria-labelledby="t-' + pid + '">' +
      '<div class="card-head">' +
        '<span class="card-icon">' + svg(ICONS[p.icon] || DEFAULT_ICON) + "</span>" +
        '<div><h3 id="t-' + pid + '">' + esc(p.title) + '</h3><p class="card-desc">' + esc(p.description) + "</p></div>" +
        '<button class="icon-btn star" type="button" data-star="' + pid + '" aria-pressed="' + starred + '" aria-label="Star ' + esc(p.title) + '" title="' + (starred ? "Remove from starred" : "Add to starred") + '">' + svg(STAR) + "</button>" +
      "</div>" +
        '<div class="card-actions">' +
          '<button class="btn-primary" type="button" data-copy="' + pid + '">' + svg(COPY) + '<span class="lbl">Copy prompt</span><span class="sr-only">: ' + esc(p.title) + "</span></button>" +
          '<button class="btn" type="button" data-preview="' + pid + '" aria-expanded="' + open + '" aria-controls="pv-' + pid + '">Preview<span class="sr-only">: ' + esc(p.title) + "</span>" + svg(CHEV, "chev") + "</button>" +
        "</div>" +
        '<div class="preview" id="pv-' + pid + '"' + (open ? "" : " hidden") + ">" +
          '<p class="preview-guide">Fill in the boxes, then copy and paste into Copilot. Replace any other [highlighted text] there.</p>' +
          (p.uploadNote === true ? '<p class="upload-note">' + svg(SHIELD) + "<span>" + esc(p.noteText || M.noteText) + "</span></p>" : "") +
          '<div class="prompt-text" id="pt-' + pid + '">' + CORE.promptHtml(p.prompt, function (fields) { return fieldsHtml(p, fields); }) + "</div>" +
          '<div class="preview-foot">' +
            (p.example ? '<button class="text-btn" type="button" data-example="' + pid + '" aria-expanded="' + exOpen + '" aria-controls="ex-' + pid + '">See an example<span class="sr-only">: ' + esc(p.title) + "</span>" + svg(CHEV, "chev") + "</button>" : "") +
            '<button class="text-btn" type="button" data-preview="' + pid + '" data-close-preview aria-controls="pv-' + pid + '">Close preview<span class="sr-only">: ' + esc(p.title) + "</span></button>" +
          "</div>" +
          (p.example ? exampleHtml(p, pid) : "") +
        "</div>" +
    "</article>";
  }

  function visiblePrompts() {
    var list = M.prompts.filter(function (p) {
      if (state.category !== "all" && (p.categories || []).indexOf(state.category) < 0) return false;
      if (state.starredOnly && state.stars.indexOf(p.id) < 0) return false;
      return true;
    });
    return M.search.filter(list, state.query);
  }

  /* ---------- Rendering ---------- */
  function renderFilters() {
    var chips = [{ id: "all", label: "All" }].concat(M.categories);
    $("filters").innerHTML = chips.map(function (c) {
      return '<button class="chip" type="button" data-cat="' + esc(c.id) + '" aria-pressed="' + (state.category === c.id) + '">' + esc(c.label) + "</button>";
    }).join("");
    $("starred-filter").setAttribute("aria-pressed", state.starredOnly);
  }

  function renderGrid(announceIt) {
    var list = visiblePrompts();
    $("grid").innerHTML = list.map(cardHtml).join("");
    var filtered = !!state.query.trim() || state.category !== "all" || state.starredOnly;
    var n = list.length, total = M.prompts.length;
    var msg = filtered ? "Showing " + n + " of " + total + " prompts" : total + " prompts";
    $("count").textContent = msg;
    $("clear-filters").hidden = !filtered;
    $("clear-search").hidden = !state.query;
    $("empty").hidden = n > 0;
    $("empty-clear").hidden = !total;
    $("empty").querySelector(".empty-title").textContent = total ? "No prompts match" : "Prompts didn’t load";
    var elsewhere = n ? "" : renderEmptyMore();
    if (!n) {
      var em;
      if (!total) em = "The prompt library didn’t load. Refresh the page, and if this keeps happening, tell whoever looks after AI SEND Studio.";
      else if (state.starredOnly && !state.stars.length) em = "You haven’t starred any prompts yet. Use the star on a prompt card to save it here.";
      else if (state.query.trim()) em = "Nothing matches “" + state.query.trim() + "”" + (state.category !== "all" || state.starredOnly ? " with these filters" : "") + ". Try a broader word, such as " + M.emptyHint + ".";
      else em = "No prompts match these filters.";
      $("empty-msg").textContent = em;
    }
    if (announceIt) announce(n ? msg : "No prompts match. " + $("empty-msg").textContent + elsewhere);
  }

  /* Empty search: offer matches from the other library, and a way to suggest a missing prompt.
     Returns a sentence for screen readers ("" if the other library has no matches). */
  function renderEmptyMore() {
    var more = $("empty-more"), html = "", said = "";
    if (state.query.trim() && M.prompts.length) {
      Object.keys(MODES).forEach(function (k) {
        var m = MODES[k];
        if (m === M) return;
        var hits = m.search.filter(m.prompts, state.query).length;
        if (!hits) return;
        var label = "Show " + hits + " matching prompt" + (hits === 1 ? "" : "s") + " in " + m.name;
        html += '<button class="btn-primary" type="button" data-show-mode="' + k + '">' + esc(label) + "</button>";
        said = " " + hits + " matching in " + m.name + ".";
      });
      if (FEEDBACK_ON) html += '<p class="empty-suggest">' + svg('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>') +
        '<span>Can’t find what you need?</span><a href="' + esc(CONFIG.feedbackUrl) + '" target="_blank" rel="noopener noreferrer">Suggest a prompt<span class="sr-only"> (opens in a new tab)</span>' +
        svg('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>') + "</a></p>";
    }
    more.innerHTML = html;
    more.hidden = !html;
    return said;
  }
  function showInOtherLibrary(k) {
    var q = state.query;
    useMode(k);
    state.query = q;
    $("search").value = q;
    renderGrid(true);
    $("search").focus();
  }

  function renderRecent() {
    var ids = validIds(state.recent);
    $("recent").hidden = !ids.length;
    $("recent-list").innerHTML = ids.map(function (id) {
      var p = M.byId[id];
      return '<li class="recent-item"><span>' + esc(p.title) + '</span><button class="icon-btn" type="button" data-copy="' + id + '" aria-label="Copy prompt: ' + esc(p.title) + '" title="Copy prompt">' + svg(COPY) + "</button></li>";
    }).join("");
  }

  function renderFocus() {
    var ids = validIds(M.focus.promptIds);
    var shown = M.focus.enabled === true && ids.length > 0;
    $("in-focus").hidden = !shown;
    if (!shown) return;
    $("in-focus-label").textContent = M.focus.label || "In focus";
    $("in-focus-title").textContent = M.focus.title || "In focus";
    $("in-focus-desc").textContent = M.focus.description || "";
    $("in-focus-desc").hidden = !M.focus.description;
    $("in-focus-list").innerHTML = ids.map(function (id) {
      return '<li><button class="text-btn" type="button" data-goto="' + id + '">' + esc(M.byId[id].title) + "</button></li>";
    }).join("");
  }

  function renderTools() {
    $("tool-tabs").innerHTML = M.tools.map(function (sec) {
      var sel = sec.id === state.toolTab;
      return '<button class="tab" type="button" role="tab" id="tab-' + esc(sec.id) + '" aria-controls="panel-' + esc(sec.id) + '" aria-selected="' + sel + '" tabindex="' + (sel ? 0 : -1) + '">' + esc(sec.title) + "</button>";
    }).join("");
    $("tool-panels").innerHTML = M.tools.map(function (sec) {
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

  /* ---------- Preview and tool wording: one place each that opens or closes them ---------- */
  function setPreview(pid, open) {
    state.open[pid] = open;
    var pv = $("pv-" + pid);
    if (pv) { pv.hidden = !open; pv.parentNode.classList.toggle("is-open", open); }
    all('[data-preview="' + pid + '"]:not([data-close-preview])').forEach(function (b) { b.setAttribute("aria-expanded", open); });
  }
  function setToolFull(tid, open) {
    var btn = document.querySelector('[data-tool-full="' + tid + '"]');
    if (btn) {
      btn.setAttribute("aria-expanded", open);
      btn.querySelector(".lbl").textContent = open ? "Show less" : "Show full wording";
    }
    $("tx-" + tid).classList.toggle("is-full", open);
  }

  /* If a prompt's card is hidden by the current search or filters, clear them so it is shown. */
  function ensureCardShown(id) {
    if (!$("card-" + id)) clearAll();
    return $("card-" + id);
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

  /* The one copy flow used by every copy button.
     o.text        what to copy
     o.done        on success: update the button and saved state; returns the element focus should return to
     o.reveal      on failure: show the text and return the element to select
     o.failMessage on failure: the explanation shown in the error notice */
  function copyAndConfirm(o) {
    return copyText(o.text).then(function (ok) {
      if (ok) {
        showCopied(o.done());
      } else {
        var el = o.reveal();
        if (el) selectContents(el);
        showError("Couldn’t copy automatically", o.failMessage + " Press " + COPY_KEYS + " to copy it.");
      }
    });
  }

  function copyPrompt(id, btn) {
    var p = M.byId[id];
    if (!p) return;
    copyAndConfirm({
      text: promptToCopy(p),
      done: function () {
        addRecent(id);
        if (btn && btn.classList.contains("btn-primary")) {
          var lbl = btn.querySelector(".lbl");
          btn.classList.add("is-done");
          if (lbl) lbl.textContent = "Copied";
          setTimeout(function () { btn.classList.remove("is-done"); if (lbl) lbl.textContent = "Copy prompt"; }, 1600);
        }
        var inRecent = btn && btn.closest("#recent-list");
        renderRecent();
        if (inRecent) return document.querySelector('#recent-list [data-copy="' + id + '"]') || $("search");
        return btn;
      },
      reveal: function () {
        ensureCardShown(id);
        setPreview(id, true);
        var el = $("pt-" + id);
        if (el) el.scrollIntoView({ block: "nearest" });
        return el;
      },
      failMessage: "The prompt for " + p.title + " is open and selected."
    });
  }

  function copyTool(btn) {
    var parts = btn.getAttribute("data-tool-copy").split("|");
    var sec = M.tools.filter(function (s) { return s.id === parts[0]; })[0];
    var tool = sec && sec.items.filter(function (t) { return t.id === parts[1]; })[0];
    if (!tool) return;
    var tid = sec.id + "-" + tool.id;
    copyAndConfirm({
      text: tool.text,
      done: function () {
        btn.innerHTML = svg(TICK);
        btn.classList.add("is-done");
        setTimeout(function () { btn.innerHTML = svg(COPY); btn.classList.remove("is-done"); }, 1600);
        return btn;
      },
      reveal: function () { setToolFull(tid, true); return $("tx-" + tid); },
      failMessage: "The wording for " + tool.title + " is shown and selected."
    });
  }

  /* ---------- Copy failure notice (role="alert"). Success is shown in the "Prompt copied" dialog. ---------- */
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

  function showCopied(opener) {
    hideToast();
    var d = $("copied");
    if (d.open) { d.classList.remove("is-closing"); return; }
    openDialog("copied", opener);
  }

  /* ---------- Dialogs (native dialog: focus stays inside; Escape closes) ----------
     Behaviour is set on each <dialog> in index.html, not here:
       class="animated"          plays a short exit animation before closing
       data-no-backdrop-close    a click outside the dialog does not close it
       data-remember="welcomed"  closing it saves that key (from js/prefs-early.js) as seen
       data-return-focus="id"    focus goes to that element when it closes, not to the opener
     Code that must run when a dialog opens listens for its "ass:open" event (before it shows)
     or "ass:opened" (once it is on screen and laid out). */
  var openers = {};
  function openDialog(id, opener) {
    var d = $(id);
    if (!d || d.open) return;
    openers[id] = opener || document.activeElement;
    d.dispatchEvent(new CustomEvent("ass:open"));
    d.classList.remove("is-closing");
    if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", "");
    d.dispatchEvent(new CustomEvent("ass:opened"));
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
    var remember = d.getAttribute("data-remember");
    if (remember && KEY[remember]) store.setRaw(KEY[remember], "1");
    if (!d.classList.contains("animated") || REDUCED.matches) { finishClose(d); return; }
    d.classList.add("is-closing");
    var done = false;
    var end = function () { if (done) return; done = true; finishClose(d); };
    d.addEventListener("animationend", function h(e) { if (e.target === d) { d.removeEventListener("animationend", h); end(); } });
    setTimeout(end, 400); // safety net if the animation does not run
  }
  function restoreFocus(d) {
    var o = openers[d.id];
    var fixed = d.getAttribute("data-return-focus");
    if (fixed) o = $(fixed);
    if (o && document.contains(o) && o.focus) o.focus();
  }
  function anyDialogOpen() { return !!document.querySelector("dialog[open]"); }

  function wireDialogs() {
    all("dialog").forEach(function (d) {
      d.addEventListener("close", function () { restoreFocus(d); });
      d.addEventListener("cancel", function (e) { // Escape
        if (d.classList.contains("animated")) { e.preventDefault(); closeDialog(d); }
      });
      d.addEventListener("click", function (e) {
        if (e.target === d && !d.hasAttribute("data-no-backdrop-close")) closeDialog(d); // a click on the backdrop
        else if (e.target.closest("[data-close]")) closeDialog(d);
      });
    });
    document.addEventListener("click", function (e) {
      var o = e.target.closest("[data-open]");
      if (o) openDialog(o.getAttribute("data-open"), o);
    });
    // Choosing "Open school Copilot" in the copied dialog opens Copilot in a new tab and closes the dialog.
    $("copied").querySelector(".copied-go").addEventListener("click", function () { closeDialog($("copied")); });
    on("welcome-enter", "click", function () { closeDialog($("welcome")); });
  }

  /* ---------- Display preferences ---------- */
  function renderPrefOptions() {
    $("look-options").innerHTML = PREFS.themes.map(function (t) {
      return '<label class="opt look-' + esc(t) + '"><input type="radio" name="look" value="' + esc(t) + '"><span>' + esc(PREFS.lookNames[t] || t) + "</span></label>";
    }).join("");
    $("size-options").innerHTML = PREFS.sizes.map(function (s) {
      return '<label class="opt"><input type="radio" name="size" value="' + esc(s.id) + '"><span>' + esc(s.label) + "</span></label>";
    }).join("");
  }
  function currentLook() { return document.documentElement.getAttribute("data-look") || PREFS.defaultLook; }
  function currentSize() { return document.documentElement.getAttribute("data-size") || PREFS.defaultSize; }
  function syncPrefs() {
    all('input[name="look"]').forEach(function (r) { r.checked = r.value === currentLook(); });
    all('input[name="size"]').forEach(function (r) { r.checked = r.value === currentSize(); });
  }

  function wirePrefs() {
    on("prefs", "ass:open", function () { syncPrefs(); resetConfirms(); });
    on("prefs", "change", function (e) {
      var r = e.target;
      if (r.name === "look") { PREFS.apply(r.value, currentSize()); store.setRaw(KEY.look, r.value); announce((PREFS.lookNames[r.value] || r.value) + " appearance selected"); }
      if (r.name === "size") { PREFS.apply(currentLook(), r.value); store.setRaw(KEY.size, r.value); announce("Text size: " + PREFS.sizeLabel(r.value)); }
    });
    on("reset-prefs", "click", function () {
      store.del(KEY.look); store.del(KEY.size);
      PREFS.apply(PREFS.defaultLook, PREFS.defaultSize); syncPrefs();
      announce("Display preferences reset to " + (PREFS.lookNames[PREFS.defaultLook] || PREFS.defaultLook) + " appearance and default text size");
    });

    /* Clearing starred prompts and recent history: two-step confirmation inside the panel */
    on("prefs", "click", function (e) {
      var g = e.target.closest(".confirm-group");
      if (!g) return;
      var which = g.getAttribute("data-clear");
      var count = savedCount(which === "stars" ? "stars" : "recent");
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
        if (which === "stars") {
          clearStars(); state.starredOnly = false; renderFilters(); renderGrid(false);
          announce("Starred prompts cleared from this browser");
        } else {
          clearRecent();
        }
        resetConfirms();
        g.querySelector("[data-clear-start]").focus();
      }
    });
  }
  function resetConfirms() {
    all(".confirm-group").forEach(function (g) {
      g.querySelector(".confirm").hidden = true;
      g.querySelector("[data-clear-start]").hidden = false;
    });
  }

  /* ---------- Search and filters ---------- */
  function clearSearch() { state.query = ""; $("search").value = ""; renderGrid(true); $("search").focus(); }
  function clearAll() { state.query = ""; $("search").value = ""; state.category = "all"; state.starredOnly = false; renderFilters(); renderGrid(false); }
  function clearAllFromButton() { clearAll(); announce(M.prompts.length + " prompts"); $("search").focus(); }

  function wireSearch() {
    var searchTimer;
    on("search", "input", function (e) {
      state.query = e.target.value;
      renderGrid(false);
      clearTimeout(searchTimer);
      searchTimer = setTimeout(function () { renderGrid(true); }, 600);
    });
    on("search", "keydown", function (e) {
      if (e.key === "Escape" && state.query) { e.preventDefault(); clearSearch(); }
    });
    on("clear-search", "click", clearSearch);
    on("clear-filters", "click", clearAllFromButton);
    on("empty-clear", "click", clearAllFromButton);
    on("empty-more", "click", function (e) {
      var b = e.target.closest("[data-show-mode]");
      if (b) showInOtherLibrary(b.getAttribute("data-show-mode"));
    });
    on("filters", "click", function (e) {
      var b = e.target.closest("[data-cat]");
      if (!b) return;
      state.category = b.getAttribute("data-cat");
      renderFilters(); renderGrid(true);
      var again = document.querySelector('[data-cat="' + state.category + '"]');
      if (again) again.focus();
    });
    on("starred-filter", "click", function () { state.starredOnly = !state.starredOnly; renderFilters(); renderGrid(true); });
  }

  /* ---------- Cards, Recently used and In focus ---------- */
  function toggleStar(id) {
    var adding = state.stars.indexOf(id) < 0;
    setStars(adding ? state.stars.concat(id) : state.stars.filter(function (x) { return x !== id; }));
    renderGrid(false);
    var again = document.querySelector('[data-star="' + id + '"]');
    if (again) { again.focus(); if (adding) { again.classList.add("is-pop"); setTimeout(function () { again.classList.remove("is-pop"); }, 200); } }
    else $("starred-filter").focus();
    announce((adding ? "Added to" : "Removed from") + " starred: " + M.byId[id].title);
  }

  function onCardClick(e) {
    var s = e.target.closest("[data-star]");
    if (s) { toggleStar(s.getAttribute("data-star")); return; }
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
    var fc = e.target.closest("[data-fill-clear]");
    if (fc) { clearFills(fc.getAttribute("data-fill-clear")); return; }
    var ex = e.target.closest("[data-example]");
    if (ex) {
      var eid = ex.getAttribute("data-example");
      var show = !state.examples[eid];
      state.examples[eid] = show;
      ex.setAttribute("aria-expanded", show);
      $("ex-" + eid).hidden = !show;
    }
  }

  function wireCards() {
    on("grid", "click", onCardClick);
    on("grid", "input", onFillInput);
    on("recent-list", "click", onCardClick);
    on("recent-clear", "click", function () { clearRecent(); $("search").focus(); });
    on("in-focus-list", "click", function (e) {
      var b = e.target.closest("[data-goto]");
      if (!b) return;
      var id = b.getAttribute("data-goto");
      var card = ensureCardShown(id);
      if (!card) return;
      card.scrollIntoView({ block: "center", behavior: REDUCED.matches ? "auto" : "smooth" });
      card.classList.add("is-flash");
      setTimeout(function () { card.classList.remove("is-flash"); }, 1500);
      var first = card.querySelector("[data-copy]");
      if (first) first.focus({ preventScroll: true });
    });
  }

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

  function wireTools() {
    on("tool-tabs", "click", function (e) {
      var t = e.target.closest('[role="tab"]');
      if (t) selectTab(t.id.replace("tab-", ""), false);
    });
    on("tool-tabs", "keydown", function (e) {
      var ids = M.tools.map(function (s) { return s.id; });
      var i = ids.indexOf(state.toolTab), next = null;
      if (e.key === "ArrowRight") next = ids[(i + 1) % ids.length];
      else if (e.key === "ArrowLeft") next = ids[(i - 1 + ids.length) % ids.length];
      else if (e.key === "Home") next = ids[0];
      else if (e.key === "End") next = ids[ids.length - 1];
      if (next) { e.preventDefault(); selectTab(next, true); }
    });
    on("tool-panels", "click", function (e) {
      var full = e.target.closest("[data-tool-full]");
      if (full) { setToolFull(full.getAttribute("data-tool-full"), full.getAttribute("aria-expanded") !== "true"); return; }
      var cp = e.target.closest("[data-tool-copy]");
      if (cp) copyTool(cp);
    });
  }

  /* ---------- Error notice, keyboard shortcut ---------- */
  function wireToastAndKeys() {
    on("toast-close", "click", hideToast);
    on("toast", "mouseenter", function () { toastHold = true; clearTimeout(toastTimer); });
    on("toast", "mouseleave", function () { toastHold = false; scheduleToastHide(); });
    on("toast", "focusin", function () { toastHold = true; clearTimeout(toastTimer); });
    on("toast", "focusout", function () { toastHold = false; scheduleToastHide(); });

    /* Ctrl + K (Cmd + K on Mac) focuses search; Escape dismisses the error notice */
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
  }

  /* ---------- Sticky header: reserve its full height, shrink to frosted glass on scroll ---------- */
  function wireHeader() {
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
  }

  function applySettings() {
    all("[data-copilot]").forEach(function (a) { if (CONFIG.copilotUrl) a.href = CONFIG.copilotUrl; });
    all("[data-version]").forEach(function (el) { el.textContent = CONFIG.version || el.textContent; });
    if (FEEDBACK_ON) {
      all("[data-feedback]").forEach(function (a) { a.href = CONFIG.feedbackUrl; a.hidden = false; });
      all("[data-feedback-wrap]").forEach(function (el) { el.hidden = false; });
    }
    if (CONFIG.charterUrl) { $("charter-full").href = CONFIG.charterUrl; $("charter-full").hidden = false; }
    if (ADMIN) {
      if (ADMIN.title) all("[data-admin-title]").forEach(function (el) { el.textContent = ADMIN.title; });
      if (ADMIN.tagline) all("[data-admin-tagline]").forEach(function (el) { el.textContent = ADMIN.tagline; });
    }
    if (!MODES.admin) $("mode-switch").closest(".mode-switch").hidden = true;
    applyModeText();
    if (IS_MAC) { $("search-hint").textContent = "⌘ K"; $("search-hint").setAttribute("aria-label", "Keyboard shortcut: Command K"); }
  }

  /* ---------- Admin switch: prompt library or AI Admin Assistant ---------- */
  var CLASSROOM_PLACEHOLDER = $("search").getAttribute("placeholder");
  function applyModeText() {
    document.documentElement.setAttribute("data-mode", M.id);
    document.title = M.name;
    $("search").setAttribute("placeholder", M.placeholder || CLASSROOM_PLACEHOLDER);
    $("mode-switch").checked = M.id === "admin";
  }
  function useMode(id) {
    if (!MODES[id] || M.id === id) return;
    M = MODES[id];
    store.setRaw(KEY.mode, id);
    loadModeState();
    $("search").value = "";
    applyModeText();
    renderFilters(); renderGrid(false); renderRecent(); renderFocus(); renderTools();
    announce(M.name + ": " + M.prompts.length + " prompts");
  }
  function wireModeSwitch() {
    var sw = $("mode-switch");
    on("mode-switch", "change", function () { useMode(sw.checked ? "admin" : "classroom"); });

    /* Dragging the thumb: it follows the pointer, stretches a little with speed, and on release
       springs to whichever side it is nearer. A plain click or Space still toggles as normal. */
    var label = sw.closest(".mode-switch"), track = label.querySelector(".track"), thumb = label.querySelector(".thumb");
    var drag = null, swallowClick = false;
    function maxX() { return track.clientWidth - thumb.offsetWidth - 2 * thumb.offsetLeft; }
    function finish(commit) {
      if (!drag) return;
      var d = drag; drag = null;
      label.classList.remove("is-dragging", "is-pressed");
      label.style.removeProperty("--p");
      thumb.style.transform = ""; thumb.style.scale = "";
      if (commit && d.moved) {
        swallowClick = true; // the click that follows a drag must not toggle again
        var turnOn = d.x > maxX() / 2;
        if (turnOn !== sw.checked) { sw.checked = turnOn; sw.dispatchEvent(new Event("change", { bubbles: true })); }
      }
    }
    track.addEventListener("pointerdown", function (e) {
      if (e.button) return;
      drag = { startX: e.clientX, base: sw.checked ? maxX() : 0, x: sw.checked ? maxX() : 0, moved: false, lastX: e.clientX, lastT: e.timeStamp };
      try { track.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
      label.classList.add("is-pressed");
    });
    track.addEventListener("pointermove", function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.startX;
      if (!drag.moved && Math.abs(dx) < 4) return;
      drag.moved = true;
      label.classList.add("is-dragging");
      var max = maxX();
      drag.x = Math.min(max, Math.max(0, drag.base + dx));
      var speed = Math.abs(e.clientX - drag.lastX) / Math.max(8, e.timeStamp - drag.lastT); // px per ms
      drag.lastX = e.clientX; drag.lastT = e.timeStamp;
      var stretch = 1.14 + Math.min(speed * 0.18, 0.28);
      thumb.style.transform = "translateX(" + drag.x + "px)";
      thumb.style.scale = stretch + " " + (2.16 - stretch);
      label.style.setProperty("--p", (drag.x / max).toFixed(3));
    });
    track.addEventListener("pointerup", function () { finish(true); });
    track.addEventListener("pointercancel", function () { finish(false); });
    track.addEventListener("lostpointercapture", function () { finish(true); });
    label.addEventListener("click", function (e) {
      if (swallowClick) { swallowClick = false; e.preventDefault(); }
    }, true);
  }

  /* ---------- Help tour: only runs when the ? button is pressed. Every step can be skipped. ---------- */
  var TOUR = [
    { target: ".toolbar", title: "Find a prompt", text: "Search, or use the filters. Star the prompts you use most and they are saved on this browser." },
    { target: "#grid .card", title: "Fill in, copy, then paste", text: "Open Preview and type your details into the boxes: Copy prompt includes them. They are not saved, and nobody else sees them. Anything left as [highlighted text] can be filled in Copilot." },
    { target: ".tools-btn", title: "Improve an answer", text: "Already have a response in Copilot? Prompt tools add support, refine it or review it." },
    { target: ".safe-btn, .mode-switch", title: "Safeguarding and Admin", text: "Safeguarding guidance is always here. The Admin switch changes to the AI Admin Assistant prompts. The Embrace AI Charter is at the bottom of the page.",
      feedbackText: " So is “Suggest a prompt or give feedback”, for ideas or problems." }
  ];
  var tour = { steps: [], i: 0, opener: null };
  /* The visible elements a step points at (a step can name several, e.g. ".safe-btn, .mode-switch") */
  function tourTargets(step) {
    var list = step.target.indexOf("#grid") === 0 ? [document.querySelector(step.target)] : all(step.target);
    return list.filter(function (el) { return el && el.getClientRects().length; });
  }
  function tourTarget(step) { return tourTargets(step)[0] || null; }
  function tourRect(step) {
    return tourTargets(step).reduce(function (u, el) {
      var r = el.getBoundingClientRect();
      if (!u) return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
      return { left: Math.min(u.left, r.left), top: Math.min(u.top, r.top), right: Math.max(u.right, r.right), bottom: Math.max(u.bottom, r.bottom) };
    }, null);
  }
  function placeTour() {
    if ($("tour").hidden) return;
    var r = tourRect(tour.steps[tour.i]), pad = 6;
    if (!r) return;
    r.width = r.right - r.left; r.height = r.bottom - r.top;
    var spot = $("tour-spot").style;
    spot.left = (r.left - pad) + "px"; spot.top = (r.top - pad) + "px";
    spot.width = (r.width + pad * 2) + "px"; spot.height = (r.height + pad * 2) + "px";
    var card = $("tour-card"), vw = window.innerWidth, vh = window.innerHeight, gap = 14;
    var cw = card.offsetWidth, ch = card.offsetHeight;
    var top = r.bottom + gap;
    if (top + ch > vh - 8) top = r.top - ch - gap;
    if (top < 8) top = Math.max(8, vh - ch - 8);
    var left = Math.min(Math.max(8, r.left), vw - cw - 8);
    card.style.top = top + "px"; card.style.left = left + "px";
  }
  function showTourStep(i) {
    tour.i = i;
    var step = tour.steps[i], n = tour.steps.length;
    $("tour-count").textContent = "Step " + (i + 1) + " of " + n;
    $("tour-title").textContent = step.title;
    // The feedback sentence only appears when a feedback form is set (feedbackUrl in data/config.js)
    $("tour-text").innerHTML = highlight(step.text + (step.feedbackText && FEEDBACK_ON ? step.feedbackText : ""));
    $("tour-back").hidden = i === 0;
    $("tour-next").textContent = i === n - 1 ? "Done" : "Next";
    var el = tourTarget(step);
    if (el && !el.closest(".site-header")) el.scrollIntoView({ block: "center", behavior: "auto" });
    placeTour();
    $("tour-next").focus({ preventScroll: true });
  }
  function startTour(opener) {
    if (!$("tour").hidden) return;
    tour.steps = TOUR.filter(function (s) { return tourTarget(s); });
    if (!tour.steps.length) return;
    tour.opener = opener || null;
    $("tour").hidden = false;
    document.documentElement.classList.add("is-touring");
    showTourStep(0);
  }
  function endTour() {
    if ($("tour").hidden) return;
    $("tour").hidden = true;
    document.documentElement.classList.remove("is-touring");
    if (tour.opener && tour.opener.focus) tour.opener.focus();
  }
  function wireTour() {
    on("help-btn", "click", function (e) { startTour(e.currentTarget); });
    on("tour-next", "click", function () { if (tour.i < tour.steps.length - 1) showTourStep(tour.i + 1); else endTour(); });
    on("tour-back", "click", function () { if (tour.i > 0) showTourStep(tour.i - 1); });
    on("tour-skip", "click", endTour);
    on("tour", "keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); endTour(); }
      if (e.key === "Tab") { // keep focus in the tour card while it is open
        var items = all("#tour-card button:not([hidden])");
        var first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    window.addEventListener("resize", placeTour);
    window.addEventListener("scroll", placeTour, { passive: true });
  }

  /* ---------- Charter: the four pillars gather, spin together and settle; then their numbers glow ---------- */
  function forgePillars() {
    var list = document.querySelector("#charter .pillars");
    if (!list) return;
    list.classList.remove("is-forging");
    if (REDUCED.matches) return;
    var box = list.getBoundingClientRect();
    var cx = box.left + box.width / 2, cy = box.top + box.height / 2;
    var from = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    all(".pillar", list).forEach(function (p, i) {
      var r = p.getBoundingClientRect();
      var f = from[i % 4];
      p.style.setProperty("--i", i);
      p.style.setProperty("--cx", (cx - (r.left + r.width / 2)) + "px");
      p.style.setProperty("--cy", (cy - (r.top + r.height / 2)) + "px");
      p.style.setProperty("--sx", (f[0] * window.innerWidth * 0.6) + "px");
      p.style.setProperty("--sy", (f[1] * window.innerHeight * 0.6) + "px");
    });
    void list.offsetWidth; // restart the animation on every opening
    list.classList.add("is-forging");
  }
  function wireCharter() {
    on("charter", "ass:opened", forgePillars);
  }

  /* ---------- Start ----------
     Each step runs on its own, so a problem in one feature (for example an element removed from
     index.html) is reported in the browser console and does not stop the prompt library loading. */
  function step(name, fn) {
    try { fn(); } catch (e) { if (window.console) console.error("AI SEND Studio: " + name + " failed.", e); }
  }
  if (!MODES.classroom.prompts.length && window.console) console.error("AI SEND Studio: no prompts loaded. Check data/prompts.js for a syntax error (run dev/check-data.js).");
  step("library", function () { renderFilters(); renderGrid(false); });
  step("recently used", renderRecent);
  step("in focus", renderFocus);
  step("prompt tools", renderTools);
  step("settings", applySettings);
  step("preference options", renderPrefOptions);
  step("dialogs", wireDialogs);
  step("preferences", wirePrefs);
  step("search and filters", wireSearch);
  step("cards", wireCards);
  step("prompt tools drawer", wireTools);
  step("notices and shortcuts", wireToastAndKeys);
  step("header", wireHeader);
  step("admin switch", wireModeSwitch);
  step("help tour", wireTour);
  step("charter", wireCharter);

  /* First visit: show the welcome dialog once */
  step("welcome", function () { if (!store.getRaw(KEY.welcomed)) openDialog("welcome"); });
})();
