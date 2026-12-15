# AI SEND Studio

**Adapt the resource. Keep the ambition.**

AI SEND Studio is a curated collection of practical AI prompts for inclusive teaching, effective classroom support and pupil independence. It is designed for secondary teachers and teaching assistants (KS3–KS5) to copy into school-approved Microsoft Copilot.

It is a static website: plain HTML, CSS and JavaScript, with no build step, accounts, database, analytics or tracking.

Designed & developed by Dan Walker, Embrace MAT Digital Strategy Team. Version 1.4.0.

---

## Folder structure

```
index.html              Page structure: header, library, dialogs, footer
css/styles.css          All styles, including the dark, buff and (hidden) light appearances
js/prefs-early.js       Display preferences and saved-data keys, defined once; applied before the page draws
js/core.js              Prompt formatting and search (no page access, so it can be tested)
js/app.js               Page behaviour: cards, filters, copying, previews, drawer, dialogs, preferences
data/config.js          Settings: version, Copilot address, charter link, appearances
data/prompts.js         The 12 prompts, their example outputs, categories, search synonyms and stop words
data/admin.js           The AI Admin Assistant: its prompts, filters and Prompt tools (the Admin switch)
data/icons.js           The prompt card icons
data/tools.js           The Prompt tools drawer (Add support, Refine, Review)
data/in-focus.js        The optional "In focus" collection (disabled)
dev/                    Checks and tests for whoever maintains the site (not used by the website)
assets/logo.webp        School crest
assets/fonts/           Archivo Black (title, banner and Charter principle only) and its licence
_headers                Security headers used by Cloudflare Pages
README.md               This file
CHANGELOG.md            What changed in each version
```

All prompt content lives in `/data`. You should not need to edit `index.html`, `css` or `js` to change prompts, icons, search words, tools, examples or categories. The Charter, safeguarding, welcome and About wording is in `index.html`.

The scripts must load in the order they are listed at the bottom of `index.html` (data first, then `js/core.js`, then `js/app.js`). Keep that order if you add a file.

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
5. If it invites staff to attach or paste lesson materials, add `uploadNote: true` (see below).
6. Run the content check (see "Checking your changes") and preview locally.

### Edit an existing prompt

- Change the text between the backticks after `prompt:`. Keep the backticks.
- Put anything staff should change in `[square brackets]`. The preview highlights it.
- Put the information staff need to add at the start, one item per paragraph, written as `Label: [example]`. These lines are shown together as "Information to add" in the preview.
- Leave a blank line between paragraphs. Start list lines with `- ` (or `1. `, `2. ` for a sequence). Staff copy exactly what you write.
- **Fill-in boxes:** each "Information to add" line gets a box in the preview, with the example shown faintly inside it. What staff type goes only into the prompt they copy: it is held in that open page's memory and is gone when the page is closed or reloaded. It is never saved to the browser, sent anywhere or seen by anyone else. Lines whose example starts with "Paste" or "Attach" get no box, because that happens in Copilot. An example starting "Type or paste" gets a larger box that keeps line breaks (used for the task in Create sentence starters). Write field lines as `Label: [example]` and they work automatically.
- **Keep the output short and good.** Staff often read Copilot's answer mid-lesson. End every prompt with a paragraph that gives the reason, then the brevity rule, then "Use UK English." For example: "I will read this mid-lesson while supporting pupils, so keep it brief: the big idea, then the table. Nothing else. Use UK English." Table and list prompts also show the shape of one answer line just before it, such as `Format each table row as: Action | Owner | Deadline`. Don't use square brackets in these templates, because brackets mark text to replace. The content check warns about any prompt without the brevity paragraph or UK English.
- **Safeguarding reminder:** `uploadNote: true` shows "Before attaching or pasting lesson materials, remove names, confidential notes and other identifying details" in the preview. It is set per prompt, so rewording a prompt never adds or removes it by accident. The content check warns about prompts that mention pasting or attaching without `uploadNote`; set `uploadNote: false` where the reminder is deliberately not needed.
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

Search ignores common words such as "pupil", "can't" and "struggles with", so a natural phrase like "pupil can't get started" still finds relevant prompts. These stop words are in `ASS_STOP_WORDS` in `data/prompts.js`. A stop word is ignored even if it is also a keyword: for example, searching for just "lesson" shows every prompt.

### Icons

Choose one of: `pencil`, `document`, `book`, `whiteboard`, `cap`, `lightbulb`, `checklist`, `speech`, `layout`, `story`, `accessibility`, `review`. To add a new icon, add a name and a 24×24 outline SVG path to `data/icons.js`.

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

## The AI Admin Assistant (`data/admin.js`)

The **Admin** switch in the header (liquid glass: drag it or click it) changes the site into the AI Admin Assistant. It has the same layout with a pink lemonade header, and its own name, tagline, filters, prompts and Prompt tools. Starred prompts and Recently used are kept separately for each library, and the browser remembers which library was last used (`ass-mode`).

- Prompts use the same fields as `data/prompts.js`. Ids must be unique across both libraries.
- `uploadNote: true` shows the admin reminder (`noteText`) about personal data. A prompt can set its own `noteText` to give a reminder that fits it (the email, meeting and spirituality prompts do).
- The admin prompts are: Build a lesson, Write means of participation scripts, Turn meeting notes into actions, Create spirituality questions and Critical peer. Build a lesson follows the school's lesson format (Rosenshine, Teach Like a Champion, retrieval on the title slide with answers on click, answers in the speaker notes, and an A4 reading sheet) and works best in Copilot in PowerPoint. The scripts prompt uses the 8 means of participation non-negotiables. The spirituality prompt uses the school's definition and the general example questions from the staff training, and asks for two questions each for deeper meaning, purpose and connection, each with the slide to ask it on.
- `title`, `tagline` and `searchPlaceholder` change the header and search box. `categories` are the admin filters, and `synonyms` are admin search words.
- `tools` is the admin Prompt tools drawer, in the same format as `data/tools.js`.
- The colours are at "AI Admin Assistant: pink lemonade" in `css/styles.css`.
- To remove the switch, delete `data/admin.js` and its `<script>` line in `index.html`.

"Clear starred prompts" and "Clear recently used" in Display preferences clear both libraries, because they're for shared computers.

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
- `recentLimit`: number of recently used prompts remembered.
- `toastSeconds`: how long the "Couldn't copy" error notice stays. (The "Prompt copied" dialog never closes by itself.)

Text sizes (Default, Large, Extra large) are defined in `js/prefs-early.js`, with matching rules in `css/styles.css`.

### Update the version number

Change `version` in `data/config.js`, and add an entry to `CHANGELOG.md` describing what changed.

---

## Checking your changes

The `dev` folder has checks for whoever maintains the site. They need [Node.js](https://nodejs.org) (free). Open a terminal in the website folder and run:

```
node dev/check-data.js
```

after editing anything in `/data` or the Charter wording in `index.html`. It reports **errors** that would break or hide something:
- duplicate or invalid ids
- unknown icons or categories
- In focus ids that don't exist
- a syntax mistake in a data file
- pillar names or the guiding principle worded differently in different places

It also reports **warnings** to check, such as prompts that mention pasting without `uploadNote`.

If you change anything in `js/`, also run:

```
node --test
```

This tests prompt formatting and search against the results recorded at version 1.0. If you change search words or keywords on purpose, update the expected results in `dev/core.test.js`.

For larger code changes, `dev/browser-snapshots.py` records how the site behaves in a real browser, so you can compare before and after (instructions at the top of that file).

The `dev` folder is not used by the website. It is harmless if it is uploaded with the rest.

If the prompts ever fail to load, the page says so. The browser's developer console (F12) names the step that failed.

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
- Keep each released ZIP (for example `AI-SEND-Studio-v1.0.1.zip`) as a simple backup as well.

---

## Feedback link (`feedbackUrl` in `data/config.js`)

Currently set to the staff Microsoft Form. Paste the address of a feedback form into `feedbackUrl`. A "Suggest a prompt or give feedback" link then appears in the footer and the About panel, opening the form in a new tab. Leave it as `""` to hide the links. The address must start with `https://`. The site itself still collects nothing: responses go to the form's owner.

## Header buttons: safeguarding and help

- **Safeguarding** (the green shield on its own, named "Safeguarding" for screen readers and in its tooltip; it glows green on hover and keyboard focus) opens the safeguarding guidance. The wording is in `index.html` (search for `id="safeguarding"`). The line marked `class="only-admin"` appears only in the AI Admin Assistant.
- **?** shows "Help" on hover. It starts a four-step tour: search and filters, filling in and copying, Prompt tools, then safeguarding and the Admin switch. Every step has Skip tour, and Escape also ends it. The tour never starts by itself. Its wording is in `TOUR` in `js/app.js`.

## Welcome dialog and copy confirmation

- **Welcome dialog:** shown once per browser. The wording is in `index.html` (search for `id="welcome"`). To see it again on a computer, clear the site's data in the browser, or remove `ass-welcomed` from local storage.
- **Dialog behaviour** is set by attributes on each `<dialog>` in `index.html`: `class="animated"` (exit animation), `data-no-backdrop-close`, `data-remember="welcomed"` and `data-return-focus="search"`. See "Dialogs" in `js/app.js`.
- **"Prompt copied" dialog:** opens after every successful copy. Its wording is in `index.html` (`id="copied"`), and the Copilot link uses `copilotUrl` from `data/config.js`.
- **Charter animation:** each time the Charter opens, the four pillars fly in as glowing gems, spin together, settle into place, and then their numbers glow in each pillar's colour. Reduced-motion settings switch it off. The styles are at "Charter pillars" near the end of `css/styles.css`.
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
