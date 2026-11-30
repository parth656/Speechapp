(function (root) {
  "use strict";
  const FILLERS = new Set(["um","umm","uh","uhh","erm","basically","actually","like","you know","मतलब","उम्","अ"]);
  function tokenize(text) {
    return String(text || "").toLocaleLowerCase().match(/[\p{L}\p{M}\p{N}]+(?:['’][\p{L}\p{M}]+)?/gu) || [];
  }
  function analyzeTranscript(text, durationSeconds) {
    const source = String(text || "").trim();
    const tokens = tokenize(source);
    let fillers = 0, repeats = 0;
    for (let i = 0; i < tokens.length; i++) {
      if (FILLERS.has(tokens[i])) fillers++;
      if (i > 0 && tokens[i] === tokens[i - 1]) repeats++;
    }
    const seconds = Number(durationSeconds);
    const pace = tokens.length && Number.isFinite(seconds) && seconds > 0 ? Math.round(tokens.length * 60 / seconds) : null;
    const sentences = source ? source.split(/[.!?।]+/u).map(x => x.trim()).filter(Boolean) : [];
    const averageSentenceWords = sentences.length ? Math.round(tokens.length / sentences.length * 10) / 10 : 0;
    const notes = [], nextSteps = [];
    if (!tokens.length) notes.push("Add a few words or try speaking before reviewing.");
    else if (tokens.length < 8) notes.push("You got started. Add one example or detail to develop your thought.");
    else notes.push("You shared a complete response. Notice what felt comfortable and build on it.");
    if (fillers) {
      notes.push(`We found ${fillers} possible filler word(s). This text estimate can miss context.`);
      nextSteps.push("Try replacing one filler with a relaxed silent pause.");
    } else if (tokens.length) nextSteps.push("Keep your natural rhythm; pauses are allowed.");
    if (repeats) {
      notes.push(`We found ${repeats} immediately repeated word(s). This is a transcript pattern, not a stutter assessment.`);
      nextSteps.push("Try saying the next sentence in two short thought groups.");
    }
    if (pace !== null && pace > 170) {
      notes.push("Your estimated pace is quick. Shorter phrases and comfortable pauses may help.");
      nextSteps.push("Breathe at a natural sentence boundary instead of rushing.");
    } else if (pace !== null && pace > 0 && pace < 65 && tokens.length >= 12) {
      notes.push("Your estimated pace is measured. Keep the rhythm that feels natural to you.");
    }
    if (averageSentenceWords > 24) nextSteps.push("Break one long sentence into two shorter sentences.");
    if (tokens.length >= 8 && sentences.length <= 1) nextSteps.push("Try adding a natural pause between ideas.");
    if (!nextSteps.length && tokens.length) nextSteps.push("Repeat the same prompt once and compare how it feels.");
    return { words: tokens.length, fillers, repeats, pace, sentences: sentences.length, averageSentenceWords, notes, nextSteps };
  }
  const api = { tokenize, analyzeTranscript };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.SpeakEasyCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this);