/*
  AI SEND Studio: the prompt library.

  ORDER: prompts appear on the website in the order they are listed below.
  To reorder, move a whole { ... } block up or down.

  FIELDS
    id           Unique and permanent. Starred and recently used prompts are saved by id on each
                 person's browser, so never reuse or rename an id. If a prompt changes purpose
                 completely, give it a NEW id: old saved references are then simply ignored.
    title        Name shown on the card.
    description  One line shown on the card.
    icon         One of the names in data/icons.js: pencil, document, book, whiteboard, cap,
                 lightbulb, checklist, speech, layout, story, accessibility, review.
    categories   One or more ids from ASS_CATEGORIES (below). Not shown on cards; used by filters.
    uploadNote   Optional. true shows the safeguarding reminder ("remove names, confidential notes...")
                 in the preview. Use it for any prompt that invites attaching or pasting lesson materials.
    noteText     Optional. Replaces the wording of that reminder for this prompt only.
    keywords     Extra search words. Search covers title, description, categories and keywords.
    prompt       The full prompt, copied exactly as written. Put anything staff should change in
                 [square brackets]. Lines at the very start written as "Label: [example]" are shown
                 together as the "information to add" block in the preview.
                 Leave a blank line between paragraphs. Lists use "- " or "1. " at the start of a line.
    example      Optional. A curated, illustrative example output shown behind "See an example".

  Ids kept from the previous library because the purpose is the same:
    writing-scaffold (now "Create sentence starters"), simplify-text, vocabulary-mat,
    break-down-task, adult-prompts (now "Help a pupil who's stuck"), explain-differently,
    review-adapted-resource. Retired ids (never reuse): change-in-routine ("Create a social story"),
    alternative-recording ("Offer other ways to record").

  SHORT, HIGH-QUALITY OUTPUT
    Staff often read Copilot's answer mid-lesson. Every prompt ends with a paragraph that gives the
    reason first, then the brevity rule, then asks for UK English, for example:
      "I will read this mid-lesson while supporting pupils, so keep it brief: the big idea, then
       the table. Nothing else. Use UK English."
    The reason helps Copilot make sensible choices the rule does not cover. Table and list prompts
    also show the shape of one answer line just before it ("Format each table row as: Action | Owner |
    Deadline"). Never use square brackets in these templates: brackets mark text to replace.
    Ask for the fewest items that do the job, one line each. dev/check-data.js warns if a prompt
    has no "…so keep it brief:" paragraph or does not ask for UK English.
*/

window.ASS_CATEGORIES = [
  { id: "literacy", label: "Literacy" },
  { id: "teaching", label: "Teaching & assessment" },
  { id: "supporting", label: "Supporting pupils" },
  { id: "independence", label: "Independence" }
];

/*
  Search synonyms. Left: a word or phrase people might type. Right: words to look for instead.
  Diagnosis terms point to barriers and approaches; they do not imply every pupil with that
  diagnosis needs the same adaptation.
*/
window.ASS_SYNONYMS = {
  "mwb": ["mini-whiteboard"],
  "mwbs": ["mini-whiteboard"],
  "mini whiteboard": ["mini-whiteboard"],
  "mini whiteboards": ["mini-whiteboard"],
  "whiteboards": ["whiteboard"],
  "hinge": ["hinge question"],
  "diagnostic": ["diagnostic questions", "hinge question"],
  "distractor": ["distractors"],
  "multiple-choice": ["multiple choice"],
  "afl": ["assessment for learning"],
  "quiz": ["retrieval", "questioning"],
  "questions": ["questioning", "question"],
  "assess": ["assessment"],
  "ta": ["teaching assistant"],
  "tas": ["teaching assistant"],
  "lsa": ["learning support assistant"],
  "support staff": ["teaching assistant"],
  "get started": ["getting started", "task initiation"],
  "getting started": ["getting started", "task initiation"],
  "start": ["getting started", "task initiation"],
  "started": ["getting started", "task initiation"],
  "starting": ["getting started", "task initiation"],
  "think aloud": ["thinking aloud"],
  "model": ["modelling"],
  "modeling": ["modelling"],
  "demonstrate": ["demonstration", "modelling"],
  "worked examples": ["worked example"],
  "stems": ["sentence stems"],
  "sentence stem": ["sentence stems"],
  "starters": ["sentence starters"],
  "dyslexia": ["dyslexia", "reading"],
  "dyslexic": ["dyslexia", "reading"],
  "adhd": ["adhd", "working memory", "task initiation"],
  "autism": ["instructions", "checklist", "processing", "getting started"],
  "autistic": ["instructions", "checklist", "processing", "getting started"],
  "asc": ["instructions", "checklist", "processing", "getting started"],
  "asd": ["instructions", "checklist", "processing", "getting started"],
  "eal": ["vocabulary", "language"],
  "slcn": ["vocabulary", "language"],
  "dyspraxic": ["organisation", "checklist", "processing"],
  "dyspraxia": ["organisation", "checklist", "processing"],
  "writing": ["writing"],
  "reading age": ["reading age"],
  "read": ["reading"],
  "words": ["vocabulary"],
  "key words": ["key words"],
  "glossary": ["glossary"],
  "differentiate": ["differentiation", "adaptation", "adaptive teaching"],
  "differentiated": ["differentiation", "adaptation"],
  "adapt": ["adaptation", "adaptive teaching", "simplify"],
  "adaptive": ["adaptive teaching"],
  "scaffold": ["scaffolding"],
  "scaffolds": ["scaffolding"],
  "plan": ["planning"],
  "misconception": ["misconceptions"],
  "memory": ["working memory"],
  "organise": ["organisation"],
  "organize": ["organisation"],
  "help": ["help", "hints"],
  "hint": ["hints"],
  "check": ["check", "review"],
  "qa": ["quality assurance"],
  "bias": ["bias"]
};

/*
  Search stop words: common words ignored when someone searches, so a natural phrase such as
  "pupil can't get started" still finds relevant prompts. Separate words with spaces.
  Note: a word listed here is ignored even if it is also a prompt keyword (for example "lesson").
*/
window.ASS_STOP_WORDS =
  "a an the and or of to for in on at with my our their his her its is are be can cant can't cannot " +
  "do does doesnt doesn't dont don't wont won't need needs want how what who which some any into from " +
  "pupil pupils student students child children kid kids class lesson someone they them it i me " +
  "struggles struggle struggling finds find hard difficult difficulty trouble able unable";

window.ASS_PROMPTS = [
  {
    id: "writing-scaffold",
    title: "Create sentence starters",
    description: "Graduated sentence starters that help pupils express their own ideas with increasing independence.",
    icon: "pencil",
    categories: ["literacy", "supporting", "independence"],
    keywords: ["sentence starters", "sentence stems", "writing", "extended writing", "paragraph", "literacy", "scaffolding", "writing frame", "getting started", "written response", "graduated support"],
    prompt:
`Year group: [Year 8]

Task or question: [Type or paste the task or question here]

Create sentence starters at three levels of support for this task:

- More support: 3–4 structured starters that guide pupils through the response.
- Some support: 2–3 shorter, more open starters.
- Minimal support: 2–3 connecting phrases.

Match the starters to the thinking the task needs, such as explaining, comparing or evaluating. Add up to 5 essential subject words if useful.

Keep the same learning objective and challenge at every level. Do not give answers, arguments or conclusions: the starters help pupils express their own thinking.

Format each starter as one line ending in an ellipsis, for example: One reason this happened was…

Pupils will use these straight from the resource, so keep it brief: no introduction, explanation or closing summary. Give only the three lists, with key words in bold. Use UK English.`,
    example: {
      title: "Year 9 History",
      blocks: [
        { label: "Task", paras: ["Explain why the Industrial Revolution led to urbanisation."] },
        { label: "More support", items: ["One reason people moved to towns was…", "This encouraged urbanisation because…", "Another factor was…", "These factors were connected because…"] },
        { label: "Some support", items: ["One significant factor was…", "This led to…", "These factors were connected because…"] },
        { label: "Minimal support", items: ["Consequently…", "Furthermore…", "This contributed to…"] },
        { label: "Explanation", kind: "note", paras: ["All three scaffolds keep the same historical question. Pupils still supply the knowledge and reasoning. The level of support changes, not the challenge."] }
      ]
    }
  },
  {
    id: "lesson-briefing",
    title: "Get up to speed with a lesson",
    description: "A one-minute briefing for staff supporting in unfamiliar lessons: the big idea and the key words.",
    icon: "cap",
    categories: ["supporting"],
    uploadNote: true,
    keywords: ["ta", "teaching assistant", "learning support assistant", "lsa", "subject knowledge", "lesson briefing", "unfamiliar lesson", "unfamiliar subject", "classroom support", "key words", "vocabulary", "big idea", "supporting pupils"],
    prompt:
`Year group: [Year 8]

Subject: [Maths]

Topic: [Ratio]

I am supporting pupils in this lesson and may not know the subject well. Give me a briefing I can read in under a minute, with only these two parts:

- Big idea: one or two sentences on what pupils need to understand.
- Key words: a table with two columns, Key word and Meaning. Up to 6 words, each meaning in a few plain words.

If I have given only a topic, base it on the likely content without assuming the exact lesson.

Format each table row as: Key word | meaning in a few plain words

I will read this mid-lesson while supporting pupils, so keep it brief: the big idea, then the table. Nothing else: no introduction, examples or summary. Use UK English.

Optional: [Add a specific question, describe the lesson, paste lesson content or attach a resource]`,
    example: {
      title: "Year 8 Maths — Ratio",
      blocks: [
        { label: "Big idea", paras: ["A ratio compares quantities. Equivalent ratios keep the same multiplicative relationship, like 2:3 and 4:6."] },
        { label: "Key words (a table in Copilot)", items: ["Ratio: a comparison between two or more amounts.", "Part: one share of the total.", "Equivalent ratio: the same relationship, different numbers.", "Simplify: divide both sides by the same number.", "Scale factor: what each amount is multiplied by."] }
      ]
    }
  },
  {
    id: "simplify-text",
    title: "Simplify a text",
    description: "Make written information easier to access while retaining essential knowledge and challenge.",
    icon: "document",
    categories: ["literacy"],
    uploadNote: true,
    keywords: ["reading", "dyslexia", "comprehension", "reading age", "simplify", "accessible text", "literacy", "dense text", "language", "difficult vocabulary", "processing"],
    prompt:
`Year group: [Year 9]

Reading needs: [For example, difficulty accessing dense text or unfamiliar vocabulary]

Rewrite the text below so pupils can read and understand it more easily.

- Use short sentences and short paragraphs.
- Keep essential subject terms, and explain each in a few words the first time it appears.
- Keep the learning objective, facts and main ideas. Cut extra reading, not challenge.
- Use a tone that suits the pupils’ age.
- Do not invent information or leave out anything important.

I need to check the adapted text quickly before pupils use it, so keep it brief: give only the adapted text, then up to 3 one-line notes on changes that could affect meaning, so I can check them. No introduction or summary. Use UK English.

Text: [Paste the text here or attach the resource]`
  },
  {
    id: "vocabulary-mat",
    title: "Create a vocabulary mat",
    description: "Essential subject vocabulary with short definitions and examples, on one page.",
    icon: "book",
    categories: ["literacy", "supporting"],
    uploadNote: true,
    keywords: ["vocabulary", "word mat", "word bank", "key words", "keywords", "key terms", "definitions", "terminology", "glossary", "spelling", "literacy", "subject language", "pre-teaching"],
    prompt:
`Year group: [Year 9]

Subject: [History]

Topic: [The causes of the First World War]

Create a vocabulary mat of the 6–10 most useful subject terms for this topic.

For each term, give one line: the term in bold, a short plain-English definition and a short example from this topic. Add a visual cue only where it really helps.

Keep the correct subject terms rather than simpler alternatives. Group related words together. If lesson materials are provided, take the words from them.

Format each table row as: **Term** | plain-English definition | short example from this topic

This will be printed for pupils to use during the lesson, so keep it brief: a compact table that fits on one A4 page. No introduction or notes. Use UK English.

Optional: [Add specific vocabulary, paste lesson content or attach a resource]`
  },
  {
    id: "mini-whiteboard-questions",
    title: "Create mini-whiteboard questions",
    description: "Quick questions pupils answer in seconds, with a short answer key.",
    icon: "whiteboard",
    categories: ["teaching"],
    uploadNote: true,
    keywords: ["mwb", "mwbs", "mini-whiteboards", "mini whiteboards", "mini-whiteboard", "whiteboard questions", "afl", "assessment for learning", "formative assessment", "retrieval", "misconceptions", "check understanding", "questioning", "quick check"],
    prompt:
`Year group: [Year 8]

Subject: [Science]

Topic: [The particle model]

Create 6 quick mini-whiteboard questions to check pupils’ understanding of this topic.

Mix recall, understanding and application, and include at least one question that exposes a common misconception. Use answers pupils can write in a few seconds: a word, a number, a quick sketch or a letter choice.

Keep the curriculum challenge while keeping reading and writing to a minimum.

Format each answer key line as: 1. Answer – a likely wrong answer shows…

I will use these live in the lesson, so keep it brief: the questions first, then a short answer key with, for each question, the answer and in a few words what a likely wrong answer shows. No introduction or summary. Use UK English.

Optional: [Add the learning objective, paste lesson content or attach a PowerPoint]`,
    example: {
      title: "Year 8 Science — The particle model",
      blocks: [
        { label: "Pupil questions (first 3 of 6)", kind: "pupil",
          items: ["1. In which state are the particles in a fixed, regular pattern?", "2. True or false: particles get bigger when a solid is heated.", "3. Sketch the particles in a liquid."], plain: true },
        { label: "Answer key", kind: "teacher",
          items: ["1. Solid. “Liquid” suggests confusing fixed with close together.", "2. False. “True” suggests confusing expansion with particles growing.", "3. Touching, irregular. Big gaps suggest a gas model."] }
      ]
    }
  },
  {
    id: "hinge-questions",
    title: "Create hinge questions",
    description: "One diagnostic question per key concept in a lesson, to decide whether to move on or reteach.",
    icon: "target",
    categories: ["teaching"],
    uploadNote: true,
    keywords: ["hinge question", "hinge questions", "diagnostic questions", "multiple choice", "distractors", "misconceptions", "formative assessment", "assessment for learning", "afl", "check understanding", "move on or reteach", "powerpoint", "key concepts"],
    prompt:
`Year group: [Year 9]

Subject: [Science]

Lesson: [Attach the lesson PowerPoint or paste the slide content]

Act as an expert teacher, examiner and specialist in formative assessment.

Using the lesson provided, identify the 5–10 most important concepts pupils must understand to be successful in the lesson.

For each concept, create one diagnostic hinge question. Each question must:

- Reveal whether pupils truly understand the concept.
- Have one correct answer and two distractors based on misconceptions.
- Target misunderstandings a teacher would realistically meet in the classroom.
- Make pupils think, rather than find a fact on a slide.
- Be answerable in under 30 seconds.
- Vary the position of the correct answer, so it is not always A or B.

For each question, give:

1. The question.
2. Three answer choices (A–C).
3. The correct answer.
4. The misconception behind each incorrect option.
5. What to do next if many pupils choose each incorrect option.

Before presenting the questions, check each one: there is only one correct answer, the distractors are plausible, each distractor reveals a different misconception, and the results would help me decide whether to move on or reteach. Revise any question that fails. Do not show the check.

Format points 3–5 like this: **Correct:** B. **A shows:** the misconception. **If many choose A:** what to do next.

I will use these during the lesson to decide quickly whether to move on, so keep it brief: no introduction or closing summary. Write points 3–5 as one short line each, with key words in bold. Use UK English.`,
    example: {
      title: "Year 9 Science — Photosynthesis (1 of 6)",
      blocks: [
        { label: "Question", kind: "pupil",
          paras: ["Where does most of the mass of a growing tree come from?"],
          items: ["A. Minerals absorbed from the soil", "B. Carbon dioxide taken in from the air", "C. Water absorbed through the roots"], plain: true },
        { label: "Teacher notes", kind: "teacher",
          items: ["Correct: B.", "A: thinks plants “eat” soil. Next: compare soil mass before and after growth.", "C: knows water is needed but not that carbon is built into glucose. Next: revisit the word equation."] }
      ]
    }
  },
  {
    id: "thinking-aloud-modelling",
    title: "Plan thinking aloud and modelling",
    description: "Short think-aloud scripts that make expert thinking visible.",
    icon: "lightbulb",
    categories: ["teaching", "supporting"],
    uploadNote: true,
    keywords: ["modelling", "modeling", "model", "thinking aloud", "think aloud", "metacognition", "worked example", "explicit instruction", "guided practice", "i do we do you do", "demonstration", "expert thinking", "powerpoint"],
    prompt:
`Year group: [Year 10]

Subject: [English]

Topic or task: [Analysing a writer’s use of language]

Suggest 2 moments for explicit modelling and thinking aloud. If I provide a whole lesson or PowerPoint, choose moments within it. If I provide one task, model that task.

For each moment, give:

- What to model: the skill or decision, in one line.
- What I could say: a think-aloud of 2–3 sentences showing how an expert notices, decides and checks.
- Check: one quick question for pupils afterwards.

Use a parallel example, not the exact task pupils will do next. Keep the learning objective and challenge.

I will glance at this just before modelling, so keep it brief: no introduction, background or summary. Use UK English.

Optional: [Paste the task, describe the lesson or attach a PowerPoint]`,
    example: {
      title: "Year 10 English — Language analysis",
      blocks: [
        { label: "What to model", paras: ["Choosing a word to analyse, and explaining its effect rather than naming a technique."] },
        { label: "What I could say", paras: ["“‘The wind clawed at the windows.’ I could just say personification, but that doesn’t explain anything. ‘Clawed’ suggests an animal attacking, so the writer makes the weather feel dangerous.”"] },
        { label: "Check", paras: ["Give pupils a new quotation. Which word would you pick, and why?"] }
      ]
    }
  },
  {
    id: "break-down-task",
    title: "Break a task into steps",
    description: "A short checklist that supports organisation, getting started and independence.",
    icon: "checklist",
    categories: ["supporting", "independence"],
    keywords: ["adhd", "working memory", "executive function", "instructions", "organisation", "organization", "checklist", "steps", "chunking", "processing", "task initiation", "getting started", "overwhelmed", "independent learning"],
    prompt:
`Year group: [Year 8]

Task: [Paste or describe the task here]

Turn this task into a short checklist that helps pupils start, organise and finish it on their own.

- One action per step, starting with a verb.
- Start with what pupils need, then a clear first action, then the remaining steps in order.
- End with a check against the success criteria.
- Use no more than 6 steps. Only include timings if I give them.

The checklist organises the task. It must not do the thinking, reasoning or decisions pupils need to practise. Keep the learning objective and challenge.

Format each step as one numbered line starting with a verb, for example: 1. Underline the key words in the question.

Pupils will follow this on their own, so keep it brief: give only the numbered checklist, ready to print, then one line on how to reduce it as pupils become more independent. Use UK English.`
  },
  {
    id: "adult-prompts",
    title: "Help a pupil who’s stuck",
    description: "What to say, from least help to most, without giving the answer.",
    icon: "speech",
    categories: ["supporting", "independence"],
    keywords: ["ta", "teaching assistant", "stuck", "help", "hints", "prompting", "questioning", "graduated support", "scaffolding", "independence", "dependency", "task initiation", "least help first", "support pupil", "what to say"],
    prompt:
`Year group: [Year 9]

Task or question: [Paste or describe the task here]

Optional barrier: [For example, difficulty getting started or choosing a method]

Give me a ladder of support for a pupil who is stuck, starting with the least help:

1. A question that helps the pupil say what they know and what the task asks.
2. A clue that points to the next step.
3. A reminder of a key word, visual cue or method they have used before.
4. If still needed, a quick model using a different example.

For each step, give only the words I could say, in one short sentence. Then add one line on when to step back, and one quick question to check they can carry on alone.

Do not give the answer to the task or guess why the pupil is stuck. Keep the learning objective and challenge.

Format each step as: 1. “The words I could say.”

I will use this while sitting with the pupil, so keep it brief: no introduction, explanation or summary. Use UK English.`
  },
  {
    id: "explain-differently",
    title: "Explain it in different ways",
    description: "Three ways to explain a topic or key concept so a pupil can understand it more clearly.",
    icon: "layout",
    categories: ["supporting", "teaching"],
    keywords: ["explain", "explanation", "different ways", "re-explain", "analogy", "visual", "concrete example", "small steps", "executive function", "executive functioning", "working memory", "processing", "understanding", "key concept", "misunderstanding", "adhd", "dyslexia", "autism"],
    prompt:
`Year group: [Year 9]

Subject: [Science]

Topic or key concept: [Photosynthesis]

Barrier: [For example, executive functioning difficulties]

Give me 3 different ways to explain this topic or key concept so a pupil with this barrier can understand it more clearly. Use a different approach each time, such as:

- A concrete, everyday example or analogy.
- A simple visual I could sketch, described in one line.
- Small steps, one idea at a time.

For each way, give only what I could say or show, in 2–3 short sentences. Then add one quick question to check the pupil has understood.

Keep the correct subject terms and the same learning objective: explain the concept more clearly, not a simpler concept. If an analogy could cause a misconception, say so in a few words.

Format each way as: **Approach:** what I could say or show. **Check:** one question.

I will use this while sitting with the pupil, so keep it brief: no introduction, background or summary. Use UK English.`,
    example: {
      title: "Year 9 Science — Photosynthesis",
      blocks: [
        { label: "Everyday analogy", paras: ["A leaf is like a kitchen. Sunlight is the energy for the oven, and carbon dioxide and water are the ingredients. The meal it makes is glucose, and oxygen is let out like steam."] },
        { label: "Sketch", paras: ["Draw a leaf with three arrows in (light, carbon dioxide, water) and two arrows out (glucose, oxygen)."] },
        { label: "Small steps", items: ["1. The leaf takes in carbon dioxide and water.", "2. Light gives the energy.", "3. They are turned into glucose and oxygen."] },
        { label: "Check", paras: ["What are the two things a leaf takes in?"] }
      ]
    }
  },
  {
    id: "anticipate-barriers",
    title: "Anticipate barriers to learning",
    description: "The few barriers most likely to matter, with small adjustments to the lesson.",
    icon: "accessibility",
    categories: ["teaching", "supporting"],
    uploadNote: true,
    keywords: ["adaptive teaching", "planning", "lesson planning", "send", "barriers", "accessibility", "differentiation", "prior knowledge", "cognitive load", "processing", "misconceptions", "working memory", "lesson review", "powerpoint", "proactive adaptation", "instructions"],
    prompt:
`Year group: [Year 11]

Subject: [Science]

Topic: [Electric circuits]

Identify the 3–5 most significant barriers that could stop pupils accessing this lesson. Consider prior knowledge, vocabulary, reading, working memory, getting started, instructions and likely misconceptions.

For each barrier, give one line each:

- Where it may arise.
- A small, practical adjustment to the original lesson.
- How I will know it is working.

Adapt the lesson rather than creating a separate, easier task. Keep the learning objective, essential vocabulary and challenge. If I give only a topic, present these as possible barriers.

Format each table row as: Barrier | Where it may arise | Adjustment | How I will know it is working

I will use this alongside my lesson plan, so keep it brief: a compact table, with no introduction or summary. Use UK English.

Optional: [Describe the planned activities, paste lesson content or attach a PowerPoint]`
  },
  {
    id: "review-adapted-resource",
    title: "Review an adapted resource",
    description: "Check an adaptation for accuracy, access, bias and challenge.",
    icon: "review",
    categories: ["teaching"],
    uploadNote: true,
    keywords: ["review", "quality assurance", "check", "accuracy", "bias", "adaptation", "accessibility", "challenge", "differentiation", "evaluation", "professional judgement", "over-scaffolding", "learning objective"],
    prompt:
`Original resource: [Paste or attach the original]

Adapted resource: [Paste or attach the adaptation]

Review the adapted resource against the original. Check accuracy, whether the learning objective, key vocabulary and challenge are kept, whether it really improves access, whether any scaffolding does the thinking for pupils, age-appropriateness and bias.

Give only the most important issues, no more than 5, in a table: issue, why it matters, suggested fix. Put issues affecting accuracy or learning first. Then add one line listing anything that needs checking or professional judgement.

Do not rewrite the resource unless I ask.

Format each table row as: Issue | Why it matters | Suggested fix

I need to act on this before the resource is used, so keep it brief: no introduction or summary. Use UK English.`
  }
];
