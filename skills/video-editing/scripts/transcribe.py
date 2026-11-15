"""Речь в текст с таймкодом для каждого слова (OpenAI Whisper, работает локально).
Часть сборки City Lens для монтажа в Claude Code.

Пишет список слов, который HyperFrames импортирует напрямую:
    [{"text": "Привет", "start": 0.0, "end": 0.48}, ...]

Запуск:
    <python> scripts/transcribe.py <audio_or_video> [--model small] [--language ru]
        [--prompt "Claude Code"] [--out transcript.json]
Потом, внутри проекта HyperFrames:
    npx hyperframes transcribe transcript.json

Модели: tiny, base, small (по умолчанию, золотая середина), medium,
large-v3 (самая точная, медленная на процессоре).
Модель скачивается один раз при первом запуске, дальше работает без интернета.
"""

import argparse
import json
import sys

import whisper

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

ap = argparse.ArgumentParser()
ap.add_argument("media")
ap.add_argument("--model", default="small")
ap.add_argument(
    "--language", default=None, help="например ru, en, es; пусто = определить"
)
ap.add_argument("--out", default="transcript.json")
ap.add_argument(
    "--prompt",
    default=None,
    help='имена для точного написания, например "Claude Code, HyperFrames"',
)
a = ap.parse_args()

model = whisper.load_model(a.model)
result = model.transcribe(
    a.media,
    word_timestamps=True,
    language=a.language,
    initial_prompt=a.prompt,
    fp16=False,
)
words = [
    {
        "text": w["word"].strip(),
        "start": round(float(w["start"]), 3),
        "end": round(float(w["end"]), 3),
    }
    for seg in result["segments"]
    for w in seg.get("words", [])
    if w["word"].strip()
]
with open(a.out, "w", encoding="utf-8") as f:
    json.dump(words, f, ensure_ascii=False, indent=1)
print(f"{len(words)} words -> {a.out}")
print(result["text"].strip()[:300])
