# SpeakEasy India — competition submission kit

## One-line pitch
A low-friction, multilingual speaking-practice companion that helps people practise everyday conversations and interviews, then turns session patterns into a small, achievable next exercise.

## Problem
Many people want to communicate more comfortably but may not have a safe, repeatable place to practise. Generic speech tools can feel judgemental, expensive or disconnected from local language realities.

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

## Demo script (3–4 minutes)
1. Open the HTTPS app on the actual target Android phone. State the browser and device.
2. Select Everyday mode, English (India), and a 30-second goal.
3. Play the prompt, grant microphone permission, and answer naturally.
4. Finish, inspect and correct the transcript, then review the session.
5. Point out possible fillers/repeats are transcript estimates, not a stutter or accent score.
6. Show the personalised next exercise and explain which prior pattern selected it.
7. Switch to Hindi and demonstrate a short response. Report recognition quality honestly.
8. Demonstrate typed fallback with microphone permission denied or unavailable.
9. Show local progress, export JSON and clear history.
10. If the optional AI backend is deployed, press the AI coach action and distinguish generated suggestions from local adaptive suggestions. If not deployed, do not pretend it is live.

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
