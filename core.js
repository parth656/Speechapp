(function (root) {
  "use strict";
  const FILLERS = new Set(["um","umm","uh","uhh","erm","basically","actually","you know","मतलब","उम्","अ"]);
  function tokenize(text) {
    return String(text || "").toLocaleLowerCase().match(/[\p{L}\p{M}\p{N}]+(?:['’][\p{L}\p{M}]+)?/gu) || [];
  }
  function analyzeTranscript(text, durationSeconds) {
    const source = String(text || "").trim(), tokens = tokenize(source);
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
    if (fillers) { notes.push(`We found ${fillers} possible filler word(s). This text estimate can miss context.`); nextSteps.push("Try replacing one filler with a relaxed silent pause."); }
    else if (tokens.length) nextSteps.push("Keep your natural rhythm; pauses are allowed.");
    if (repeats) { notes.push(`We found ${repeats} immediately repeated word(s). This is a transcript pattern, not a stutter assessment.`); nextSteps.push("Try saying the next sentence in two short thought groups."); }
    if (pace !== null && pace > 170) { notes.push("Your estimated pace is quick. Shorter phrases and comfortable pauses may help."); nextSteps.push("Breathe at a natural sentence boundary instead of rushing."); }
    else if (pace !== null && pace > 0 && pace < 65 && tokens.length >= 12) notes.push("Your estimated pace is measured. Keep the rhythm that feels natural to you.");
    if (averageSentenceWords > 24) nextSteps.push("Break one long sentence into two shorter sentences.");
    if (tokens.length >= 8 && sentences.length <= 1) nextSteps.push("Try adding a natural pause between ideas.");
    if (!nextSteps.length && tokens.length) nextSteps.push("Repeat the same prompt once and compare how it feels.");
    return { words: tokens.length, fillers, repeats, pace, sentences: sentences.length, averageSentenceWords, notes, nextSteps };
  }
  // Transparent, deterministic personalization. This is not a trained AI model.
  function createAdaptivePlan(history, current) {
    const sessions = (Array.isArray(history) ? history : []).slice(0, 8);
    if (current) sessions.unshift(current);
    const valid = sessions.filter(x => x && Number.isFinite(Number(x.words)));
    if (!valid.length) return { focus: "Build a baseline", insight: "Complete one short practice session to create your personal starting point.", exercise: "Answer one everyday prompt for 30 seconds, then reflect on how it felt.", target: "Complete your first session", prompt: "Tell me about something you learned recently." };
    const avgFillers = valid.reduce((s,x)=>s+(Number(x.fillers)||0),0)/valid.length;
    const avgRepeats = valid.reduce((s,x)=>s+(Number(x.repeats)||0),0)/valid.length;
    const paced = valid.filter(x=>Number(x.pace)>0).map(x=>Number(x.pace));
    const avgPace = paced.length ? paced.reduce((a,b)=>a+b,0)/paced.length : null;
    const confidence = valid.filter(x=>Number(x.confidence)>0).map(x=>Number(x.confidence));
    const avgConfidence = confidence.length ? confidence.reduce((a,b)=>a+b,0)/confidence.length : null;
    let focus="Build a steady speaking habit", insight=`You have ${valid.length} recent session(s). Keep practising and compare how each attempt feels.`, exercise="Repeat one prompt and add one clear example to support your main idea.", target="Complete one 60-second response", prompt="Describe a small challenge you handled recently.";
    if(avgFillers>=1){focus="Practise comfortable pauses";insight=`Possible filler words appeared in your recent transcripts (average ${avgFillers.toFixed(1)} per session). This is a text pattern, not a speech diagnosis.`;exercise="Say one thought, pause silently for a moment, then continue without forcing your pace.";target="Try one deliberate pause in your response";prompt="Explain how you would teach a simple skill to a friend.";}
    else if(avgRepeats>=1){focus="Organise ideas into short groups";insight=`Adjacent repeated words appeared in recent transcripts (average ${avgRepeats.toFixed(1)} per session). Recognition errors can also cause repeats; this is not a speech diagnosis.`;exercise="Plan your answer in two short thought groups. Pause naturally between them.";target="Use two short thought groups";prompt="Tell me about a project and explain it in two steps.";}
    else if(avgPace!==null && avgPace>170){focus="Find a comfortable pace";insight=`Your recent estimated speaking pace averages ${Math.round(avgPace)} words/minute. Estimates depend on transcript and recording duration.`;exercise="Try a shorter sentence, then take a comfortable breath before the next idea.";target="Use natural sentence pauses";prompt="Describe your favourite place slowly and clearly.";}
    else if(avgConfidence!==null && avgConfidence<=2.5){focus="Build confidence gradually";insight="Your self-ratings suggest that short, familiar prompts may feel more manageable.";exercise="Start with one sentence about a familiar topic, then add one detail.";target="Speak for 30 seconds about a familiar topic";prompt="Describe your morning routine.";}
    return {focus,insight,exercise,target,prompt,sessions:valid.length,averagePace:avgPace===null?null:Math.round(avgPace)};
  }
  const api = { tokenize, analyzeTranscript, createAdaptivePlan };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.SpeakEasyCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
