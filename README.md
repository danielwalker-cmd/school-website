# AI SEND Studio

**Adapt the resource. Keep the ambition.**

AI SEND Studio is a curated collection of practical AI prompts for inclusive teaching, effective classroom support and pupil independence. It is designed for secondary teachers and teaching assistants (KS3–KS5) to copy into school-approved Microsoft Copilot.

It is a static website: plain HTML, CSS and JavaScript, with no build step, accounts, database, analytics or tracking.

Designed & developed by Dan Walker, Embrace MAT Digital Strategy Team. Version 1.0.

---

## Folder structure

```
index.html              Page structure: header, library, dialogs, footer
css/styles.css          All styles, including the dark, buff and (hidden) light appearances
js/prefs-early.js       Applies saved display preferences before the page draws
js/app.js               Search, filters, copying, previews, drawer, dialogs, preferences
data/config.js          Settings: version, Copilot address, charter link, appearances
data/prompts.js         The 12 prompts, their example outputs, categories and search synonyms
data/tools.js           The Prompt tools drawer (Add support, Refine, Review)
data/in-focus.js        The optional "In focus" collection (disabled)
assets/logo.webp        School crest
assets/fonts/           Archivo Black (title, banner and Charter principle only) and its licence
_headers                Security headers used by Cloudflare Pages
README.md               This file
CHANGELOG.md            What changed in each version
```

All content lives in `/data`. You should not need to edit `index.html`, `css` or `js` to change prompts, tools, examples or categories.

Edit files in a plain-text code editor (for example Visual Studio Code, which is free). Don't use Word.

---

## Previewing the website locally

**Quick look:** double-click `index.html`. Everything displays, but some browsers block automatic copying from files opened this way.

**Realistic test (recommended):** run a small local web server from the website folder, then open the address in a browser.

```
python -m http.server 8000
```

Then go to http://localhost:8000. Press Ctrl + C in the terminal to stop it.

If Python isn't installed, Visual Studio Code's free "Live Server" extension does the same job.

---

## Editing prompts (`data/prompts.js`)

Each prompt is one block between `{` and `},`:

```js
{
  id: "simplify-text",
  title: "Simplify a text",
  description: "Make written information easier to access while retaining essential knowledge and challenge.",
  icon: "document",
  categories: ["literacy"],
  keywords: ["reading", "dyslexia", "reading age"],
  prompt:
`Year group: [Year 9]

Adapt the text below ...`,
  example: { ... }        // optional
},
```

### Add a prompt

1. Copy an existing block, including the closing `},`.
2. Paste it where you want it to appear in the list.
3. Give it a **new, unique `id`** (lowercase-with-hyphens). Never reuse an old id.
4. Fill in the title, description, icon, categories, keywords and prompt.
5. Preview locally and check the page shows no errors.

### Edit an existing prompt

- Change the text between the backticks after `prompt:`. Keep the backticks.
- Put anything staff should change in `[square brackets]`. The preview highlights it.
- Put the information staff need to add at the start, one item per paragraph, written as `Label: [example]`. These lines are shown together as "Information to add" in the preview.
- Leave a blank line between paragraphs. Start list lines with `- ` (or `1. `, `2. ` for a sequence). Staff copy exactly what you write.
- Keep the same `id` if the prompt keeps the same purpose. If its purpose changes completely, give it a new `id`, so people's saved stars don't point to something different.

### Change the order

Prompts appear in the order they are listed. Move a whole block, from `{` to `},`, up or down.

### Remove a prompt

Delete its whole block. Any saved stars or recent history for it are ignored automatically.

### Assign categories

Use one or more category ids in `categories`:

| id | Filter label |
| --- | --- |
| `literacy` | Literacy |
| `teaching` | Teaching & assessment |
| `supporting` | Supporting pupils |
| `independence` | Independence |

Categories are used by the filters only; they are not shown on cards. To rename a filter, change its `label` in `ASS_CATEGORIES`. To add a filter, add `{ id: "...", label: "..." }` there and use the id in prompts.

### Edit search keywords

- `keywords` on each prompt: words and phrases staff might type. Search covers the title, description, category names and keywords (not the full prompt text).
- `ASS_SYNONYMS` near the top of `data/prompts.js` maps what people type to words that appear in keywords. For example, `"mwb": ["mini-whiteboard"]`. Add common abbreviations and alternative spellings here.
- Diagnosis words (for example dyslexia, ADHD, autism) point to barriers and approaches. They don't imply that every pupil with that diagnosis needs the same adaptation.

Search ignores common words such as "pupil", "can't" and "struggles with", so a natural phrase like "pupil can't get started" still finds relevant prompts.

### Icons

Choose one of: `pencil`, `document`, `book`, `whiteboard`, `cap`, `lightbulb`, `checklist`, `speech`, `layout`, `story`, `accessibility`, `review`. To add a new icon, add a 24×24 outline SVG path to the `ICONS` list near the top of `js/app.js`.

### Update example outputs

Examples are stored with their prompt, under `example`. They appear behind "See an example" in the preview. Only prompts with an `example` show the link.

```js
example: {
  title: "Year 9 History",
  blocks: [
    { label: "Task", paras: ["Explain why ..."] },
    { label: "More support", items: ["One reason ...", "..."] },
    { label: "Pupil-facing question", kind: "pupil", paras: ["..."], items: ["A. ...", "B. ..."], plain: true },
    { label: "Teacher guide", kind: "teacher", paras: ["..."], items: ["..."], after: ["..."] },
    { label: "Explanation", kind: "note", paras: ["..."] }
  ]
}
```

- `paras` are paragraphs, `items` a bulleted list (`plain: true` removes the bullets), `after` paragraphs after the list.
- `kind` is optional: `pupil` and `teacher` give clearly separated boxes; `note` is shown in italics.
- Examples are labelled on the page as illustrative, not verified Copilot outputs. Keep them manually written and checked.

---

## Editing Prompt tools (`data/tools.js`)

There are three tabs (Add support, Refine, Review). Each tool has an `id`, a short `title` and the `text` that is copied. Add, remove or reword tools in this file. Keep the drawer small; it supports a response staff already have rather than acting as a second library.

---

## Enabling an "In focus" collection (`data/in-focus.js`)

"In focus" is a small, manually curated set of prompts linked to a current priority, such as a learning walk focus, a teaching and learning priority, a SEND priority, staff development or an emerging classroom need. It links to the existing cards rather than repeating them.

```js
window.ASS_IN_FOCUS = {
  enabled: true,
  label: "Learning walk focus",
  title: "Checking for understanding",
  description: "This half term we are looking for quick, whole-class checks before moving on.",
  promptIds: ["mini-whiteboard-questions", "thinking-aloud-modelling"]
};
```

The section stays hidden while `enabled` is `false` or `promptIds` is empty.

---

## Settings (`data/config.js`)

- `version`: shown in the footer and About panel.
- `copilotUrl`: the approved Copilot address (currently `https://copilot.cloud.microsoft`).
- `charterUrl`: leave empty to hide the "Read the full charter" link. Only add an approved destination, or a local copy you are authorised to host.
- `themes`: appearances offered in Display preferences. **To restore light mode**, change it to `["dark", "buff", "light"]`. The light styles are already in `css/styles.css`.
- `defaultTheme`: what new visitors see (`"dark"`).
- `recentLimit`, `toastSeconds`: number of recently used prompts remembered, and how long the copy notification stays.

### Update the version number

Change `version` in `data/config.js`, and add an entry to `CHANGELOG.md` describing what changed.

---

## Deploying

The website needs only free static hosting. Don't upload the school crest or charter documents anywhere public without permission. Hosting can be private or restricted.

### Option A: GitHub and Cloudflare Pages (free)

1. Create a GitHub account and a **new repository** (it can be private).
2. Upload the contents of this folder, keeping the folder structure (Add file → Upload files, or use GitHub Desktop).
3. In Cloudflare, go to **Workers & Pages → Create → Pages → Connect to Git** and choose the repository.
4. Build settings: **Framework preset: None**, **Build command: leave empty**, **Build output directory: `/`**.
5. Select **Save and Deploy**. Cloudflare gives you a `*.pages.dev` address. Cloudflare Access can restrict who can open it, and a custom domain can be added later.

The `_headers` file applies security headers on Cloudflare Pages, including a content security policy that stops the page connecting to other websites.

### Option B: approved institutional hosting

Give IT the whole folder (or the ZIP). It can be served by any web server that serves static files. Keep the folder structure unchanged. If the server does not read `_headers`, ask IT to apply equivalent headers.

### Updating a deployed version

- **GitHub + Cloudflare:** edit the files in the repository (or upload replacements) and commit. Cloudflare redeploys automatically within a minute or two. Staff may need to refresh the page.
- **Institutional hosting:** send IT the updated files or ZIP.

### Restoring an earlier working version

- **In GitHub:** open the repository's **History** (commits), find the last working commit and select **Revert**. GitHub Desktop can do this with a right-click on the commit. Cloudflare redeploys the reverted version.
- **In Cloudflare Pages:** open the project's **Deployments**, choose an earlier deployment and select **Rollback to this deployment**.
- Keep each released ZIP (for example `AI-SEND-Studio-v1.0.zip`) as a simple backup as well.

---

## Welcome dialog and copy confirmation

- **Welcome dialog:** shown once per browser. The wording is in `index.html` (search for `id="welcome"`). To see it again on a computer, clear the site's data in the browser, or remove `ass-welcomed` from local storage.
- **"Prompt copied" dialog:** opens after every successful copy. Its wording is in `index.html` (`id="copied"`), and the Copilot link uses `copilotUrl` from `data/config.js`.
- **Styling:** both dialogs are near the end of `css/styles.css`. Corner radii are set once at the top of the file (`--r-control`, `--r-card`, `--r-panel` and so on). Nested corners follow "outer radius = inner radius + gap", so change the base values rather than individual radii.

## Privacy and security

- Display preferences, starred prompts, recent prompt history and whether the welcome dialog has been seen are stored on this browser only (in local storage), as prompt ids rather than copied text.
- AI SEND Studio does not collect pupil information or send search queries, copied prompts or preferences to external services. Its code makes no network requests other than loading its own files.
- The hosting provider may keep ordinary access logs (for example IP addresses and page requests), as for any website.
- No third-party scripts, fonts, cookies or analytics are used.
- The Copilot links are ordinary links that open Copilot in a new tab.

## Accessibility notes

- Keyboard: all controls are reachable with Tab; Ctrl + K (Cmd + K on Mac) jumps to search; Escape closes dialogs and the drawer, and focus returns to the button that opened them. In the drawer, arrow keys move between tabs.
- Screen readers: results counts, copying, starring and preference changes are announced.
- Text size options (Default, Large, Extra large) scale the whole interface. Browser zoom is supported.
- The header stays at the top of the screen and shrinks once the page is scrolled. Its full height is measured automatically, so content is never hidden underneath it.
- Reduced-motion preferences switch off transitions.
- Body text uses each device's system font (Segoe UI on Windows; the system UI font on Chromebooks).

## Licences

Archivo Black is used under the SIL Open Font License (see `assets/fonts/OFL-ArchivoBlack.txt`). The school crest belongs to the school or trust and is not covered by any open licence.
