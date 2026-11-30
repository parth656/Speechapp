# Testing report and release checklist

## Automated tests included

- Node.js built-in test runner for Unicode tokenization, empty input, filler matching, adjacent repeats, pace calculation, Hindi text and null input.
- Python standard-library static validation for duplicate HTML IDs, referenced assets, required controls, browser recognition hooks, local history, language note and responsive CSS.
- GitHub Actions runs syntax checks and both test suites on pushes and pull requests; Pages deployment workflow also gates deployment on tests.

## Run locally

```bash
npm run check
npm test
```

## Manual checks required on the actual demo device

- [ ] Open the HTTPS deployment in a supported current Chrome/Edge browser.
- [ ] Grant microphone permission and record a 10–15 second English (India) answer.
- [ ] Repeat in Hindi; note transcription errors honestly. Hinglish is best-effort.
- [ ] Finish recording and confirm transcript remains visible.
- [ ] Deny microphone permission and confirm typed fallback still works.
- [ ] Try interview, everyday, clear-reading and free-talk prompts.
- [ ] Submit typed and recognised text; inspect feedback and metrics.
- [ ] Refresh and confirm local history persists; clear it and confirm it disappears.
- [ ] Test speech reminder with browser speech synthesis enabled and disabled.
- [ ] Test a narrow mobile viewport and keyboard navigation.

## Current test boundary

Automated tests are not an end-to-end microphone/browser test. They cannot prove microphone permission, actual transcription, language accuracy, audio privacy behavior of the browser provider, or performance on every mobile device. Do not claim those checks passed until a person completes the manual checklist on the target device.