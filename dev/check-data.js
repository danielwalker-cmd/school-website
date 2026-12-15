/*
  AI SEND Studio: content check. Run it after editing anything in /data or the policy wording
  in index.html, and before uploading a new version.

  From the website folder (needs Node.js):   node dev/check-data.js

  ERRORS are mistakes that would break or hide something on the site.
  WARNINGS are things to check; they may be deliberate.
  Nothing in /dev is used by the website itself.
*/
"use strict";
const fs = require("fs");
const path = require("path");
const { loadSite, ROOT } = require("./load-site.js");
const core = require("../js/core.js");

const errors = [], warnings = [];
const error = (m) => errors.push(m), warn = (m) => warnings.push(m);

let site;
try { site = loadSite(); }
catch (e) { console.error("ERROR  " + e.message + "\n       Look for a missing comma, bracket or backtick near the line shown."); process.exit(1); }

const { prompts, categories, icons, tools, focus, config, synonyms, stopWords, admin } = site;
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const RETIRED = ["change-in-routine", "alternative-recording", "reply-email", "medium-term-plan"]; // ids that must never be reused (people may still have them starred)
const libraries = [{ name: "prompt library", file: "data/prompts.js", prompts, categories, synonyms, tools }];
if (admin) libraries.push({ name: "AI Admin Assistant", file: "data/admin.js", prompts: admin.prompts || [], categories: admin.categories || [], synonyms: admin.synonyms || {}, tools: admin.tools || [] });
else warn("data/admin.js: not found, so the Admin switch is hidden.");

const seen = new Set();
for (const lib of libraries) {
const { prompts, categories, synonyms, tools } = lib;
const catIds = categories.map((c) => c.id);

// Prompts
if (!prompts.length) error(`${lib.file}: no prompts found.`);
for (const p of prompts) {
  const where = `${lib.name} prompt "${p.id || p.title || "?"}"`;
  for (const f of ["id", "title", "description", "prompt"]) if (!p[f] || typeof p[f] !== "string") error(`${where}: missing ${f}.`);
  if (p.id && !ID.test(p.id)) error(`${where}: id must be lowercase-with-hyphens.`);
  if (seen.has(p.id)) error(`${where}: id is used more than once (ids must be unique across both libraries).`);
  if (RETIRED.includes(p.id)) error(`${where}: this id belonged to a removed prompt. Use a new id.`);
  seen.add(p.id);
  if (!icons[p.icon]) error(`${where}: icon "${p.icon}" is not in data/icons.js (the document icon would show).`);
  if (!Array.isArray(p.categories) || !p.categories.length) error(`${where}: needs at least one category, or it appears only under All.`);
  for (const c of p.categories || []) if (!catIds.includes(c)) error(`${where}: category "${c}" is not in ASS_CATEGORIES, so no filter shows it.`);
  if (!Array.isArray(p.keywords) || !p.keywords.length) warn(`${where}: has no keywords, so search only uses its title and description.`);
  if (typeof p.prompt === "string") {
    if (!core.splitFields(p.prompt).fields.length) warn(`${where}: no "Information to add" lines found at the start (format "Label: [example]", one per paragraph).`);
    if (/\[[^\]]*$/m.test(p.prompt.replace(/\[[^\]\n]*\]/g, ""))) warn(`${where}: has a "[" with no closing "]" on the same line.`);
    if (!/keep it brief:/i.test(p.prompt)) warn(`${where}: has no "…so keep it brief:" paragraph, so Copilot's answer may be long.`);
    if (!/Use UK English\./.test(p.prompt)) warn(`${where}: does not ask for UK English, so Copilot may use US spelling.`);
    if (/attach|paste/i.test(p.prompt) && p.uploadNote === undefined)
      warn(`${where}: invites pasting or attaching but has no uploadNote. Add uploadNote: true to show the safeguarding reminder, or uploadNote: false if it is not needed.`);
  }
  if (p.uploadNote !== undefined && typeof p.uploadNote !== "boolean") error(`${where}: uploadNote must be true or false.`);
  if (p.noteText !== undefined && (typeof p.noteText !== "string" || !p.noteText.trim())) error(`${where}: noteText must be some text.`);
  if (p.noteText && p.uploadNote !== true) warn(`${where}: has noteText but uploadNote is not true, so the reminder never shows.`);
  if (p.example) {
    if (!p.example.title || !Array.isArray(p.example.blocks)) error(`${where}: example needs a title and a blocks list.`);
    for (const b of p.example.blocks || []) if (b.kind && !["pupil", "teacher", "note"].includes(b.kind)) error(`${where}: example block kind "${b.kind}" must be pupil, teacher or note.`);
  }
}

// Categories
const catSeen = new Set();
for (const c of categories) {
  if (catSeen.has(c.id)) error(`category "${c.id}" is listed twice.`);
  catSeen.add(c.id);
  if (!prompts.some((p) => (p.categories || []).includes(c.id))) warn(`${lib.name} category "${c.label}" has no prompts, so its filter always shows nothing.`);
}

// Search words
const stop = new Set(String(stopWords).split(/\s+/).filter(Boolean));
const labels = Object.fromEntries(categories.map((c) => [c.id, c.label]));
const searchable = prompts.map((p) => [p.title, p.description, (p.categories || []).map((c) => labels[c] || c).join(" "), (p.keywords || []).join(" ")].join(" | ").toLowerCase()).join(" | ");
for (const [k, v] of Object.entries(synonyms)) {
  if (!Array.isArray(v)) { error(`${lib.name} synonym "${k}": the right-hand side must be a list, e.g. ["word"].`); continue; }
  if (stop.has(k)) warn(`${lib.name} synonym "${k}" is also a stop word, so it is never used.`);
  if (!v.some((t) => searchable.includes(t))) warn(`${lib.name} synonym "${k}" points only to words no prompt uses (${v.join(", ")}), so it finds nothing.`);
}

// Tools
const toolSections = new Set();
for (const s of tools) {
  if (toolSections.has(s.id)) error(`tools: section id "${s.id}" is used twice.`);
  toolSections.add(s.id);
  const itemIds = new Set();
  for (const t of s.items || []) {
    if (itemIds.has(t.id)) error(`tools "${s.id}": tool id "${t.id}" is used twice.`);
    itemIds.add(t.id);
    if (!t.title || !t.text) error(`tools "${s.id}/${t.id}": needs a title and text.`);
  }
}

}

// In focus
for (const id of focus.promptIds || []) if (!seen.has(id)) error(`data/in-focus.js: "${id}" is not a prompt id, so it would be left out.`);
if (focus.enabled === true && !(focus.promptIds || []).length) warn("data/in-focus.js: enabled but promptIds is empty, so the section stays hidden.");

// Settings
if (!(config.themes || []).includes(config.defaultTheme)) error(`data/config.js: defaultTheme "${config.defaultTheme}" is not one of themes.`);
if (!/^https:\/\//.test(config.copilotUrl || "")) error("data/config.js: copilotUrl should be an https:// address.");
if (config.feedbackUrl && !/^https:\/\//.test(config.feedbackUrl)) error("data/config.js: feedbackUrl should be an https:// address (or empty to hide the feedback links).");

// Policy wording repeated in index.html must match
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const text = (s) => s.replace(/<br\s*\/?>/g, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const charterPillars = [...html.matchAll(/<li class="pillar[^"]*">\s*<h3><span[^>]*>\d<\/span>([^<]+)<\/h3>/g)].map((m) => text(m[1]));
const welcomeBlock = (html.match(/<ol class="welcome-pillars">([\s\S]*?)<\/ol>/) || [])[1] || "";
const welcomePillars = [...welcomeBlock.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => text(m[1]));
if (charterPillars.length !== 4) error(`index.html: expected 4 charter pillars, found ${charterPillars.length}.`);
if (JSON.stringify(charterPillars) !== JSON.stringify(welcomePillars))
  error(`index.html: pillar names differ between the Charter panel (${charterPillars.join(", ")}) and the welcome dialog (${welcomePillars.join(", ")}).`);
const principles = [...html.matchAll(/<p class="(?:principle[^"]*|welcome-principle)">([\s\S]*?)<\/p>/g)].map((m) => text(m[1]));
if (new Set(principles).size > 1) error(`index.html: the guiding principle is worded differently in different places: ${[...new Set(principles)].map((p) => `"${p}"`).join(" / ")}.`);

// Report
for (const w of warnings) console.log("WARNING  " + w);
for (const e of errors) console.log("ERROR    " + e);
const summary = libraries.map((l) => `${l.name}: ${l.prompts.length} prompts, ${l.tools.reduce((n, t) => n + (t.items || []).length, 0)} tools`).join("; ");
console.log(`\n${summary}. ${errors.length} error(s), ${warnings.length} warning(s).`);
process.exit(errors.length ? 1 : 0);
