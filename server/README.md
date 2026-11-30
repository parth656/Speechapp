# Optional AI coach API

This optional backend adds generated coaching feedback using Hugging Face Inference Providers. The static GitHub Pages app remains fully usable without it and falls back to its transparent adaptive practice plan.

## Run locally

```bash
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\\Scripts\\activate
pip install -r requirements.txt
export HF_TOKEN="your Hugging Face fine-grained token"
export HF_MODEL="Qwen/Qwen2.5-7B-Instruct"
export ALLOWED_ORIGINS="http://localhost:8000"
uvicorn app:app --host 0.0.0.0 --port 8001
```

Set `window.SPEAKEASY_COACH_ENDPOINT = "http://localhost:8001/coach"` in `coach-config.js` for local development. Never put HF_TOKEN in browser code, Git, or the Pages repository. Configure it as a server-side secret only.

The configured model must be available through the user's Hugging Face Inference Providers account. Provider availability, free credits, model access, latency and rate limits can change; this is not guaranteed to be free or always available. Check current Hugging Face account/provider terms before a public demo.

## API

- `GET /health`: readiness and model configuration (never returns the token).
- `POST /coach`: accepts transcript text, language and optional transcript metrics; returns feedback, exercise and reminder.
- Audio is never accepted by this endpoint. Only text the user chooses to submit is sent.
- Requests are size-limited and the server does not persist transcripts.
- Configure exact allowed frontend origins with `ALLOWED_ORIGINS` before deployment.

This service is a general practice aid, not speech-language pathology, diagnosis or clinical assessment. Model output may be wrong; show it as suggestions, not facts.
