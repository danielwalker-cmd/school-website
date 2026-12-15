/*
  AI SEND Studio: pure logic (escaping, prompt formatting, search).

  Nothing in this file touches the page, so it can be tested on its own with Node
  (see dev/core.test.js). js/app.js uses it through window.ASS_CORE.
*/
(function (root) {
  "use strict";

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* Text in [square brackets] is highlighted wherever prompts are shown. */
  function highlight(text) { return esc(text).replace(/\[([^\]]+)\]/g, '<mark class="ph">[$1]</mark>'); }

  /* ---------- Prompt formatting ----------
     The prompt text format (documented in data/prompts.js and the README):
     - Paragraphs at the very start written as "Label: [example]" form the "Information to add" block.
       The label starts with a capital letter, is at most 41 characters and contains no colon or
       square bracket; the whole paragraph is that one line and ends with the bracketed value.
     - Paragraphs are separated by a blank line.
     - A paragraph whose lines all start "- " is a bulleted list; "1. ", "2. " … a numbered list.
       A paragraph that mixes the two is shown as ordinary lines. */
  var FIELD_LINE = /^[A-Z][^:\n\[\]]{0,40}: \[[^\]]+\]$/;

  function splitFields(text) {
    var paras = text.split(/\n\s*\n/);
    var fields = [];
    while (paras.length && FIELD_LINE.test(paras[0].trim())) fields.push(paras.shift().trim());
    return { fields: fields, paras: paras };
  }

  /* "Year group: [Year 9]" -> { label: "Year group", example: "Year 9", fillable: true, multiline: false }.
     Fields that ask staff to paste or attach something ("[Paste the task here]") are done in
     Copilot, so they get no box on the site. "[Type or paste …]" gets a larger box that keeps line breaks. */
  function parseField(line) {
    var m = /^(.+?): \[([^\]]+)\]$/.exec(line.trim());
    if (!m) return null;
    return { label: m[1], example: m[2], fillable: !/^(paste|attach)\b/i.test(m[2]), multiline: /^type or paste\b/i.test(m[2]) };
  }

  /* The prompt with the staff member's answers in place of the bracketed examples.
     values[i] belongs to the i-th "Information to add" line; empty answers keep the [example]. */
  function fillPrompt(text, values) {
    var parts = splitFields(text);
    if (!parts.fields.length) return text;
    var filled = parts.fields.map(function (line, i) {
      var f = parseField(line), raw = values && values[i] != null ? String(values[i]) : "";
      var v = f && f.multiline
        ? raw.replace(/\r/g, "").split("\n").map(function (l) { return l.replace(/[ \t]+/g, " ").trim(); }).filter(Boolean).join("\n")
        : raw.replace(/\s+/g, " ").trim();
      return f && f.fillable && v ? f.label + ": " + v : line;
    });
    return filled.concat(parts.paras).join("\n\n");
  }

  /* renderFields (optional): function (fields) returning the HTML for the "Information to add" block. */
  function promptHtml(text, renderFields) {
    var parts = splitFields(text);
    var html = "";
    if (parts.fields.length && renderFields) {
      html += renderFields(parts.fields);
    } else if (parts.fields.length) {
      html += '<div class="fields"><p class="fields-label">Information to add</p>' +
        parts.fields.map(function (f) { return "<p>" + highlight(f) + "</p>"; }).join("") + "</div>";
    }
    parts.paras.forEach(function (para) {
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

  /* ---------- Search ----------
     Searches title, description, category labels and keywords (not the full prompt text).
     Every meaningful word typed (after stop words are removed and synonyms expanded) is a group;
     prompts matching the most groups are returned. */
  function createSearch(prompts, categories, synonyms, stopWords) {
    synonyms = synonyms || {};
    var catLabel = {};
    (categories || []).forEach(function (c) { catLabel[c.id] = c.label; });
    var STOP = {};
    String(stopWords || "").split(/\s+/).forEach(function (w) { if (w) STOP[w] = 1; });
    var synonymKeys = Object.keys(synonyms).sort(function (a, b) { return b.length - a.length; });
    var haystacks = {};
    (prompts || []).forEach(function (p) {
      haystacks[p.id] = (" " + [p.title, p.description,
        (p.categories || []).map(function (c) { return catLabel[c] || c; }).join(" "),
        (p.keywords || []).join(" ")].join(" | ") + " ").toLowerCase().replace(/[’']/g, "'");
    });

    function normalise(q) { return q.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9'\- ]+/g, " ").replace(/\s+/g, " ").trim(); }

    function termGroups(q) {
      q = " " + normalise(q) + " ";
      var groups = [];
      synonymKeys.forEach(function (k) {
        if (k.indexOf(" ") > -1 && q.indexOf(" " + k + " ") > -1) {
          groups.push([k].concat(synonyms[k]));
          q = q.replace(" " + k + " ", " ");
        }
      });
      q.trim().split(" ").forEach(function (w) {
        if (!w || STOP[w]) return;
        var g = [w];
        if (synonyms[w]) g = g.concat(synonyms[w]);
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
      var h = haystacks[p.id] || "";
      return groups.reduce(function (n, g) { return n + (g.some(function (t) { return termHit(h, t); }) ? 1 : 0); }, 0);
    }

    /* Prompts from list matching every meaningful word; if none do, those matching the most words. */
    function filter(list, query) {
      if (!String(query || "").trim()) return list;
      var groups = termGroups(query);
      if (!groups.length) return list; // only common words typed
      var scored = list.map(function (p) { return { p: p, s: score(p, groups) }; });
      var best = scored.reduce(function (m, x) { return Math.max(m, x.s); }, 0);
      if (!best) return [];
      return scored.filter(function (x) { return x.s === best; }).map(function (x) { return x.p; });
    }

    return { normalise: normalise, termGroups: termGroups, filter: filter };
  }

  var core = { esc: esc, highlight: highlight, FIELD_LINE: FIELD_LINE, splitFields: splitFields, parseField: parseField, fillPrompt: fillPrompt, promptHtml: promptHtml, createSearch: createSearch };
  if (typeof module === "object" && module.exports) module.exports = core;
  else root.ASS_CORE = core;
})(this);
