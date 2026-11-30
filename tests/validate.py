from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
html = (ROOT / 'index.html').read_text(encoding='utf-8')
js = (ROOT / 'app.js').read_text(encoding='utf-8')
css = (ROOT / 'styles.css').read_text(encoding='utf-8')
core = (ROOT / 'core.js').read_text(encoding='utf-8')

class Check(HTMLParser):
    def __init__(self):
        super().__init__(); self.ids = []; self.assets = []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get('id'): self.ids.append(attrs['id'])
        if tag == 'script' and attrs.get('src'): self.assets.append(attrs['src'])
        if tag == 'link' and attrs.get('rel') == 'stylesheet': self.assets.append(attrs.get('href', ''))

page = Check(); page.feed(html)
assert len(page.ids) == len(set(page.ids)), 'Duplicate IDs found'
for asset in page.assets:
    assert (ROOT / asset).is_file(), f'Missing local asset: {asset}'
for required in ['mic', 'finish', 'review', 'typed-answer', 'transcript', 'feedback', 'language', 'history-list']:
    assert required in page.ids, f'Missing UI element: {required}'
for expected in ['SpeechRecognition', 'webkitSpeechRecognition', 'localStorage', 'onresult', 'onerror', 'replaceChildren']:
    assert expected in js, f'Missing app behavior: {expected}'
for expected in ['analyzeTranscript', 'FILLERS', 'tokenize']:
    assert expected in core, f'Missing core behavior: {expected}'
assert 'not a medical' in html.lower()
assert 'max-width' in css
assert 'Hinglish' in html
print('Static validation passed: HTML IDs/assets, core UI hooks, fallback, history, language and responsive CSS.')