/*
  AI SEND Studio: Prompt tools (the drawer on the right).
  For staff who already have a response in Copilot and want to improve it without starting again.

  Three tabs. Each tool has a unique id, a short title and the full text that is copied.
  Keep the drawer small: it is not a second prompt library.
*/
window.ASS_TOOLS = [
  {
    id: "support",
    title: "Add support",
    items: [
      { id: "add-word-bank", title: "Add a word bank",
        text: "Add a small bank of essential subject vocabulary with accessible, accurate definitions. Retain the correct subject terminology and original intellectual challenge." },
      { id: "add-visual-cues", title: "Add visual cues",
        text: "Suggest meaningful visual cues or diagrams that support understanding without giving away answers. Use visuals only where they genuinely improve access." },
      { id: "two-levels", title: "Provide two levels of scaffolding",
        text: "Create two versions of the support, one with more structure and one with less. Retain the same learning objective and intellectual challenge in both versions." },
      { id: "short-pre-teach", title: "Plan a short pre-teach",
        text: "Plan a brief pre-teaching session using the key concepts and vocabulary from this lesson. Include a concise explanation, an example and a short check for understanding. Prepare pupils to access the same main lesson as their peers." }
    ]
  },
  {
    id: "refine",
    title: "Refine",
    items: [
      { id: "clearer-shorter", title: "Make it clearer and shorter",
        text: "Remove unnecessary wording while preserving essential knowledge, meaning and subject vocabulary. Use clear, age-appropriate language and manageable sections." },
      { id: "restore-challenge", title: "Restore the challenge",
        text: "Restore the original intellectual challenge while retaining appropriate accessibility support. Do not remove the thinking pupils need to practise." },
      { id: "remove-over-scaffolding", title: "Remove unnecessary scaffolding",
        text: "Remove scaffolding that completes the thinking for pupils. Retain the minimum support needed for access and suggest where support could gradually be reduced." },
      { id: "age-appropriate", title: "Make it age-appropriate",
        text: "Make the tone, examples and presentation appropriate for pupils’ chronological age without unnecessarily increasing reading or language demands." }
    ]
  },
  {
    id: "review",
    title: "Review",
    items: [
      { id: "check-accuracy", title: "Check accuracy and assumptions",
        text: "Identify possible factual errors, unsupported assumptions and information that requires independent verification. Flag uncertainty rather than inventing information." },
      { id: "check-objective", title: "Check the learning objective",
        text: "Compare this with the original resource where available. Identify changes to the learning objective, essential vocabulary or intellectual challenge. Flag anything that may have been lost through adaptation." },
      { id: "check-bias", title: "Check for bias",
        text: "Identify stereotypes, deficit-based descriptions or assumptions about pupil capability. Suggest respectful and inclusive alternatives." },
      { id: "decisions-for-staff", title: "Identify decisions for staff",
        text: "Identify decisions that require professional judgement, knowledge of the pupils or confirmation from the class teacher. Explain why AI should not make these decisions independently." }
    ]
  }
];
