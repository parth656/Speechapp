(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const prompts = {
    daily: ["Tell me about one small thing that made you happy recently.", "Describe a place in your city you enjoy visiting.", "What does a good weekend look like for you?"],
    interview: ["Tell me about yourself and what you are learning.", "Describe a challenge you faced and how you handled it.", "Tell me about a project you are proud of."],
    clarity: ["Read naturally: Clear communication grows with regular practice.", "Read slowly: Every small step brings us closer to our goals.", "Try this: Fresh flowers filled the quiet room with fragrance."],
    free: ["Talk about anything on your mind today.", "Describe something you recently discovered.", "If you could learn from anyone for a day, who would it be?"]
  };
  const HISTORY_KEY = "speakeasy-india-history-v1";
  let mode = "daily", promptIndex = 0, recognition = null, recording = false, startedAt = 0, timer = null, elapsed = 0, transcript = "";
  const core = window.SpeakEasyCore;
  function safeHistory() {
    try { const value = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]"); return Array.isArray(value) ? value.filter(x => x && typeof x === "object") : []; }
    catch (_) { return []; }
  }
  function saveHistory(items) {
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, 50))); return true; }
    catch (_) { showNotice("This browser could not save progress. You can still practice, but history may not persist."); return false; }
  }
  function showNotice(message) { $("notice").textContent = message; }
  function setPrompt(nextIndex) { const list = prompts[mode]; promptIndex = ((nextIndex % list.length) + list.length) % list.length; $("prompt-text").textContent = list[promptIndex]; }
  function setTranscript(value) { transcript = value; $("transcript").textContent = value || "Your recognised words will appear here."; $("transcript-state").textContent = value ? "Transcript ready" : "Waiting"; }
  function formatTime(seconds) { return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`; }
  function startTimer() { startedAt = Date.now(); elapsed = 0; clearInterval(timer); timer = setInterval(() => { elapsed = Math.floor((Date.now() - startedAt) / 1000); $("timer").textContent = formatTime(elapsed); }, 500); }
  function stopRecording(stopEngine = true) {
    if (!recording) return;
    recording = false; clearInterval(timer); elapsed = Math.max(0, Math.floor((Date.now() - startedAt) / 1000)); $("timer").textContent = formatTime(elapsed);
    $("mic").classList.remove("recording"); $("mic").setAttribute("aria-label", "Start recording"); $("finish").disabled = true;
    $("record-title").textContent = "Practice paused"; $("record-help").textContent = "Review your transcript or add anything you missed.";
    if (stopEngine && recognition) { try { recognition.stop(); } catch (_) {} }
  }
  function startRecording() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { showNotice("Voice recognition is unavailable in this browser. Try a supported Chromium browser or type your response below."); return; }
    if (recording) return;
    try {
      recognition = new SpeechRecognition();
      recognition.lang = $("language").value; recognition.interimResults = true; recognition.continuous = true; recognition.maxAlternatives = 1;
      setTranscript("");
      recognition.onstart = () => { recording = true; $("mic").classList.add("recording"); $("mic").setAttribute("aria-label", "Recording in progress"); $("finish").disabled = false; $("record-title").textContent = "Listening…"; $("record-help").textContent = "Speak naturally. Select Finish when you are done."; startTimer(); };
      recognition.onresult = (event) => {
        let finalText = "", interim = "";
        for (let i = event.resultIndex; i < event.results.length; i++) { const result = event.results[i]; if (result.isFinal) finalText += result[0].transcript + " "; else interim += result[0].transcript; }
        if (finalText) transcript = `${transcript} ${finalText}`.trim();
        setTranscript(`${transcript} ${interim}`.trim());
      };
      recognition.onerror = (event) => {
        const messages = { "not-allowed": "Microphone permission was blocked. Allow it in browser settings or type your response.", "service-not-allowed": "Speech recognition service is blocked. You can type your response instead.", "no-speech": "No speech was detected. Try again or type your response.", "audio-capture": "No microphone was found. Check your device or type your response." };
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
    $("sessions").textContent = history.length; $("minutes").textContent = Math.round(totalSeconds / 60);
    $("total-words").textContent = history.reduce((sum, item) => sum + (Number(item.words) || 0), 0);
    const list = $("history-list"); list.replaceChildren();
    if (!history.length) { const li = document.createElement("li"); li.textContent = "No sessions yet. Your first one can be short."; list.appendChild(li); return; }
    history.slice(0, 5).forEach(item => { const li = document.createElement("li"); const date = new Date(item.date); li.textContent = `${item.mode || "Practice"} · ${Number(item.words) || 0} words · ${Number.isNaN(date.getTime()) ? "Saved session" : date.toLocaleDateString()}`; list.appendChild(li); });
  }
  function review() {
    const answer = ($("typed-answer").value || transcript).trim();
    if (!answer) { showNotice("Speak or type a response before asking for feedback."); return; }
    const result = core.analyzeTranscript(answer, elapsed);
    const modeName = ({ daily: "Everyday", interview: "Interview", clarity: "Clear speech", free: "Free talk" })[mode];
    const history = safeHistory(); history.unshift({ date: new Date().toISOString(), mode: modeName, words: result.words, seconds: elapsed }); saveHistory(history); renderHistory();
    $("feedback").hidden = false; $("word-count").textContent = result.words; $("filler-count").textContent = result.fillers; $("repeat-count").textContent = result.repeats; $("pace").textContent = result.pace === null ? "—" : result.pace;
    $("feedback-text").textContent = result.notes.join(" "); $("feedback-title").textContent = "Thanks for practicing.";
    showNotice("Feedback is based on text patterns only. It is not a diagnosis or pronunciation score.");
  }
  document.querySelectorAll(".mode").forEach(button => button.addEventListener("click", () => { mode = button.dataset.mode; document.querySelectorAll(".mode").forEach(x => x.classList.toggle("active", x === button)); setPrompt(0); }));
  $("next-prompt").addEventListener("click", () => setPrompt(promptIndex + 1));
  $("mic").addEventListener("click", startRecording); $("finish").addEventListener("click", () => stopRecording(true)); $("review").addEventListener("click", review);
  $("listen-tip").addEventListener("click", () => { if (!("speechSynthesis" in window)) { showNotice("Speech playback is not supported in this browser."); return; } window.speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance("Pauses are okay. Your accent is not a problem to fix. Focus on expressing one thought at a time."); utterance.lang = $("language").value; window.speechSynthesis.speak(utterance); });
  $("clear-history").addEventListener("click", () => { if (window.confirm("Clear the practice history saved in this browser?")) { try { localStorage.removeItem(HISTORY_KEY); } catch (_) {} renderHistory(); } });
  setPrompt(0);
  renderHistory();
})();