import os
from typing import Any

import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

HF_TOKEN = os.getenv("HF_TOKEN", "")
HF_MODEL = os.getenv("HF_MODEL", "Qwen/Qwen2.5-7B-Instruct")
HF_URL = "https://router.huggingface.co/v1/chat/completions"

app = FastAPI(title="SpeakEasy Coach API", version="1.0.0")
origins = [x.strip() for x in os.getenv("ALLOWED_ORIGINS", "http://localhost:8000").split(",") if x.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_methods=["GET", "POST"], allow_headers=["Content-Type"])


class CoachRequest(BaseModel):
    transcript: str = Field(min_length=1, max_length=2500)
    language: str = Field(default="English (India)", max_length=40)
    metrics: dict[str, Any] = Field(default_factory=dict)


class CoachResponse(BaseModel):
    feedback: str
    exercise: str
    reminder: str


@app.get("/health")
async def health():
    return {"status": "ok", "model_configured": bool(HF_TOKEN), "model": HF_MODEL}


@app.post("/coach", response_model=CoachResponse)
async def coach(body: CoachRequest):
    if not HF_TOKEN:
        raise HTTPException(status_code=503, detail="AI coach is not configured. Set HF_TOKEN on the server.")
    transcript = body.transcript.strip()
    if not transcript:
        raise HTTPException(status_code=422, detail="Transcript cannot be blank.")
    metrics = {k: body.metrics.get(k) for k in ("words", "possible_fillers", "repeats", "estimated_wpm") if k in body.metrics}
    system = (
        "You are a kind speaking-practice coach. Give supportive, specific feedback in plain language. "
        "Never diagnose, infer a disorder, label a stutter, judge an accent, or claim clinical expertise. "
        "Do not score intelligence or personality. Treat transcript metrics as imperfect estimates. "
        "Do not quote the whole transcript. Return exactly three labelled lines: FEEDBACK:, EXERCISE:, REMINDER:. "
        "Each line must be concise and practical."
    )
    user = f"Language: {body.language}\nTranscript (user supplied): {transcript}\nOptional imperfect metrics: {metrics}\nGive one strength, one small improvement, one short exercise and a reassuring reminder."
    payload = {
        "model": HF_MODEL,
        "messages": [{"role": "system", "content": system}, {"role": "user", "content": user}],
        "temperature": 0.4,
        "max_tokens": 220
    }
    try:
        async with httpx.AsyncClient(timeout=45.0) as client:
            response = await client.post(HF_URL, headers={"Authorization": f"Bearer {HF_TOKEN}"}, json=payload)
        response.raise_for_status()
        data = response.json()
        content = data["choices"][0]["message"]["content"]
    except (httpx.HTTPError, KeyError, IndexError, TypeError, ValueError) as exc:
        raise HTTPException(status_code=502, detail="The configured model provider did not return a usable response.") from exc

    parts = {"FEEDBACK": "", "EXERCISE": "", "REMINDER": ""}
    active = None
    for line in str(content).splitlines():
        upper = line.strip().upper()
        matched = next((key for key in parts if upper.startswith(key + ":")), None)
        if matched:
            active = matched
            parts[active] = line.split(":", 1)[1].strip()
        elif active and line.strip():
            parts[active] += " " + line.strip()
    if not all(parts.values()):
        raise HTTPException(status_code=502, detail="The model response did not match the expected coaching format.")
    return CoachResponse(feedback=parts["FEEDBACK"], exercise=parts["EXERCISE"], reminder=parts["REMINDER"])
