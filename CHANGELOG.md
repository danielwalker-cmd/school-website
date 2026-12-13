# Changelog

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
