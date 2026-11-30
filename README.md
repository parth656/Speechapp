# SpeakEasy India

A guided, browser-based voice-first speaking practice companion designed for Indian English and Hindi speakers. It supports everyday conversations, interview preparation, clear-reading prompts and free talk.

## What makes this version more complete

- **Guided practice flow:** choose a mode, hear a prompt, speak or type, then review.
- **Voice interaction:** browser speech recognition where supported, plus spoken prompt playback and spoken encouragement.
- **Language choices:** English (India), Hindi and English (US). Hinglish is best-effort and depends on browser recognition.
- **Flexible session goals:** 30 seconds, 1 minute or 2 minutes with live progress.
- **Editable transcript:** correct recognition errors or use typed practice.
- **Personal reflection:** optional self-rated confidence, clearly separated from automated analysis.
- **Adaptive practice plan:** a transparent rule-based coach analyses recent session patterns and suggests a next exercise. It is personalised, but is not a trained AI model.
- **Actionable practice notes:** possible fillers, immediate repeated words, estimated pace, sentence count and suggestions for the next attempt.
- **Noise troubleshooting:** practical microphone/environment tips and helpful error messages.
- **Progress dashboard:** saved sessions, minutes, words and practice days; export progress as JSON.
- **Privacy-conscious prototype:** app audio is not stored by this code; session metrics stay in browser local storage.

## Run locally

No build step, backend, API key or package install is required. Serve the folder over localhost for microphone permissions:

```bash
python3 -m http.server 8000
```

Open http://localhost:8000. For the hosted version, use HTTPS.

## Tests

```bash
npm run check
npm test
```

The tests cover transcript-analysis logic and static UI wiring. They do not simulate a real microphone or guarantee speech-recognition accuracy on every browser/device.

## Privacy and limitations

The app does not save raw microphone audio or send it to a custom backend. However, browser speech recognition may transmit audio to the browser's configured recognition provider; check that provider's privacy terms and get consent before public demonstrations. Local session history is stored in this browser and can be cleared or exported.

Feedback and the adaptive practice plan use transparent heuristic text analysis, not a trained AI model. It does not detect stuttering, diagnose a speech condition, judge accents, measure confidence automatically or score phoneme-level pronunciation. Confidence is self-reported by the user. Pace is an estimate and can be misleading, especially for typed answers. Hindi/Hinglish transcription varies by browser and environment.

SpeakEasy is not a medical, diagnostic or speech-therapy tool. For persistent speech concerns, consult a qualified speech-language professional.

## Deployment

The GitHub Pages workflow runs automated checks before publishing. Enable **Settings → Pages → Build and deployment → GitHub Actions** in the repository if Pages is not yet enabled.