# SpeakEasy India

A lightweight, browser-based speaking-practice companion for Indian English and Hindi speakers. It offers everyday conversation, interview, clear-reading and free-speaking prompts, browser speech recognition where supported, typed fallback, transcript-based practice notes and local session history.

## Run locally

No build step, backend, API key or package install is required. Open `index.html` in a modern browser. For microphone access, use HTTPS or `http://localhost` (for example `python3 -m http.server 8000`) and open `http://localhost:8000`.

## Features

- English (India), Hindi and English (US) recognition options; Hinglish is best-effort, not guaranteed.
- Browser speech-to-text with typed-answer fallback.
- Prompt modes for everyday chat, interviews, clear reading and free talk.
- Heuristic feedback for word count, possible filler words, adjacent repeated words and estimated pace.
- Optional spoken reminder using browser text-to-speech.
- Session history stored in browser `localStorage`; no app backend.
- Responsive layout and automated Node/Python tests.

## Privacy and limitations

The app does not save microphone audio or send it to a custom backend. Browser speech recognition may process audio through the browser's configured recognition provider; check its privacy terms and obtain consent before a public demo. Local practice history remains in this browser until cleared.

Feedback is a small set of text heuristics, not a trained AI model. It does not measure confidence, detect stuttering, score phoneme-level pronunciation, or diagnose a speech condition. The filler-word and repeated-word counters can be wrong. Speaking pace is estimated from the recording timer and recognised/typed text and is not a clinical metric. Speech recognition quality depends on browser, device, language and environment.

SpeakEasy is not a medical, diagnostic or speech-therapy tool. For persistent speech concerns, consult a qualified speech-language professional.

## Tests

```bash
npm run check
npm test
```

The automated tests cover the pure text-analysis logic and static page wiring. They do not simulate a physical microphone, guarantee browser speech recognition, or validate Hindi/Hinglish transcription accuracy. See [TESTING.md](TESTING.md) for the manual device checklist.

## Deploy on GitHub Pages

In this repository, open **Settings → Pages** and select **GitHub Actions** as the source. The `pages.yml` workflow runs tests before publishing the site.