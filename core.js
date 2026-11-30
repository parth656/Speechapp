(function (root) {
  "use strict";
  const FILLERS = new Set(["um", "umm", "uh", "uhh", "erm", "basically", "actually"]);
  function tokenize(text) {
    return String(text || "").toLocaleLowerCase().match(/[\p{L}\p{M}\p{N}]+(?:['’][\p{L}\p{M}]+)?/gu) || [];
  }
  function analyzeTranscript(text, durationSeconds) {
    const tokens = tokenize(text);
    let fillers = 0, repeats = 0;
    for (let i = 0; i < tokens.length; i++) {
      if (FILLERS.has(tokens[i])) fillers++;
      if (i > 0 && tokens[i] === tokens[i - 1]) repeats++;
    }
    const seconds = Number(durationSeconds);
    const pace = tokens.length > 0 && Number.isFinite(seconds) && seconds > 0 ? Math.round(tokens.length * 60 / seconds) : null;
    const notes = [];
    if (!tokens.length) notes.push("Add a few words or try speaking before reviewing.");
    else if (tokens.length < 8) notes.push("Try adding one more detail to develop your thought.");
    else notes.push("You expressed a complete thought. Nice work showing up.");
    if (fillers) notes.push(`We found ${fillers} possible filler word(s). A comfortable pause may help when you are thinking.`);
    if (repeats) notes.push(`We found ${repeats} immediate repeated word pair(s). This is only a text pattern, not a stutter assessment.`);
    if (pace !== null && pace > 170) notes.push("Your estimated pace is quick. Try shorter phrases and comfortable pauses if that feels helpful.");
    if (pace !== null && pace > 0 && pace < 65 && tokens.length >= 12) notes.push("Your estimated pace is measured. Keep the rhythm that feels natural to you.");
    return { words: tokens.length, fillers, repeats, pace, notes };
  }
  const api = { tokenize, analyzeTranscript };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.SpeakEasyCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this);