# Changelog

## 1.2.1 (December 2026), fixes and polish

- Fixed: "In AI SEND Studio" pop-ups in the Charter were hidden for about 1.6 seconds each time they opened (the pillar animation's fade was replaying on them).
- Fixed: on screens wider than about 1470px, the Prompt Library banner overlapped the site title. The header now uses its two-row layout at every width, because the one-row layout would need about 1,930px.
- The Charter, About, Safeguarding and Display preferences headings use the slanted banner, like Prompt tools.
- The feedback form is linked in the footer and the About panel, and the help tour's last step mentions it.

## 1.2.0 (December 2026), fill-in boxes, two admin prompts, feedback link

- **Fill-in boxes:** previews show a box for each "Information to add" line, and Copy prompt includes what you type. Answers are kept only in the open page, never saved or shared, and are gone when it is closed or reloaded. Each card has a Clear button. Paste and attach lines are still done in Copilot.
- The help tour's second step explains the boxes.
- AI Admin Assistant: new **Turn meeting notes into actions** (action table with owners as initials or roles, plus decisions) and **Create spirituality questions** (two each for deeper meaning, purpose and connection from a lesson PowerPoint, with where to ask them, answerable by every pupil whatever their beliefs). New Spirituality filter.
- Admin prompts can have their own safeguarding reminder (`noteText`).
- `feedbackUrl` in `data/config.js` adds a "Suggest a prompt or give feedback" link to the footer and About panel. It stays hidden until set.

## 1.1.0 (December 2026), shorter outputs, AI Admin Assistant, help and safeguarding

### Prompts
- Every prompt is rewritten to get a short answer from Copilot that can be read mid-lesson: fewer items, one line each, key words in bold, and a closing "Keep it brief:" paragraph that rules out introductions and summaries. The safeguards are kept: learning objective, challenge, no answers for pupils, and no invented information.
- New: **Create hinge questions** (one diagnostic hinge question per key concept from a lesson PowerPoint, three options, misconceptions, and what to do next). It comes after Create mini-whiteboard questions.
- Removed: **Create a social story**. Its id (`change-in-routine`) is retired, and saved stars for it are ignored.
- Mini-whiteboard questions no longer include an extra hinge question, now that hinge questions have their own prompt. Examples were shortened to match the new output.
- Search: added hinge question words (diagnostic, distractor, multiple-choice). Autism-related words now point to instructions, checklists and processing.

### AI Admin Assistant
- An **Admin** switch in the header changes the site into the AI Admin Assistant, with a pink lemonade gradient (#FF5FA8, #FF3D7F, #FFD23F, #FFA24B).
- The switch is liquid glass: a frosted track and a glossy thumb that you can drag. The thumb stretches slightly as it moves, the pink lemonade tint follows it, and on release it springs to the nearer side. Clicking and Space still work as normal.
- Three prompts: Reply to an email, Create a medium-term plan and Critical peer. Its own filters (Communication, Planning, Feedback) and Prompt tools (Refine, Review).
- Separate starred prompts and Recently used, plus a personal-data reminder in previews and in the safeguarding panel. The last library used is remembered.

### Header
- The safeguarding dropdown beside search is replaced by a **Safeguarding** button with a green shield, always visible in the header, which opens the full guidance.
- A **?** button (shows "Help" on hover) starts a four-step tour that can be skipped at any step. It never starts by itself.
- Below about 1470px wide, the header uses two rows so nothing overlaps. On phones, Safeguarding and Admin share a row.

### Charter
- When the Charter opens, the four pillars fly in as glowing gems, spin together, settle into place, and their numbers glow. Switched off by reduced-motion settings.

### For maintainers
- `dev/check-data.js` now checks both libraries, retired ids, prompts without "Keep it brief:", and search synonyms that find nothing. The tests cover both libraries.

## 1.0.1 (December 2026), maintenance

No changes to prompts, tools or how the site looks. The structure is tidier so future changes are safer.

### Fixes
- Prompt tools: if copying failed, the wording was expanded but its "Show full wording" button still said so (and told screen readers it was collapsed). The button now shows "Show less".
- If `data/prompts.js` has a mistake and the prompts can't load, the page now says so instead of showing "0 prompts" and "No prompts match these filters".
- A problem in one part of the page (for example an element removed from `index.html`) no longer stops the whole prompt library from loading.

### Structure
- Display preferences and saved-data keys are defined once, in `js/prefs-early.js`. Text size options are generated from that list.
- Every copy button uses one shared copy flow.
- Prompt formatting and search moved to `js/core.js`, unchanged, so they can be tested.
- The safeguarding reminder in previews is set per prompt with `uploadNote: true`, not inferred from the prompt's wording. The same 7 prompts show it.
- Prompt icons moved to `data/icons.js`. Search stop words moved to `data/prompts.js` (`ASS_STOP_WORDS`).
- Dialog behaviour (backdrop click, remembering the welcome, where focus returns) is set by attributes in `index.html`.
- Removed an unused style for the Recently used copy button.

### For maintainers
- `dev/check-data.js` checks the content and the repeated Charter wording; `node --test` runs tests for search and prompt formatting; `dev/browser-snapshots.py` compares behaviour in a real browser before and after a change.
- Verified: every search, filter, preview, preference, copy, dialog and keyboard check matched version 1.0, apart from the fixes above.

## 1.0 (December 2026), welcome and copy confirmation

- Welcome dialog on a first visit: "Welcome to the AI SEND Studio", three glass boxes (Embrace MAT AI Charter, Safeguarding first, Our guiding principle with the school crest) and an "Enter The AI SEND Studio" button. Dismissal is remembered on the browser (`ass-welcomed` in localStorage); Escape also dismisses it.
- The small "Prompt copied" notice is replaced by a centred dialog with an animated tick, an animated rainbow border and glow, "Stay here" and "Open school Copilot ↗". It opens only after the clipboard confirms the copy, never closes by itself, and is used by every copy action (cards, Recently used and Prompt tools).
- If copying fails, an error notice (role="alert") explains what happened and the prompt is opened and selected for manual copying. The success dialog is not shown.
- Buttons shrink slightly (to 97%) while pressed, with smooth hover, focus and press transitions.
- Corner radii now come from shared CSS custom properties, with nested corners concentric (outer radius = inner radius + gap).
- Reduced-motion settings switch off the dialog, tick, rainbow and press animations.

## 1.0 (December 2026), later changes made in the preview

- Header stays at the top of the page. Once you scroll, it shrinks and becomes frosted glass (falls back to solid navy where the browser can't blur).
- Prompt Library banner moved to the centre of the header.
- The Open school Copilot button glows in rainbow colours on hover and keyboard focus.
- Charter panel: each pillar's "In AI SEND Studio" text now opens in its own pop-up. Escape closes the pop-up first, then the panel.
- Prompt tools heading styled as an angled banner.
- Recently used has its own Clear button.
- "Get up to speed with a lesson": removed "Signs of understanding" from the prompt and from its example.

## 1.0 (December 2026), pre-launch refinement

### Prompt library
- Replaced the library with the 12 final prompts, in the agreed order, using the supplied titles, descriptions and wording. Lists use numbers for sequences and hyphens otherwise.
- New prompts: Create mini-whiteboard questions, Get up to speed with a lesson, Plan thinking aloud and modelling, Anticipate barriers to learning.
- Removed: Pre-teach before the lesson (now a Prompt tool), Build a question ladder, Make instructions clear.
- Kept stable ids where the purpose is the same (for example `simplify-text`, `adult-prompts` for "Help a pupil who's stuck"). Saved stars for removed prompts are ignored.
- Added illustrative example outputs to four prompts, behind "See an example" in the preview, labelled as not verified Copilot outputs.

### Filters and search
- New filters: Literacy, Teaching & assessment, Supporting pupils, Independence. Starred still combines with filters and search.
- Search now handles abbreviations (MWB, TA, LSA, AFL), synonyms and natural phrases ("pupil can't get started"). When no prompt matches every word, the closest matches are shown.
- Clearer empty state, and Cmd + K on Mac alongside Ctrl + K.

### Cards and previews
- Copy prompt buttons are a more muted school gold and more compact; Preview is secondary.
- Collapsed cards in a row share the same height, with aligned buttons. Opening a preview doesn't move or stretch neighbouring cards.
- Previews show the "Information to add" lines first, then the prompt. Guidance now reads "Paste into Copilot and replace the text in square brackets."
- A reminder to remove identifying details appears in previews of prompts that invite attaching or pasting lesson materials.
- Added "Close preview" at the end of each preview.

### Prompt tools
- The drawer now has three tabs (Add support, Refine, Review) with 12 tools. Long wording can be expanded.
- Removed the tool that asked Copilot to check text for identifying details.

### Header, Charter and About
- Prompt Library banner slightly larger; "Use your school account" text removed from the header (it remains in the safeguarding guidance). Charter link, Copilot button and settings cog are aligned.
- Copilot button: replaced the solid blue hover with a static multicoloured border on hover and focus.
- Charter panel: wider, pillars in a 2 × 2 grid, updated wording, "From charter to everyday classroom practice." Optional "Read the full charter" link controlled by `charterUrl` (currently off).
- About panel updated, with a creator section and more precise privacy wording. Footer adds an Embrace AI Charter link.

### Safeguarding and settings
- Safeguarding guidance updated, including checking materials before upload.
- Display preferences: Dark and Buff (light kept in code), three text sizes, Reset, plus "Clear starred prompts" and "Clear recently used", each with a confirmation step.
- Contrast and buff theme refined.

### Removed
- Old prompts, filters (Reading & vocabulary, Writing, Understanding, Review) and redundant tools.
