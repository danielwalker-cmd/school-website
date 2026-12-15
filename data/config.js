/*
  AI SEND Studio: site settings.
  Change the values below; no other file needs editing for these settings.
*/
window.ASS_CONFIG = {
  version: "1.4.0",

  // The school-approved Copilot address. Always opens in a new tab.
  copilotUrl: "https://copilot.cloud.microsoft",

  // Optional: an approved address for the full Embrace AI Charter.
  // Leave empty ("") to hide the "Read the full charter" link.
  // Only add a link to an approved destination, or to a local copy you are authorised to host.
  charterUrl: "",

  // Optional: the address of a feedback form (for example a Microsoft Form for staff).
  // Leave empty ("") to hide the "Suggest a prompt or give feedback" links.
  feedbackUrl: "https://forms.cloud.microsoft/e/nSDckCAaBd",

  // Appearances shown in Display preferences, in order.
  // The light appearance is still built in: add "light" here to offer it again.
  themes: ["dark", "buff"],
  defaultTheme: "dark",

  // How many recently copied prompts to remember on each browser (prompt ids only).
  recentLimit: 4,

  // Seconds the "Couldn't copy" error notice stays on screen. (The "Prompt copied" dialog never closes by itself.)
  toastSeconds: 8
};
