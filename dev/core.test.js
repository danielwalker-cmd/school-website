/*
  AI SEND Studio: tests for js/core.js (prompt formatting and search).
  These record how the site behaves at version 1.1, so a change that alters results is noticed.
  If you change search words or keywords on purpose, update the expected results here.

  Run from the website folder (needs Node.js 20 or later):   node --test
*/
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { loadSite } = require("./load-site.js");

const site = loadSite();
const core = require("../js/core.js");
const search = core.createSearch(site.prompts, site.categories, site.synonyms, site.stopWords);
const ids = (q) => Array.from(search.filter(site.prompts, q), (p) => p.id);
const ALL = Array.from(site.prompts, (p) => p.id);

test("search: prompt library results recorded at version 1.3", () => {
  const expected = {
    "": ALL,
    "Mini Whiteboards": ["mini-whiteboard-questions"],
    "adhd": ["break-down-task", "adult-prompts", "explain-differently", "anticipate-barriers"],
    "dyslexic": ["simplify-text", "explain-differently"],
    "hinge questions": ["hinge-questions"],
    "diagnostic": ["hinge-questions"],
    "lesson": ALL, // "lesson" is a stop word, so only common words were typed
    "mwb": ["mini-whiteboard-questions"],
    "pupil can't get started": ["writing-scaffold", "break-down-task", "adult-prompts"],
    "social stories": [], // the social story prompt was removed in 1.1
    "ta": ["lesson-briefing", "adult-prompts"],
    "worked examples": ["thinking-aloud-modelling"],
    "zzz": []
  };
  for (const [q, want] of Object.entries(expected)) assert.deepEqual(ids(q), want, `search "${q}"`);
});

test("search: typed apostrophes and punctuation are normalised", () => {
  assert.deepEqual(ids("pupil can’t get started!"), ids("pupil can't get started"));
  assert.equal(search.normalise("  Mini—Whiteboards?? "), "mini whiteboards");
});

test("search: phrase synonyms are matched before single words", () => {
  const groups = search.termGroups("mini whiteboards for year 9");
  assert.deepEqual(groups[0], ["mini whiteboards", "mini-whiteboard"]);
});

test("escaping and highlighting", () => {
  assert.equal(core.esc(`<b a="1">'&`), "&lt;b a=&quot;1&quot;&gt;&#39;&amp;");
  assert.equal(core.highlight("Year: [Year 9] <x>"), 'Year: <mark class="ph">[Year 9]</mark> &lt;x&gt;');
});

test("prompt format: information-to-add lines, lists and paragraphs", () => {
  const html = core.promptHtml("Year group: [Year 9]\n\nSubject: [History]\n\nDo this:\n\n- one\n- two\n\n1. first\n2. second\n\n- mixed\n2. lines");
  assert.equal(html,
    '<div class="fields"><p class="fields-label">Information to add</p><p>Year group: <mark class="ph">[Year 9]</mark></p><p>Subject: <mark class="ph">[History]</mark></p></div>' +
    "<p>Do this:</p><ul><li>one</li><li>two</li></ul><ol><li>first</li><li>second</li></ol><p>- mixed<br>2. lines</p>");
});

test("prompt format: lines that do not count as information to add", () => {
  for (const line of ["Year group: [Year 9] (optional)", "year group: [Year 9]", "A label that is far too long to be treated as a field: [x]", "Year group: Year 9"]) {
    assert.equal(core.splitFields(line + "\n\nBody").fields.length, 0, line);
  }
});

test("every prompt has at least one information-to-add line", () => {
  for (const p of [...site.prompts, ...site.admin.prompts]) assert.ok(core.splitFields(p.prompt).fields.length > 0, p.id);
});

test("search: AI Admin Assistant results recorded at version 1.3", () => {
  const a = site.admin;
  const adminSearch = core.createSearch(a.prompts, a.categories, a.synonyms, site.stopWords);
  const find = (q) => Array.from(adminSearch.filter(a.prompts, q), (p) => p.id);
  assert.deepEqual(find("email"), [], "the email prompt was removed in 1.3");
  assert.deepEqual(find("mop"), ["participation-scripts"]);
  assert.deepEqual(find("my instruction is"), ["participation-scripts"]);
  assert.deepEqual(find("build a lesson"), ["lesson-builder"]);
  assert.deepEqual(find("retrieval"), ["lesson-builder"]);
  assert.deepEqual(find("peer"), ["critical-peer"]);
  assert.deepEqual(find("zzz"), []);
});

test("every prompt in both libraries asks for a brief answer", () => {
  for (const p of [...site.prompts, ...site.admin.prompts]) {
    assert.match(p.prompt, /, so keep it brief:/, p.id + ": a reason, then the brevity rule");
    assert.match(p.prompt, /Use UK English\./, p.id + ": UK English");
  }
});

test("prompt ids are unique across both libraries", () => {
  const ids = [...site.prompts, ...site.admin.prompts].map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("fill-in boxes: answers replace the examples in the copied prompt", () => {
  const text = "Year group: [Year 9]\n\nTask: [Paste the task here]\n\nTopic: [Ratio]\n\nDo this.\n\n- a\n- b";
  assert.equal(core.fillPrompt(text, ["Year 10", "ignored", "  Percentages  "]),
    "Year group: Year 10\n\nTask: [Paste the task here]\n\nTopic: Percentages\n\nDo this.\n\n- a\n- b");
  assert.equal(core.fillPrompt(text, ["", null]), text, "empty answers keep the [examples]");
  assert.equal(core.fillPrompt(text, ["Year 7\n  and 8"]).split("\n\n")[0], "Year group: Year 7 and 8", "line breaks become spaces");
});

test("fill-in boxes: paste and attach lines are left for Copilot", () => {
  assert.equal(core.parseField("Task: [Paste the task here]").fillable, false);
  assert.equal(core.parseField("Lesson: [Attach the lesson PowerPoint]").fillable, false);
  assert.deepEqual({ ...core.parseField("Year group: [Year 9]") }, { label: "Year group", example: "Year 9", fillable: true, multiline: false });
});

test("search: new AI Admin Assistant prompts can be found", () => {
  const a = site.admin;
  const adminSearch = core.createSearch(a.prompts, a.categories, a.synonyms, site.stopWords);
  const find = (q) => Array.from(adminSearch.filter(a.prompts, q), (p) => p.id);
  assert.deepEqual(find("minutes"), ["meeting-actions"]);
  assert.deepEqual(find("action points"), ["meeting-actions"]);
  assert.deepEqual(find("spirituality"), ["spirituality-questions"]);
  assert.deepEqual(find("smsc"), ["spirituality-questions"]);
});

test("fill-in boxes: 'Type or paste' fields are multi-line and keep line breaks", () => {
  const f = core.parseField("Task or question: [Type or paste the task or question here]");
  assert.equal(f.fillable, true);
  assert.equal(f.multiline, true);
  const text = "Task or question: [Type or paste the task or question here]\n\nDo this.";
  assert.equal(core.fillPrompt(text, ["Explain why\n\n  the Romans   left Britain.\n"]), "Task or question: Explain why\nthe Romans left Britain.\n\nDo this.");
});
