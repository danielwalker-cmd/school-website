/* Loads the website's /data files in Node the way the browser does, for dev/ scripts and tests. */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const DATA_FILES = ["data/config.js", "data/prompts.js", "data/icons.js", "data/tools.js", "data/in-focus.js", "data/admin.js"];

function loadSite() {
  const window = {};
  const context = vm.createContext({ window });
  for (const file of DATA_FILES) {
    const code = fs.readFileSync(path.join(ROOT, file), "utf8");
    try {
      vm.runInContext(code, context, { filename: file });
    } catch (e) {
      e.message = `${file} could not be read: ${e.message}`;
      throw e;
    }
  }
  return {
    root: ROOT,
    config: window.ASS_CONFIG || {},
    prompts: window.ASS_PROMPTS || [],
    categories: window.ASS_CATEGORIES || [],
    synonyms: window.ASS_SYNONYMS || {},
    stopWords: window.ASS_STOP_WORDS || "",
    icons: window.ASS_ICONS || {},
    tools: window.ASS_TOOLS || [],
    focus: window.ASS_IN_FOCUS || {},
    admin: window.ASS_ADMIN || null
  };
}

module.exports = { loadSite, ROOT };
