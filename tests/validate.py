from html.parser import HTMLParser
from pathlib import Path
import py_compile

ROOT = Path(__file__).resolve().parents[1]
html = (ROOT / "index.html").read_text(encoding="utf-8")
js = (ROOT / "app.js").read_text(encoding="utf-8")
css = (ROOT / "styles.css").read_text(encoding="utf-8")
core = (ROOT / "core.js").read_text(encoding="utf-8")
server = (ROOT / "server" / "app.py").read_text(encoding="utf-8")

class Check(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.assets = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get("id"):
            self.ids.append(attrs["id"])
        if tag == "script" and attrs.get("src"):
            self.assets.append(attrs["src"])
        if tag == "link" and attrs.get("rel") == "stylesheet":
            self.assets.append(attrs.get("href", ""))

page = Check()
page.feed(html)
assert len(page.ids) == len(set(page.ids)), "Duplicate IDs found"
for asset in page.assets:
    assert (ROOT / asset).is_file(), f"Missing local asset: {asset}"

required_ids = [
    "mic", "finish", "review", "typed-answer", "transcript", "feedback",
    "language", "goal", "confidence", "history-list", "read-prompt",
    "noise-help", "noise-tips", "export-history", "next-steps", "practice-days",
    "coach-focus", "coach-insight", "coach-exercise", "coach-target",
    "coach-prompt", "ask-ai-coach", "ai-coach-result"
]
for item in required_ids:
    assert item in page.ids, f"Missing UI element: {item}"

for expected in [
    "SpeechRecognition", "webkitSpeechRecognition", "localStorage", "onresult",
    "onerror", "replaceChildren", "speechSynthesis", "createObjectURL",
    "network", "SPEAKEASY_COACH_ENDPOINT", "fetch(endpoint"
]:
    assert expected in js, f"Missing app behavior: {expected}"

for expected in [
    "analyzeTranscript", "FILLERS", "tokenize", "nextSteps",
    "averageSentenceWords", "createAdaptivePlan"
]:
    assert expected in core, f"Missing core behavior: {expected}"

assert "not a medical" in html.lower()
assert "Hinglish" in html
assert "coach-config.js" in html
assert "max-width" in css
assert "prefers-reduced-motion" in css
assert "HF_TOKEN" in server
assert "router.huggingface.co" in server
py_compile.compile(str(ROOT / "server" / "app.py"), doraise=True)
assert (ROOT / "server" / "requirements.txt").is_file()

print("Static validation passed: UI wiring, unique IDs, local assets, speech fallback, adaptive plan, optional AI endpoint, backend syntax and responsive styles.")
