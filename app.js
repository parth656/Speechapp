(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const prompts = {
    daily: ["Tell me about one small thing that made you happy recently.", "Describe a place in your city you enjoy visiting.", "What does a good weekend look like for you?"],
    interview: ["Tell me about yourself and what you are learning.", "Describe a challenge you faced and how you handled it.", "Tell me about a project you are proud of."],
    clarity: ["Read naturally: Clear communication grows with regular practice.", "Read slowly: Every small step brings us closer to our goals.", "Try this: Fresh flowers filled the quiet room with fragrance."],
    free: ["Talk about anything on your mind today.", "Describe something you recently discovered.", "If you could learn from anyone for a day, who would it be?"]
  };
  const HISTORY_KEY = "speakeasy-india-history-v2";
  let mode = "daily", promptIndex = 0, recognition = null, recording = false, startedAt = 0, timer = null, elapsed = 0, transcript = "", sessionSaved = false;
  const core = window.SpeakEasyCore;
  const modeNames = { daily: "Everyday", interview: "Interview", clarity: "Clear speech", free: "Free talk" };
  function safeHistory() {
    try { const value = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]"); return Array.isArray(value) ? value.filter(x => x && typeof x === "object") : []; }
    catch (_) { return []; }
  }
  function saveHistory(items) {
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, 100))); return true; }
    catch (_) { showNotice("This browser could not save progress. You can still practice, but history may not persist."); return false; }
  }
  function showNotice(message) { $("notice").textContent = message; }
  function setPrompt(index) {
    const list = prompts[mode];
    promptIndex = ((index % list.length) + list.length) % list.length;
    $("prompt-text").textContent = list[promptIndex];
    $("prompt-number").textContent = `PROMPT ${promptIndex + 1} OF ${list.length}`;
  }
  function setTranscript(value) {
    transcript = value;
    $("transcript").textContent = value || "Your recognised words will appear here.";
    $("transcript-state").textContent = value ? "Transcript ready" : "Waiting";
  }
  function formatTime(seconds) { return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`; }
  function startTimer() {
    startedAt = Date.now(); elapsed = 0; clearInterval(timer);
    timer = setInterval(() => {
      elapsed = Math.floor((Date.now() - startedAt) / 1000);
      $("timer").textContent = formatTime(elapsed);
      const goal = Number($("goal").value) || 60;
      $("goal-progress").textContent = `${Math.min(100, Math.round(elapsed / goal * 100))}% of ${goal}s goal`;
    }, 500);
  }
  function stopRecording(stopEngine = true) {
    if (!recording) return;
    recording = false; clearInterval(timer);
    elapsed = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));
    $("timer").textContent = formatTime(elapsed);
    $("mic").classList.remove("recording"); $("mic").setAttribute("aria-label", "Start recording");
    $("finish").disabled = true; $("record-title").textContent = "Practice paused";
    $("record-help").textContent = "Review your transcript or add anything you missed.";
    if (stopEngine && recognition) { try { recognition.stop(); } catch (_) {} }
  }
  function startRecording() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { showNotice("Voice recognition is unavailable in this browser. Use a current Chrome or Edge browser, or type your response below."); return; }
    if (recording) return;
    try {
      recognition = new SpeechRecognition();
      recognition.lang = $("language").value; recognition.interimResults = true; recognition.continuous = true; recognition.maxAlternatives = 1;
      setTranscript(""); $("typed-answer").value = ""; sessionSaved = false;
      recognition.onstart = () => {
        recording = true; $("mic").classList.add("recording"); $("mic").setAttribute("aria-label", "Recording in progress");
        $("finish").disabled = false; $("record-title").textContent = "Listening…";
        $("record-help").textContent = "Speak naturally. Select Finish when you are done."; startTimer();
        showNotice("Listening. If words are missed, move to a quieter place and keep the microphone at a comfortable distance.");
      };
      recognition.onresult = event => {
        let finalText = "", interim = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          if (result.isFinal) finalText += result[0].transcript + " ";
          else interim += result[0].transcript;
        }
        if (finalText) transcript = `${transcript} ${finalText}`.trim();
        setTranscript(`${transcript} ${interim}`.trim());
      };
      recognition.onerror = event => {
        const messages = {
          "not-allowed": "Microphone permission was blocked. Allow it in browser settings or type your response.",
          "service-not-allowed": "The speech service is blocked. Type your response instead.",
          "no-speech": "No speech was detected. Try again in a quieter place or type your response.",
          "audio-capture": "No microphone was found. Check your device or type your response.",
          "network": "Speech recognition network error. Check your connection or use typed input."
        };
        showNotice(messages[event.error] || "Voice recognition had a problem. You can type your response instead.");
        stopRecording(false);
      };
      recognition.onend = () => { if (recording) stopRecording(false); };
      recognition.start();
    } catch (_) { showNotice("Could not start voice recognition. Check microphone permission or type your response."); stopRecording(false); }
  }
  function renderHistory() {
    const history = safeHistory();
    const totalSeconds = history.reduce((sum, item) => sum + (Number(item.seconds) || 0), 0);
    $("sessions").textContent = history.length;
    $("minutes").textContent = Math.round(totalSeconds / 60);
    $("total-words").textContent = history.reduce((sum, item) => sum + (Number(item.words) || 0), 0);
    const days = new Set(history.map(item => String(item.date || "").slice(0, 10)));
    $("practice-days").textContent = days.size;
    const list = $("history-list"); list.replaceChildren();
    if (!history.length) { const li = document.createElement("li"); li.textContent = "No sessions yet. Your first one can be short."; list.appendChild(li); return; }
    history.slice(0, 5).forEach(item => {
      const li = document.createElement("li"), date = new Date(item.date);
      li.textContent = `${item.mode || "Practice"} · ${Number(item.words) || 0} words · ${Number.isNaN(date.getTime()) ? "Saved session" : date.toLocaleDateString()}`;
      list.appendChild(li);
    });
  }
  function speak(text) {
    if (!("speechSynthesis" in window)) { showNotice("Speech playback is not supported in this browser."); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = $("language").value;
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  }
  function review() {
    const answer = ($("typed-answer").value || transcript).trim();
    if (!answer) { showNotice("Speak or type a response before asking for feedback."); return; }
    if (recording) stopRecording(true);
    const result = core.analyzeTranscript(answer, elapsed);
    const confidence = Number($("confidence").value);
    const item = {
      date: new Date().toISOString(), mode: modeNames[mode], words: result.words,
      seconds: elapsed, fillers: result.fillers, repeats: result.repeats,
      pace: result.pace, confidence
    };
    if (!sessionSaved) {
      const history = safeHistory(); history.unshift(item); saveHistory(history); sessionSaved = true;
    }
    renderHistory();
    $("feedback").hidden = false;
    $("word-count").textContent = result.words; $("filler-count").textContent = result.fillers;
    $("repeat-count").textContent = result.repeats; $("pace").textContent = result.pace === null ? "—" : result.pace;
    $("sentence-count").textContent = result.sentences;
    $("feedback-text").textContent = result.notes.join(" ");
    $("next-steps").replaceChildren();
    result.nextSteps.forEach(note => { const li = document.createElement("li"); li.textContent = note; $("next-steps").appendChild(li); });
    $("feedback-title").textContent = "Your practice reflection";
    $("confidence-result").textContent = `You rated your speaking confidence ${confidence}/5. This is your own reflection, not an AI score.`;
    const plan = core.createAdaptivePlan(safeHistory(), item);
    $("coach-focus").textContent = plan.focus;
    $("coach-insight").textContent = plan.insight;
    $("coach-exercise").textContent = plan.exercise;
    $("coach-target").textContent = plan.target;
    $("coach-prompt").textContent = plan.prompt;
    showNotice("Feedback uses transcript patterns only. Accent, confidence and speech disorders are not automatically judged.");
  }
  async function requestAiCoach() {
    const endpoint = window.SPEAKEASY_COACH_ENDPOINT || "";
    const answer = ($("typed-answer").value || transcript).trim();
    if (!answer) { $("ai-coach-result").textContent = "Complete a practice response first."; return; }
    if (!endpoint) { $("ai-coach-result").textContent = "Optional AI service is not configured. Your personalised rule-based plan works without sending your transcript anywhere."; return; }
    const button = $("ask-ai-coach");
    button.disabled = true; button.textContent = "Asking coach…";
    $("ai-coach-result").textContent = "Sending only the transcript text you chose to review to your configured coach service…";
    try {
      const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript: answer, language: $("language").selectedOptions[0].textContent, metrics: core.analyzeTranscript(answer, elapsed) }) });
      if (!response.ok) { const problem = await response.json().catch(() => ({})); throw new Error(problem.detail || `Coach service returned HTTP ${response.status}`); }
      const data = await response.json();
      $("ai-coach-result").textContent = `AI suggestion — ${data.feedback} Exercise: ${data.exercise} Reminder: ${data.reminder}`;
    } catch (error) { $("ai-coach-result").textContent = `AI coach unavailable: ${error.message}. Your local adaptive plan remains available.`; }
    finally { button.disabled = false; button.textContent = "Ask optional AI coach"; }
  }
  function exportHistory() {
    const data = safeHistory();
    if (!data.length) { showNotice("Complete a practice session before exporting your progress."); return; }
    const blob = new Blob([JSON.stringify({ app: "SpeakEasy India", exportedAt: new Date().toISOString(), sessions: data }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob), link = document.createElement("a");
    link.href = url; link.download = "speakeasy-progress.json"; link.click(); URL.revokeObjectURL(url);
    showNotice("Your progress export was prepared on this device.");
  }
  document.querySelectorAll(".mode").forEach(button => button.addEventListener("click", () => {
    mode = button.dataset.mode; document.querySelectorAll(".mode").forEach(x => x.classList.toggle("active", x === button)); setPrompt(0);
  }));
  $("next-prompt").addEventListener("click", () => setPrompt(promptIndex + 1));
  $("read-prompt").addEventListener("click", () => speak($("prompt-text").textContent));
  $("mic").addEventListener("click", startRecording);
  $("finish").addEventListener("click", () => stopRecording(true));
  $("review").addEventListener("click", review);\n  $("ask-ai-coach").addEventListener("click", requestAiCoach);
  $("listen-tip").addEventListener("click", () => speak("Pauses are okay. Your accent is part of your identity. Focus on expressing one thought at a time."));
  $("noise-help").addEventListener("click", () => {
    $("noise-tips").hidden = !$("noise-tips").hidden;
    $("noise-help").setAttribute("aria-expanded", String(!$("noise-tips").hidden));
  });
  $("clear-history").addEventListener("click", () => {
    if (window.confirm("Clear the practice history saved in this browser?")) {
      try { localStorage.removeItem(HISTORY_KEY); } catch (_) {}
      renderHistory(); showNotice("Your local practice history was cleared.");
    }
  });
  $("export-history").addEventListener("click", exportHistory);
  $("language").addEventListener("change", () => {
    const labels = { "en-IN": "English (India)", "hi-IN": "Hindi", "en-US": "English (US)" };
    $("language-note").textContent = `${labels[$("language").value]} selected. Hinglish recognition depends on the browser's speech service and may vary.`;
  });
  setPrompt(0); renderHistory();
})();