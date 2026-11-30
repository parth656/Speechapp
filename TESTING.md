# Testing report and release checklist

## Automated coverage

- Node.js tests: English/Devanagari tokenization, empty input, English and Hindi filler patterns, adjacent repeats, pace boundaries, sentence metrics, actionable suggestions and adaptive-plan prioritisation.
- Python static validation: duplicate IDs, local asset references, required controls, speech-recognition and typed fallback hooks, progress export, responsive CSS and reduced-motion support.
- GitHub Actions runs JavaScript syntax checks and both automated test suites on pushes and pull requests. Deployment is gated by the same checks.

## Run locally

```bash
npm run check
npm test
```

## Manual checks on the target Android device

- [ ] Open the HTTPS site in current Chrome or Edge.
- [ ] Grant microphone permission and record an English (India) answer.
- [ ] Repeat in Hindi; note transcription errors honestly. Hinglish is best-effort.
- [ ] Hear a prompt and spoken reminder.
- [ ] Finish a recording and confirm transcript remains visible and editable.
- [ ] Deny microphone permission and confirm typed fallback works.
- [ ] Trigger no-speech, no-microphone and offline/network errors where practical.
- [ ] Try all four practice modes and each session goal.
- [ ] Review feedback and save confidence reflection.
- [ ] Refresh and confirm history persists; export JSON; clear history.
- [ ] Test on a narrow mobile viewport and with keyboard navigation.
- [ ] Check the deployed site in a private/incognito window.

## Honest test boundary

Automated tests cannot prove physical microphone access, transcription accuracy, browser-provider audio handling, or usability on every device. Do not mark the manual checks complete until a person performs them on the actual demo device.