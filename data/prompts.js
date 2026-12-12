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
    icon         One of: pencil, document, book, whiteboard, cap, lightbulb, checklist, speech,
                 layout, story, accessibility, review.
    categories   One or more ids from ASS_CATEGORIES (below). Not shown on cards; used by filters.
    keywords     Extra search words. Search covers title, description, categories and keywords.
    prompt       The full prompt, copied exactly as written. Put anything staff should change in
                 [square brackets]. Lines at the very start written as "Label: [example]" are shown
                 together as the "information to add" block in the preview.
                 Leave a blank line between paragraphs. Lists use "- " or "1. " at the start of a line.
    example      Optional. A curated, illustrative example output shown behind "See an example".

  Ids kept from the previous library because the purpose is the same:
    writing-scaffold (now "Create sentence starters"), simplify-text, vocabulary-mat,
    break-down-task, adult-prompts (now "Help a pupil who's stuck"), alternative-recording,
    change-in-routine (now "Create a social story"), review-adapted-resource.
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
  "hinge questions": ["hinge question"],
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
  "social stories": ["social story"],
  "dyslexia": ["dyslexia", "reading"],
  "dyslexic": ["dyslexia", "reading"],
  "adhd": ["adhd", "working memory", "task initiation"],
  "autism": ["autism", "routine", "transition"],
  "autistic": ["autism", "routine", "transition"],
  "asc": ["autism", "routine", "transition"],
  "asd": ["autism", "routine", "transition"],
  "eal": ["vocabulary", "language"],
  "slcn": ["vocabulary", "language"],
  "dyspraxic": ["dyspraxia"],
  "handwriting": ["handwriting", "recording"],
  "writing": ["writing", "recording"],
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
  "anxious": ["anxiety"],
  "transitions": ["transition"],
  "help": ["help", "hints"],
  "hint": ["hints"],
  "check": ["check", "review"],
  "qa": ["quality assurance"],
  "bias": ["bias"]
};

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

Task or question: [Paste the task or question here]

Create three levels of sentence starters to help pupils organise and express their own thinking.

- More support: structured sentence starters that guide pupils through the response.
- Some support: shorter, more open-ended sentence starters.
- Minimal support: a few connecting phrases or prompts to help pupils respond independently.

Match the starters to the thinking required, such as describing, explaining, comparing, justifying or evaluating.

Where useful, include a small bank of essential subject vocabulary.

Use age-appropriate language and retain the original learning objective and intellectual challenge across all three levels.

Do not provide answers, arguments or conclusions for pupils. The support should help pupils express their thinking, not do the thinking for them.`,
    example: {
      title: "Year 9 History",
      blocks: [
        { label: "Task", paras: ["Explain why the Industrial Revolution led to urbanisation."] },
        { label: "More support", items: ["One reason people moved to towns was…", "This encouraged urbanisation because…", "Another factor was…", "These factors were connected because…"] },
        { label: "Some support", items: ["One significant factor was…", "This led to…", "These factors were connected because…"] },
        { label: "Minimal support", items: ["Consequently…", "Furthermore…", "This contributed to…"] },
        { label: "Explanation", kind: "note", paras: ["All three scaffolds retain the same historical question. Pupils still supply the historical knowledge and reasoning. The level of support changes, not the intellectual challenge."] }
      ]
    }
  },
  {
    id: "simplify-text",
    title: "Simplify a text",
    description: "Make written information easier to access while retaining essential knowledge and challenge.",
    icon: "document",
    categories: ["literacy"],
    keywords: ["reading", "dyslexia", "comprehension", "reading age", "simplify", "accessible text", "literacy", "dense text", "language", "difficult vocabulary", "processing"],
    prompt:
`Year group: [Year 9]

Reading needs: [For example, difficulty accessing dense text or unfamiliar vocabulary]

Adapt the text below to make it easier for pupils to read and understand.

Use clear language, manageable paragraphs and helpful headings. Explain essential subject vocabulary in plain English when it first appears.

Keep the original learning objective, essential subject terminology, factual information and main ideas. Reduce unnecessary reading demands without reducing intellectual challenge.

Use an age-appropriate tone that respects the pupils’ chronological age.

Do not invent information or remove important content. Where additional explanations are needed, ensure they are accurate.

After the adapted text, briefly identify any changes that could affect meaning or accuracy so I can review them.

Text: [Paste the text here or attach the resource]`
  },
  {
    id: "vocabulary-mat",
    title: "Create a vocabulary mat",
    description: "Essential subject vocabulary with accessible definitions, examples and visual cues.",
    icon: "book",
    categories: ["literacy", "supporting"],
    keywords: ["vocabulary", "word mat", "word bank", "key words", "keywords", "key terms", "definitions", "terminology", "glossary", "spelling", "literacy", "subject language", "pre-teaching"],
    prompt:
`Year group: [Year 9]

Subject: [History]

Topic: [The causes of the First World War]

Create a concise vocabulary mat containing the 6–10 most useful subject-specific terms pupils need to understand this topic.

For each term, include:

- The correct subject terminology.
- A short, accurate definition in plain English.
- An example of how the term is used within this topic.
- A suggested visual cue or memory aid, where genuinely helpful.

Group related words together or organise them in a logical learning sequence.

Use accessible, age-appropriate language without replacing essential subject terminology with simpler alternatives.

Present the vocabulary mat in a clear, compact, A4-friendly layout.

If lesson materials are provided, prioritise vocabulary from those materials.

Optional: [Add specific vocabulary, paste lesson content or attach a resource]`
  },
  {
    id: "mini-whiteboard-questions",
    title: "Create mini-whiteboard questions",
    description: "Quick assessment questions that reveal understanding and misconceptions.",
    icon: "whiteboard",
    categories: ["teaching"],
    keywords: ["mwb", "mwbs", "mini-whiteboards", "mini whiteboards", "mini-whiteboard", "whiteboard questions", "afl", "assessment for learning", "formative assessment", "retrieval", "hinge question", "misconceptions", "check understanding", "questioning"],
    prompt:
`Year group: [Year 8]

Subject: [Science]

Topic: [The particle model]

Create 6 mini-whiteboard questions to quickly check pupils’ understanding of this topic.

Include a mixture of:

- Retrieval of essential knowledge.
- Understanding of key concepts.
- Application of learning.
- Questions that uncover common misconceptions.

Keep questions concise and suitable for quick responses. Where appropriate, use short answers, numbers, diagrams, symbols or multiple-choice questions.

For each question, provide the expected answer and briefly explain what a likely incorrect answer might reveal.

Where appropriate, include one additional multiple-choice hinge question with plausible incorrect answers linked to specific misconceptions. Explain what each incorrect option might indicate and how I could respond before moving on.

Separate the pupil-facing questions from the teacher answer and misconception guide.

Maintain the expected curriculum challenge while reducing unnecessary reading and writing demands.

Optional: [Add the learning objective, paste lesson content or attach a PowerPoint]`,
    example: {
      title: "Year 8 Science — The particle model",
      blocks: [
        { label: "Pupil-facing: example hinge question", kind: "pupil",
          paras: ["What happens to the particles in a solid when it is heated but does not melt?"],
          items: ["A. The particles become larger.", "B. The particles vibrate more vigorously.", "C. The particles stop moving.", "D. The particles turn into a different substance."], plain: true },
        { label: "Teacher guide", kind: "teacher",
          paras: ["Correct answer: B."],
          items: ["A suggests confusion between particle size and thermal expansion.", "C suggests a misunderstanding of particle movement.", "D suggests confusion between physical and chemical changes."],
          after: ["If misconceptions are widespread, revisit the particle model before moving on."] }
      ]
    }
  },
  {
    id: "lesson-briefing",
    title: "Get up to speed with a lesson",
    description: "A two-minute subject knowledge briefing for staff supporting pupils in unfamiliar lessons.",
    icon: "cap",
    categories: ["supporting"],
    keywords: ["ta", "teaching assistant", "learning support assistant", "lsa", "subject knowledge", "lesson briefing", "unfamiliar lesson", "unfamiliar subject", "classroom support", "explanation", "misconceptions", "examples", "supporting pupils"],
    prompt:
`Year group: [Year 8]

Subject: [Maths]

Topic: [Ratio]

I am supporting pupils in this lesson and may not have specialist knowledge of the subject.

Create a concise briefing that I can read in approximately two minutes.

Include:

- The big idea: explain the topic in 2–3 clear sentences.
- Key vocabulary: up to 5 essential terms with accessible, accurate definitions.
- Two examples: one straightforward example and one reflecting the expected curriculum challenge.
- Common misconceptions: up to 3 likely misunderstandings and why they are incorrect.
- Helpful questions: 3 questions I could ask to encourage pupils to think independently.
- Signs of understanding: what I should listen or look for when supporting pupils.

Write for an adult who may be unfamiliar with the topic. Keep the briefing practical and easy to scan during a lesson.

If I have provided only a topic, explain the likely curriculum content without assuming the exact lesson objectives or teaching approach.

Flag uncertainties and anything I should clarify with the class teacher.

Optional: [Add a specific question, describe the lesson, paste lesson content or attach a resource]`,
    example: {
      title: "Year 8 Maths — Ratio",
      blocks: [
        { label: "The big idea", paras: ["A ratio compares quantities. Equivalent ratios keep the same multiplicative relationship, even when the quantities change."] },
        { label: "Key vocabulary", items: ["Ratio: a comparison between quantities.", "Equivalent ratio: a ratio expressing the same relationship.", "Scale factor: the number by which each quantity is multiplied."] },
        { label: "Examples", paras: ["2:3 is equivalent to 6:9 because both quantities have been multiplied by 3.", "To share £25 in the ratio 2:3, divide £25 by the five total parts. Each part is worth £5, giving shares of £10 and £15."] },
        { label: "Common misconception", paras: ["2:3 and 4:5 are not equivalent. Adding the same number to both quantities does not preserve the ratio."] },
        { label: "Helpful questions", items: ["What does each number represent?", "How many parts are there altogether?", "What has happened to both parts?"] },
        { label: "Signs of understanding", paras: ["The pupil can explain why both quantities must be scaled by the same factor."] }
      ]
    }
  },
  {
    id: "thinking-aloud-modelling",
    title: "Plan thinking aloud and modelling",
    description: "Practical modelling opportunities and think-aloud scripts that make expert thinking visible.",
    icon: "lightbulb",
    categories: ["teaching", "supporting"],
    keywords: ["modelling", "modeling", "model", "thinking aloud", "think aloud", "metacognition", "worked example", "explicit instruction", "guided practice", "i do we do you do", "demonstration", "expert thinking", "powerpoint"],
    prompt:
`Year group: [Year 10]

Subject: [English]

Topic or task: [Analysing a writer’s use of language]

Suggest 2–3 effective opportunities for explicit modelling and thinking aloud.

If I provide an entire lesson or PowerPoint, identify suitable moments within it. If I provide a single task or question, focus on modelling that specific activity.

For each opportunity, include:

- What to model: the skill, process or decision pupils need to understand.
- When to model it: the relevant point in the lesson or task.
- What I could say: a short, natural think-aloud script that makes expert thinking visible.
- What pupils might find difficult: a likely barrier or misconception.
- How to check understanding: a brief question or activity pupils can complete.

The think-aloud should reveal how an expert makes decisions, notices important information, checks their reasoning and responds to mistakes.

Where appropriate, suggest how to move from modelling to guided practice and then independent practice.

Use a parallel example rather than completing the exact task pupils will subsequently undertake.

Maintain the original learning objective and curriculum challenge.

Optional: [Paste the task, describe the lesson or attach a PowerPoint]`,
    example: {
      title: "Year 10 English — Language analysis",
      blocks: [
        { label: "Example quotation", paras: ["“The wind clawed at the windows.”"] },
        { label: "What I could say", paras: ["“I’m noticing the word ‘clawed’. I could simply identify personification, but that wouldn’t explain its effect. I’m thinking about what clawing suggests: aggression or threat. I can now connect that to how the writer presents the weather as dangerous.”"] },
        { label: "Check understanding", paras: ["Give pupils a different quotation and ask them to explain their choice of word before analysing its effect."] },
        { label: "Explanation", kind: "note", paras: ["The teacher is making the decision-making process visible rather than simply providing an answer or naming a technique."] }
      ]
    }
  },
  {
    id: "break-down-task",
    title: "Break a task into steps",
    description: "A manageable checklist that supports organisation, task initiation and independence.",
    icon: "checklist",
    categories: ["supporting", "independence"],
    keywords: ["adhd", "working memory", "executive function", "instructions", "organisation", "organization", "checklist", "steps", "chunking", "processing", "task initiation", "getting started", "overwhelmed", "independent learning"],
    prompt:
`Year group: [Year 8]

Task: [Paste or describe the task here]

Turn this task into a short, clear checklist that helps pupils start, organise and complete their work independently.

Use one manageable action per step, beginning with a clear verb.

Include:

1. What pupils need before starting.
2. A clear first action.
3. The remaining actions in a logical order.
4. A final check against the original success criteria.

Use explicit, age-appropriate instructions and suggest visual cues where helpful.

Only include timings if they are provided or specifically requested.

The checklist should organise the task without completing the intellectual thinking, reasoning or decision-making that pupils need to practise.

Maintain the original learning objective and level of challenge.

Finish by suggesting how the checklist could gradually be reduced as pupils become more independent.`
  },
  {
    id: "adult-prompts",
    title: "Help a pupil who’s stuck",
    description: "Practical, graduated hints that support pupils without creating adult dependency.",
    icon: "speech",
    categories: ["supporting", "independence"],
    keywords: ["ta", "teaching assistant", "stuck", "help", "hints", "prompting", "questioning", "graduated support", "scaffolding", "independence", "dependency", "task initiation", "least help first", "support pupil", "what to say"],
    prompt:
`Year group: [Year 9]

Task or question: [Paste or describe the task here]

Optional barrier: [For example, difficulty getting started or choosing a method]

Suggest practical ways I could help a pupil who is stuck without immediately giving them the answer.

Provide a graduated sequence of support, beginning with the least help needed:

1. Encourage the pupil to identify what they know and what the task requires.
2. Offer a question or clue that directs attention towards the next step.
3. Suggest relevant vocabulary, a visual cue or a previously learned approach.
4. If needed, model the thinking using a different example that practises the same skill.

For each stage, provide a short example of what I could actually say to the pupil.

Suggest when I should step back and allow the pupil to continue independently.

Finish with a brief way to check whether the pupil can apply the learning without further support.

Do not provide the answer to the original task or assume why the pupil is struggling. Maintain the learning objective and expected challenge.`
  },
  {
    id: "alternative-recording",
    title: "Offer other ways to record",
    description: "Alternative ways for pupils to demonstrate their learning when recording is a barrier.",
    icon: "layout",
    categories: ["literacy", "supporting"],
    keywords: ["handwriting", "recording", "writing difficulties", "dysgraphia", "dyspraxia", "typing", "dictation", "oral response", "alternative recording", "evidence of learning", "diagrams", "accessibility"],
    prompt:
`Year group: [Year 10]

Subject: [History]

Task and learning objective: [Paste or describe here]

Suggest three alternative ways pupils could demonstrate their knowledge and understanding when the usual recording method presents a barrier.

Consider approaches such as labelled diagrams, oral responses, structured tables, bullet points, typing or visual representations where appropriate.

For each option, explain:

- What the pupil would produce.
- How it reduces the recording barrier.
- What evidence of learning it would provide.
- Whether any important knowledge, reasoning or skills might be lost.

First consider whether the original recording method is itself part of the learning objective.

If writing, drawing, calculation or another recording skill is being explicitly taught or assessed, suggest ways to scaffold that skill rather than simply replacing it.

Maintain the original learning objective and intellectual challenge wherever possible.

Avoid assuming that pupils need an easier task because they experience difficulties recording their thinking.`
  },
  {
    id: "change-in-routine",
    title: "Create a social story",
    description: "A calm, respectful draft story to support understanding of situations, routines and transitions.",
    icon: "story",
    categories: ["supporting", "independence"],
    keywords: ["social story", "social stories", "autism", "communication", "anxiety", "transition", "changes", "routine", "school trip", "supply teacher", "fire drill", "unfamiliar situation", "expectations", "preparation"],
    prompt:
`Year group or age: [Year 7]

Situation: [Describe the situation, routine or change]

Known arrangements: [Include relevant confirmed details without identifying the pupil]

Draft a short social story to help a pupil understand and prepare for this situation.

Use calm, respectful, age-appropriate language.

Explain:

- What the situation is and why it happens.
- What the pupil may see, hear or experience.
- What is expected to happen.
- Different ways the pupil might feel, without assuming their feelings.
- Choices and strategies that may help if they feel uncertain.
- Who they can ask for support.

Give more emphasis to describing and explaining the situation than directing behaviour.

Avoid demands, threats, judgemental language, unrealistic reassurance or pressure to hide discomfort.

Suggest simple visual cues where useful.

Do not invent arrangements or information. Clearly identify anything that needs to be confirmed.

This is a draft for a member of staff who knows the pupil to review and personalise before use. It is not a substitute for a professionally developed individual intervention.`
  },
  {
    id: "anticipate-barriers",
    title: "Anticipate barriers to learning",
    description: "Identify potential barriers before the lesson and plan purposeful adaptations.",
    icon: "accessibility",
    categories: ["teaching", "supporting"],
    keywords: ["adaptive teaching", "planning", "lesson planning", "send", "barriers", "accessibility", "differentiation", "prior knowledge", "cognitive load", "processing", "misconceptions", "working memory", "lesson review", "powerpoint", "proactive adaptation"],
    prompt:
`Year group: [Year 11]

Subject: [Science]

Topic: [Electric circuits]

Review the planned learning and identify potential barriers that could prevent pupils from accessing the lesson successfully.

Consider:

- Assumed prior knowledge.
- Unfamiliar or complex subject vocabulary.
- Reading and language demands.
- Working memory and processing demands.
- Task initiation and organisation.
- Instructions and presentation.
- Likely misconceptions.
- Opportunities for explicit modelling.

Identify the 3–5 most significant potential barriers rather than producing an exhaustive list.

For each barrier, explain:

- Where or when it may arise.
- Why it could make the learning difficult to access.
- A practical adjustment that could reduce the barrier.
- How I could check whether the adjustment is helping.

Prioritise small, purposeful changes to the original lesson rather than creating a separate, easier task.

Maintain the original learning objective, essential vocabulary and intellectual challenge.

If I provide only a topic, present your suggestions as possible barriers rather than claiming they exist in my specific lesson.

Optional: [Describe the planned activities, paste lesson content or attach a PowerPoint]`
  },
  {
    id: "review-adapted-resource",
    title: "Review an adapted resource",
    description: "Evaluate an adaptation for accuracy, accessibility, bias and intellectual challenge.",
    icon: "review",
    categories: ["teaching"],
    keywords: ["review", "quality assurance", "check", "accuracy", "bias", "adaptation", "accessibility", "challenge", "differentiation", "evaluation", "professional judgement", "over-scaffolding", "learning objective"],
    prompt:
`Original resource: [Paste or attach the original]

Adapted resource: [Paste or attach the adaptation]

Review the adapted resource against the original.

Check:

- Accuracy: factual errors, invented information or changes in meaning.
- Learning: whether the original learning objective, essential vocabulary and intellectual challenge have been preserved.
- Accessibility: whether the adaptation meaningfully reduces barriers to accessing the learning.
- Independence: whether any scaffolding unnecessarily completes the thinking for pupils.
- Age appropriateness: whether the tone, examples and presentation respect pupils’ chronological age.
- Bias: stereotypes, negative descriptions or assumptions about pupil capability.

Present the most significant issues in a concise table showing the issue, why it matters and a suggested improvement.

Prioritise issues that could affect learning or accuracy.

Flag uncertainties and information that requires independent verification.

Identify decisions that need professional judgement or knowledge of the pupils.

Do not rewrite the entire resource unless I ask you to. This review supports professional judgement and does not replace it.`
  }
];
