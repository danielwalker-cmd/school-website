/*
  AI SEND Studio: AI Admin Assistant (the "Admin" switch in the header).

  A second, separate library for planning, communication and feedback. It uses the same layout
  as the prompt library, with its own name, colours, filters, prompts, Prompt tools, starred
  prompts and Recently used. Fields are the same as in data/prompts.js.

  uploadNote: true shows the admin reminder below (noteText) in the preview. A prompt can give its
  own noteText to replace it with a reminder that fits that prompt.
  Prompt ids must be unique across BOTH libraries.
*/
window.ASS_ADMIN = {
  title: "AI Admin Assistant",
  tagline: "Draft it quickly. Keep your judgement.",
  searchPlaceholder: "Search admin prompts, e.g. email, plan, feedback…",
  noteText: "Before pasting or attaching, remove names, email addresses and other personal details.",

  categories: [
    { id: "communication", label: "Communication" },
    { id: "planning", label: "Planning" },
    { id: "feedback", label: "Feedback" },
    { id: "spirituality", label: "Spirituality" }
  ],

  synonyms: {
    "emails": ["email"],
    "parents": ["parent"],
    "carer": ["parent"],
    "carers": ["parent"],
    "mtp": ["medium-term plan"],
    "mtps": ["medium-term plan"],
    "medium term plan": ["medium-term plan"],
    "medium term plans": ["medium-term plan"],
    "sow": ["scheme of work"],
    "scheme": ["scheme of work"],
    "peer": ["critical peer"],
    "critique": ["feedback", "critical peer"],
    "check": ["feedback", "review"],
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
      id: "reply-email",
      title: "Reply to an email",
      description: "A clear, professional reply in your words, ready to check and send.",
      icon: "mail",
      categories: ["communication"],
      uploadNote: true,
      noteText: "Summarise the email in your own words. Don’t paste the original, or any names, email addresses or contact details.",
      keywords: ["email", "reply", "respond", "parent", "colleague", "letter", "message", "communication", "tone", "professional", "complaint", "request"],
      prompt:
`Who it is from: [For example, a parent, a colleague or an external agency]

What they are asking or raising: [Summarise the email in your own words, without names or personal details]

What I want to say: [Your key points, for example agree, decline or suggest a meeting]

Tone: [For example, warm and professional]

Draft a reply to this email.

- Answer what was asked, in the order it was raised.
- Make any next steps clear: who will do what, and by when.
- Use plain, professional language without jargon or acronyms.
- Do not promise anything I have not mentioned or invent details. Use [square brackets] where I need to add something.
- Write names as [Name].

Keep it brief: under 150 words. Give only the email, with no subject line or notes unless I ask.`
    },
    {
      id: "medium-term-plan",
      title: "Create a medium-term plan",
      description: "A week-by-week unit plan with knowledge, vocabulary, checks and adaptations.",
      icon: "calendar",
      categories: ["planning"],
      uploadNote: true,
      keywords: ["medium-term plan", "mtp", "unit plan", "scheme of work", "sequencing", "curriculum", "planning", "assessment", "adaptive teaching", "vocabulary", "knowledge"],
      prompt:
`Year group: [Year 8]

Subject: [Geography]

Unit: [Rivers and flooding]

Length: [For example, 6 weeks, 2 lessons a week]

Create a medium-term plan for this unit as a table with one row per week. Columns:

- Week.
- Key question or learning objective.
- Key knowledge and vocabulary.
- Check for understanding: one quick assessment.
- Adaptive teaching: one likely barrier and how to reduce it.

Sequence the learning so each week builds on the last, and keep it ambitious for all pupils. Base it on the curriculum or scheme of work if I provide one. Otherwise, flag what I should check against our curriculum.

Keep it brief: the table only, a few words per cell, then up to 3 one-line points to check. No introduction.

Optional: [Paste or attach the curriculum, scheme of work or exam specification]`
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

Keep it brief: short bullet points, no introduction or summary.

Work: [Paste the work here or attach it]`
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

Keep it brief: a table of actions, then the decisions. No summary of the discussion and no introduction.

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

Keep it brief: a heading for each type, then each question on one line with where to ask it in brackets. No introduction, explanations or summary.`,
      example: {
        title: "Year 8 Geography — Impacts of climate change",
        blocks: [
          { label: "Deeper meaning", items: ["Why does climate change matter beyond the impacts we have listed? (after the impacts task)", "What does it tell us that the people least responsible are often affected most? (after the world map slide)"] },
          { label: "Purpose", items: ["What could you do differently because of what you learned today? (plenary)", "What motivates people to campaign for the climate? (after the video)"] },
          { label: "Connection", items: ["How might climate change affect your community in the future? (after the UK impacts slide)", "Who in another part of the world is affected by choices we make here? (plenary)"] },
          { label: "Explanation", kind: "note", paras: ["Each question comes from the lesson content, has no single right answer and can be answered by any pupil, whatever their beliefs."] }
        ]
      }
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
