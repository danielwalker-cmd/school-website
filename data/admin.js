/*
  AI SEND Studio: AI Admin Assistant (the "Admin" switch in the header).

  A second, separate library for planning, communication and feedback. It uses the same layout
  as the prompt library, with its own name, colours, filters, prompts, Prompt tools, starred
  prompts and Recently used. Fields are the same as in data/prompts.js.

  uploadNote: true shows the admin reminder below (noteText) in the preview. A prompt can give its
  own noteText to replace it with a reminder that fits that prompt.
  Prompt ids must be unique across BOTH libraries.
  Retired ids (never reuse): reply-email ("Reply to an email"), medium-term-plan ("Create a medium-term plan").
*/
window.ASS_ADMIN = {
  title: "AI Admin Assistant",
  tagline: "Draft it quickly. Keep your judgement.",
  searchPlaceholder: "Search admin prompts, e.g. lesson, meeting, spirituality…",
  noteText: "Before pasting or attaching, remove names, email addresses and other personal details.",

  categories: [
    { id: "planning", label: "Lesson planning" },
    { id: "communication", label: "Meetings" },
    { id: "feedback", label: "Feedback" },
    { id: "spirituality", label: "Spirituality" }
  ],

  synonyms: {
    "mop": ["means of participation"],
    "means": ["means of participation"],
    "participation": ["means of participation"],
    "instructions": ["instruction scripts"],
    "scripts": ["instruction scripts"],
    "cold call": ["cold call"],
    "cold calling": ["cold call"],
    "lesson plan": ["lesson builder"],
    "build a lesson": ["lesson builder"],
    "slides": ["powerpoint"],
    "ppt": ["powerpoint"],
    "deck": ["powerpoint"],
    "retrieval": ["retrieval quiz"],
    "do now": ["retrieval quiz"],
    "tlac": ["teach like a champion"],
    "rosenshine": ["rosenshine"],
    "peer": ["critical peer"],
    "critique": ["feedback", "critical peer"],
    "check": ["feedback", "review"],
    "notes": ["meeting"],
    "minutes": ["meeting"],
    "meetings": ["meeting"],
    "action points": ["actions"],
    "to do": ["actions"],
    "todo": ["actions"],
    "spiritual": ["spirituality"],
    "smsc": ["spirituality"],
    "meaning": ["deeper meaning"],
    "reflect": ["reflection"],
    "reflective": ["reflection"],
    "big questions": ["big questions"]
  },

  prompts: [
    {
      id: "lesson-builder",
      title: "Build a lesson",
      description: "A whole lesson in the school format for Copilot in PowerPoint: retrieval, key words, reading, questions, tasks and writing.",
      icon: "slides",
      categories: ["planning"],
      uploadNote: true,
      noteText: "Works best in Copilot in PowerPoint (start a new presentation, then open Copilot). Check every slide and answer before teaching, and remove pupil names from anything you attach.",
      keywords: ["lesson builder", "build a lesson", "lesson planning", "powerpoint", "slides", "retrieval quiz", "do now", "key words", "reading sheet", "comprehension questions", "cold call", "teach like a champion", "rosenshine", "pee paragraph", "speaker notes", "cover lesson"],
      prompt:
`Year group: [Year 10]

Subject: [History]

Lesson topic: [Pentonville Prison and the separate system]

Lesson date: [For example, Tuesday 15 December]

Last lesson: [Topic taught last lesson]

Last week: [Topic taught last week]

Last term: [Topic taught last term]

Last year: [Topic taught last year]

Create a PowerPoint lesson on this topic. Follow Rosenshine’s Principles of Instruction and Teach Like a Champion (Do Now, Cold Call, Everybody Writes, Right Is Right, Stretch It, Format Matters). Use this slide structure:

1. Title and retrieval: the date, the lesson title, a big question and a retrieval quiz, all on one slide. Ask 2 questions each on last lesson, last week, last term and last year, then one bold challenge question that links ideas across topics. Each answer appears on click: add it as an animation, or if you cannot add animations, put each answer in its own text box under its question, labelled “Answer (appears on click)”.
2. Context: a people slide or a short video task.
3. Six key words with short definitions.
4. Read your sheet: what pupils should underline, with ambitious vocabulary.
5. Eight comprehension questions, building from recall to explanation, written to be cold-called.
6. A sort or table task, then a gap fill.
7. Discussion: three prompts.
8. A Point, Evidence, Explain paragraph with sentence starters and a challenge.

Put model answers and a model paragraph in the speaker notes, so anyone can teach the lesson, including cover staff. Ask pupils for full sentences that use the key terms.

After the slides, write the reading sheet: one side of A4, one engaging narrative with subheadings, key terms in bold, set out in two columns.

Check every fact, and mark anything you are unsure of with [check].

Pupils read the slides and anyone may teach from the notes, so keep it brief: no introduction or summary. Keep slide text short; detail goes in the speaker notes and the reading sheet. Use UK English.

Optional: [Attach the scheme of work, a previous lesson or resources to base it on]`
    },
    {
      id: "participation-scripts",
      title: "Write means of participation scripts",
      description: "Short instruction scripts for every activity in your PowerPoint, using the 8 means of participation.",
      icon: "speech",
      categories: ["planning"],
      uploadNote: true,
      noteText: "Before attaching your PowerPoint, check it for pupil names, photos of pupils and other personal details.",
      keywords: ["means of participation", "instruction scripts", "my instruction is", "3-2-1", "cold call", "show me", "signal", "silence", "routines", "behaviour", "classroom management", "rawlins way", "non-negotiables", "powerpoint", "check the means"],
      prompt:
`Year group: [Year 9]

Subject: [History]

Lesson: [Attach the lesson PowerPoint or paste the slide content]

Write short means of participation scripts for every activity in this lesson, using our school’s 8 non-negotiables:

1. Signal, then 100%: hand up, pause, insist. Nothing starts until every pupil is attending.
2. Silence is the default: entry, instruction and independent work. Talk is planned and explicit.
3. Means first, every task: talk, time, resources, help and ready signal, stated before pupils start.
4. Check the means: two cold-call checks before starting: what, how long, what if stuck.
5. Cold call with wait time: question, pause, then the name.
6. Circulate twice: first, started and understood, SEND and PP first; second, progress.
7. Correct with warmth: name the right thing, then C1, C2, C3. Challenge the behaviour, not the child.
8. Same words, every room: “My instruction is…”, “I need you to…, thank you.”, 3-2-1, “Show me.”

For each activity, give the slide number or title, then a script of no more than 6 short lines:

- “My instruction is…” with the five means: talk (silent, pairs or groups), time, resources, help (“Hand up, I’ll come to you”) and the ready signal.
- A 3-2-1 that narrates the room ready.
- Two cold-call checks, with [Name] in place of pupils’ names: what are we doing, how long, or what do you do if stuck.

Use the shared phrases word for word. Make every instruction exact: the time in minutes, exactly who talks to whom, and exactly what to produce. Where the lesson does not make a means clear, choose a sensible one and mark it [check].

I will read these aloud during the lesson, so keep it brief: only the scripts, ready to read aloud. No introduction, explanations or summary. Use UK English.`,
      example: {
        title: "Year 9 History — Causes of the First World War",
        blocks: [
          { label: "Slide 4: Rank the causes", paras: ["“My instruction is: in pairs, window side first, rank the four causes from most to least important. You have four minutes. Use the cause cards on your desk. Stuck? Hand up, I’ll come to you. When you hear 3-2-1, pens down, eyes on me.”", "“Three: finishing your ranking. Two: pens down. One: eyes this way.”", "“What are we doing [pause], [Name]?” “How long do we have [pause], [Name]?”"] }
        ]
      }
    },
    {
      id: "meeting-actions",
      title: "Turn meeting notes into actions",
      description: "A clear action list with owners and deadlines, plus the decisions made.",
      icon: "checklist",
      categories: ["communication", "planning"],
      uploadNote: true,
      noteText: "Use initials or roles for staff in your notes, and remove pupil names and other personal details before pasting.",
      keywords: ["meeting", "actions", "action list", "minutes", "notes", "follow up", "decisions", "owners", "deadlines", "agenda", "team meeting"],
      prompt:
`Meeting: [For example, Year 9 pastoral team meeting]

Date of meeting: [For example, Monday 14 December]

Turn the notes below into a clear list of actions.

For each action, give one line: the action (starting with a verb), the owner and the deadline. Use the initials or roles exactly as written in the notes. Write "Owner?" or "Date?" where the notes do not say, rather than guessing.

Then list the decisions made, up to 5, one line each.

Do not add actions, owners or dates that are not in the notes. Do not include pupils’ names or other personal details.

Format each table row as: Action | Owner | Deadline

Staff will scan this to find their own actions, so keep it brief: a table of actions, then the decisions. No summary of the discussion and no introduction. Use UK English.

Notes: [Paste your notes here. Use initials or roles for staff, and no pupil names]`
    },
    {
      id: "spirituality-questions",
      title: "Create spirituality questions",
      description: "Two questions each for deeper meaning, purpose and connection, from your lesson PowerPoint.",
      icon: "sparkle",
      categories: ["spirituality", "planning"],
      uploadNote: true,
      noteText: "Before attaching your PowerPoint, check it for pupil names, photos of pupils and other personal details.",
      keywords: ["spirituality", "spirituality week", "deeper meaning", "purpose", "connection", "big questions", "reflection", "values", "smsc", "church of england", "powerpoint", "lesson", "questions"],
      prompt:
`Year group: [Year 8]

Subject: [Geography]

Lesson: [Attach the lesson PowerPoint or paste the slide content]

Our school defines spirituality as growing through the exploration of deeper meaning, connection and purpose to the world, by looking within and beyond ourselves.

Using the lesson provided, suggest 2 spirituality questions for each of these three types (6 in total):

- Deeper meaning: why the learning matters beyond the facts. For example: Why does this matter beyond the facts? What does this tell us about the world we live in? What deeper questions has this topic raised for you?
- Purpose: how the learning can be used, and what motivates people. For example: How can we use this knowledge to make a difference? What motivates people to act in this way? How does this connect to your own goals, aspirations or values?
- Connection: links to pupils’ own lives, other people and other subjects. For example: How does this connect to your life or community? Who else is affected by this issue or idea? How does this help us understand others better?

Each question must:

- Come from the specific content of this lesson, not be a general question that could fit any lesson.
- Be open, with no single right answer.
- Be answerable by every pupil, whatever their beliefs. Do not assume or require religious faith.
- Suit the pupils’ age and be short enough to fit on one slide.

For each question, say where in the lesson to ask it, using the slide number or title.

Format each question as: Question? (where to ask it, for example after slide 6)

These questions go straight onto slides, so keep it brief: a heading for each type, then each question on one line with where to ask it in brackets. No introduction, explanations or summary. Use UK English.`,
      example: {
        title: "Year 8 Geography — Impacts of climate change",
        blocks: [
          { label: "Deeper meaning", items: ["Why does climate change matter beyond the impacts we have listed? (after the impacts task)", "What does it tell us that the people least responsible are often affected most? (after the world map slide)"] },
          { label: "Purpose", items: ["What could you do differently because of what you learned today? (plenary)", "What motivates people to campaign for the climate? (after the video)"] },
          { label: "Connection", items: ["How might climate change affect your community in the future? (after the UK impacts slide)", "Who in another part of the world is affected by choices we make here? (plenary)"] },
          { label: "Explanation", kind: "note", paras: ["Each question comes from the lesson content, has no single right answer and can be answered by any pupil, whatever their beliefs."] }
        ]
      }
    },
    {
      id: "critical-peer",
      title: "Critical peer",
      description: "Honest, specific feedback on a draft from a supportive colleague’s point of view.",
      icon: "peer",
      categories: ["feedback"],
      uploadNote: true,
      keywords: ["critical peer", "feedback", "critique", "review", "improve", "draft", "lesson plan", "letter", "policy", "presentation", "coaching", "second opinion"],
      prompt:
`What it is: [For example, a lesson plan, a letter to parents, a policy draft or a presentation]

Audience and purpose: [Who it is for and what it needs to achieve]

Feedback wanted on: [For example, clarity, tone, structure or anything I have missed]

Act as a critical but supportive colleague. Review the work below.

Give:

- Strengths: 2 things that work well.
- Improvements: up to 3 changes that would make the biggest difference, each with a short reason.
- Questions: 1–2 questions a sceptical reader might ask.

Be honest and specific, and point to the exact part you mean. Do not rewrite it unless I ask.

I want to act on this feedback quickly, so keep it brief: short bullet points, no introduction or summary. Use UK English.

Work: [Paste the work here or attach it]`
    }
  ],

  tools: [
    {
      id: "admin-refine",
      title: "Refine",
      items: [
        { id: "shorter", title: "Make it shorter",
          text: "Make this shorter. Keep every key point, request and next step. Remove repetition and unnecessary detail." },
        { id: "warmer", title: "Make it warmer",
          text: "Make the tone warmer and more supportive while keeping it professional and clear. Do not add promises or information." },
        { id: "formal", title: "Make it more formal",
          text: "Make the tone more formal and neutral. Keep it clear, polite and concise." },
        { id: "plain-english", title: "Use plain English",
          text: "Rewrite in plain English for a reader with no education background. Remove jargon and acronyms, or explain them briefly." }
      ]
    },
    {
      id: "admin-review",
      title: "Review",
      items: [
        { id: "check-commitments", title: "Check commitments",
          text: "List anything in this that commits me or the school to an action, date, cost or outcome, and anything I should confirm before sending." },
        { id: "check-reader", title: "Check how it reads",
          text: "Read this as the recipient. Identify anything that could be misunderstood, sound defensive or cause offence, and suggest a better wording for each." },
        { id: "check-accuracy-admin", title: "Check accuracy",
          text: "Identify possible factual errors, unsupported assumptions and anything that needs checking. Flag uncertainty rather than inventing information." }
      ]
    }
  ]
};
