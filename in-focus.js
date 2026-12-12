/*
  AI SEND Studio: "In focus" (disabled at launch).

  A small, manually curated collection linked to a current priority: a learning walk focus,
  a teaching and learning priority, a SEND priority, staff development or an emerging
  classroom need. Prompts are chosen by staff, not ranked by usage.

  The section links to the existing library cards; it never duplicates prompt content.
  It stays hidden unless enabled is true AND promptIds contains at least one valid id.

  Example:
    enabled: true,
    label: "Learning walk focus",
    title: "Checking for understanding",
    description: "This half term we are looking for quick, whole-class checks before moving on.",
    promptIds: ["mini-whiteboard-questions", "thinking-aloud-modelling"]
*/
window.ASS_IN_FOCUS = {
  enabled: false,
  label: "",
  title: "",
  description: "",
  promptIds: []
};
