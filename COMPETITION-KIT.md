# SpeakEasy India — competition submission kit

## One-line pitch
A low-friction, multilingual speaking-practice companion that helps people practise everyday conversations and interviews, then turns session patterns into a small, achievable next exercise.

## Problem
Many people want to communicate more comfortably but may not have a safe, repeatable place to practise. Generic speech tools can feel judgemental, expensive or disconnected from local language realities.

## Intended users
- Students and early-career job seekers who want a low-pressure place to rehearse everyday conversations and interview answers.
- People who prefer practising in Hindi or Indian English before using English in work or study settings.
- Self-directed learners who want short, repeatable exercises and a simple record of their own practice.

This prototype is not intended to replace speech-language professionals or to assess a medical speech condition.

## Proposed solution
- Prompt-led speaking practice in English (India), Hindi and English (US), with best-effort Hinglish support dependent on the browser.
- Voice input with editable transcript and typed fallback.
- Transparent transcript metrics and self-reflection.
- A personalised, rule-based next-practice plan that adapts to recent patterns.
- Optional AI coach backend using a server-side Hugging Face Inference Providers token; the static app works without it.

## Differentiation to demonstrate
1. Designed around Indian English and Hindi use cases, with explicit Hinglish limitations rather than false promises.
2. Non-judgemental practice: accent is not graded and confidence is self-reported.
3. Adaptive loop: each completed session influences the next suggested exercise.
4. Progressive deployment: no backend is needed for core practice; optional model service can be added separately.
5. Privacy boundary is explicit: the app does not save raw audio; browser recognition may use its own provider; optional AI sends only submitted transcript text.

## Dependencies
- **Core web app:** modern browser with JavaScript; browser SpeechRecognition and speechSynthesis support are needed for voice input/output. Typed practice remains available if microphone recognition is unavailable.
- **Static hosting:** GitHub Pages or any static web host over HTTPS for microphone permissions.
- **Docker option:** Docker Engine with Docker Compose; Nginx serves the static frontend on port 8080.
- **Optional AI coach only:** Python 3.10+, FastAPI, Uvicorn, HTTPX, a Hugging Face Inference Providers-compatible model and a server-side `HF_TOKEN`. This backend is not required for core practice and is not configured in the public frontend by default.
- **No required paid service for core practice:** no application API key is required for the local rule-based coach; browser speech recognition is controlled by the browser/provider and may have its own data practices.

## Launch plan
1. **Prototype release:** publish the static app and Docker setup; keep the core experience usable without accounts or secrets.
2. **Small usability pilot:** invite consenting adult testers across English (India), Hindi and Hinglish; test multiple phones/browsers and quiet/noisy environments; record task completion and transcription limitations without collecting unnecessary identifiers.
3. **Improve from evidence:** fix accessibility, fallback and language issues based on observed failures; publish sample size, method and limitations rather than unsupported accuracy claims.
4. **Optional AI service:** only after privacy review, configure the backend with a server-side token, HTTPS and strict CORS; keep the core app functional if the provider is unavailable.
5. **Wider launch:** publish a privacy notice, support/contact route, transparent limitations and a versioned release; monitor failures and revise based on feedback.

## Architecture
```mermaid
flowchart TD
  U[User on mobile browser] --> P[Practice prompts and voice / typed input]
  P --> SR[Browser speech recognition]
  SR --> T[Editable transcript]
  T --> A[Local transcript analysis]
  A --> H[Local session history]
  H --> R[Adaptive practice planner]
  R --> N[Next exercise and prompt]
  T -. optional user action .-> API[Optional FastAPI coach]
  API --> HF[Hugging Face Inference Providers]
  HF --> F[Generated coaching suggestions]
  F --> U
```

## Demo script (maximum 3 minutes)
- **0:00–0:15 — Intro:** Open the live HTTPS app on the actual phone. State the device/browser and the problem it addresses.
- **0:15–0:40 — Setup:** Select Everyday mode, English (India), and a 30-second goal. Play the prompt.
- **0:40–1:20 — Voice practice:** Record a short natural answer, finish, and show the editable transcript.
- **1:20–1:50 — Review:** Review possible fillers/repeats and pace estimates. Explicitly say these are transcript heuristics, not a stutter, accent or clinical score.
- **1:50–2:20 — Adaptive loop:** Show the personalised next exercise and explain how the previous session pattern influenced it.
- **2:20–2:40 — Inclusion/fallback:** Briefly show Hindi language selection and typed fallback. Do not claim recognition accuracy you have not measured.
- **2:40–3:00 — Close:** Show local progress/export and state the privacy boundary and current limitations. Mention the optional AI coach only if it is deployed and tested; otherwise say the core coach is rule-based.

## What to say about AI
The built-in coach is deterministic and explainable, not a trained AI model. The optional FastAPI endpoint can call a configured Hugging Face model using a server-side token. Until the endpoint is deployed, configured and tested on the demo device, describe AI integration as optional/in progress, not a live product capability.

## Limitations to disclose
- Browser speech recognition support and accuracy vary by browser, device, language and network.
- Hinglish is best-effort; code-switching quality has not been benchmarked.
- Transcript metrics can be wrong when recognition is wrong.
- The app does not detect or diagnose stuttering, cluttering or any speech condition.
- No phoneme-level pronunciation assessment is currently implemented.
- The optional LLM may hallucinate and must not be treated as a clinical authority.
- Browser speech recognition may transmit audio to the configured browser provider.

## Submission checklist
- [ ] Confirm the competition rules allow this project and the chosen external services.
- [ ] Deploy latest GitHub Pages commit and test the exact URL on Android.
- [ ] Deploy optional AI backend with HTTPS, server-side secret and restricted CORS (or disable AI claims).
- [ ] Run automated tests on the final commit.
- [ ] Complete all manual checks in TESTING.md.
- [ ] Record an uninterrupted demo and capture screenshots from the actual running app.
- [ ] Add a short privacy notice and obtain consent from anyone whose voice is recorded/transcribed.
- [ ] Include real evaluation results, including failures; do not invent accuracy or impact numbers.
- [ ] Verify repository, demo and presentation links are public and accessible to judges.

## Evaluation protocol
Recruit consenting adult testers with varied first languages and device/browser combinations. Do not collect names or unnecessary identifiers. Test at least:
- English (India), Hindi, and Hinglish code-switching separately.
- Quiet and moderately noisy environments.
- Built-in phone microphone and wired/Bluetooth headset if available.
- Voice input, typed fallback, denied permissions and network failure.
- Prompt playback, history persistence, export and deletion.

For each test, record: language, browser/device class, environment, reference transcript (only with consent), recognised transcript, word error rate where a reference transcript is available, task completion, time to finish, fallback use, and a 1–5 user-rated ease-of-use score. Report sample size and limitations. Never claim clinical efficacy from this usability test.

## Suggested success metrics
- Task completion rate = completed test tasks / attempted tasks.
- Word error rate = (substitutions + deletions + insertions) / reference words.
- Fallback success rate = successful typed sessions / typed fallback attempts.
- Repeat-use rate = testers who voluntarily return for a second session / testers who completed first session.
- User-reported ease = median of the 1–5 ease-of-use ratings.

No result values are pre-filled because no human evaluation has been conducted yet.
