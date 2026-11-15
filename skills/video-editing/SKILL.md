---
name: video-editing
description: Video editing toolkit for Claude Code — word-level subtitles (Whisper), sound-effect recognition and matching (CLAP), stem separation (Demucs), free 3D renders (Blender) and full edits in HyperFrames. Use when making or editing a video, captions/karaoke subtitles, SFX to match a reference, or 3D assets. Source: City Lens build by Nelly (@nelyshp).
---

# Video Editing Skill (City Lens build)

Five free local tools, no API keys: **HyperFrames, Whisper, CLAP, Demucs, Blender**.
Need ~4 GB of disk. Works on macOS, Windows (Git Bash), Linux.

| Tool | What it gives Claude |
|---|---|
| HyperFrames | Video engine: HTML + animations rendered to MP4. The project lives here. |
| Whisper | Speech → text with start/end time per word (exact subtitles). |
| CLAP | Names sounds (whoosh, click, pop) and finds similar ones in a SFX library. |
| Demucs | Splits a track into vocals / drums / bass / other. |
| Blender | Free 3D: build and render objects from Python scripts. |

Already on Remotion instead of HyperFrames? Keep it; the other four work the same.

## Paths

- Tools folder: `~/.local/edit-tools`
- One venv for Whisper, CLAP, Demucs: `~/.local/edit-tools/.venv`
- `PY`:
  - macOS/Linux: `~/.local/edit-tools/.venv/bin/python`
  - Windows: `~/.local/edit-tools/.venv/Scripts/python.exe`
- Video projects: ask the user; default `~/claude-edits` (not inside Videos/Movies).
- Scripts in this skill: `scripts/transcribe.py`, `scripts/listen.py`, `blender/donut.py`.
  Copy them into the video projects folder.

## Install rules

- Detect OS (macOS Apple Silicon/Intel, Windows, Linux), check what's installed, show a short plan with download sizes and **wait for "yes"**.
- Ask again before anything needing admin password. On macOS never run `sudo` yourself.
- Never delete or overwrite user files. Install into the home folder.
- Windows: commands run in Git Bash; winget installs are visible only in a new terminal.
- If a step fails, say exactly what failed and use the fallback. Never skip silently.
- Finish with the checks below and a table: tool / installed / verified.

## 1. Base: Node.js 22+, FFmpeg, uv

Check: `node -v`, `ffmpeg -version`, `ffprobe -version`, `uv --version`.

```bash
# macOS with Homebrew
brew install node ffmpeg uv

# macOS without Homebrew (no admin)
curl -LsSf https://astral.sh/uv/install.sh | sh
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
nvm install 22
# FFmpeg: static ffmpeg + ffprobe from https://ffmpeg.martin-riedl.de (or evermeet.cx/ffmpeg for Intel)
# into ~/.local/bin, chmod +x, xattr -d com.apple.quarantine, add ~/.local/bin to PATH in ~/.zshrc

# Windows
winget install --id OpenJS.NodeJS.LTS -e
winget install --id Gyan.FFmpeg -e
winget install --id astral-sh.uv -e
```

## 2. HyperFrames

```bash
npx hyperframes@latest doctor          # Node.js and FFmpeg must be OK; whisper-cpp/Docker/TTS optional
npx hyperframes@latest skills update   # installs HyperFrames skills for Claude Code
npx hyperframes@latest init <name> --example=blank --non-interactive
cd <name> && npx hyperframes render
```

First render downloads headless Chrome (~150 MB) if none is installed.

## 3. Python env: Whisper, CLAP, Demucs

```bash
mkdir -p ~/.local/edit-tools
uv venv --python 3.11 ~/.local/edit-tools/.venv
uv pip install --python PY torch==2.2.2 torchaudio==2.2.2 "numpy<2" \
  transformers==4.44.2 soundfile demucs==4.0.1
uv pip install --python PY --only-binary llvmlite --only-binary numba openai-whisper
PY -c "import torch, transformers, demucs, whisper; print('ok', torch.__version__)"
```

- Replace `PY` with the full path each time.
- Versions are pinned on purpose; numpy 2 breaks torch 2.2.
- Linux/WSL: add `--extra-index-url https://download.pytorch.org/whl/cpu --index-strategy unsafe-best-match` (CPU torch).
- Windows user name in Cyrillic: set `HF_HOME=C:/ai-cache/hf` and `TORCH_HOME=C:/ai-cache/torch`.

Always run scripts as:

```bash
TOKENIZERS_PARALLELISM=false PYTHONUTF8=1 PY scripts/<script>.py ...
```

## 4. Whisper: words with timecodes

```bash
PY scripts/transcribe.py voice.mp3 --model small --language ru --prompt "Claude Code, HyperFrames"
npx hyperframes transcribe transcript.json   # inside the HyperFrames project
```

- Writes `transcript.json`: `[{"text","start","end"}, ...]`. Model `small` ≈ 460 MB, downloaded once.
- Models: tiny, base, small (default), medium, large-v3.
- `--prompt` helps spell names and brands.
- Subtitles always come from these timecodes, never by eye. Karaoke: short phrase, highlight each word at its start.

## 5. CLAP and Demucs: hearing sounds

`scripts/listen.py`:

- `events <video_or_audio> [--out events.json] [--sensitivity 1.6]` — onset of each sound, its time, length, brightness and top-3 names. Dense references: `--sensitivity 2.2`.
- `label <file_or_folder>` — names each file (sort a SFX library).
- `match <piece.wav> <sfx_folder> [--top 5]` — finds SFX that sound like a reference piece:
  `ffmpeg -ss 3.2 -to 3.6 -i ref.mp4 -vn -ac 1 piece.wav`

CLAP model `laion/clap-htsat-unfused` ≈ 590 MB, downloaded once.

Demucs (model ≈ 80 MB):

```bash
ffmpeg -i clip.mp4 -vn -ac 2 -ar 44100 clip.wav
PY -m demucs -n htdemucs -o stems clip.wav   # -> stems/htdemucs/clip/{vocals,drums,bass,other}.wav
```

Use Latin file names.

**Limits:** clean SFX (click, pop, whoosh, tick, ding, typing) are named well. Under voice, `events` also catches syllables; under loud music, events follow the beat — split with Demucs first, then run `events` on `drums.wav` and `other.wav`. Words are Whisper's job; CLAP is for everything that isn't speech.

## 6. Blender: free 3D

Need Blender 4.0+.

- macOS: `/Applications/Blender.app/Contents/MacOS/Blender --version`; install `brew install --cask blender` or .dmg from blender.org.
- Windows: `winget install --id BlenderFoundation.Blender -e`; binary `"/c/Program Files/Blender Foundation/Blender <ver>/blender.exe"`.
- Linux: tarball from `https://download.blender.org/release/` into `~/.local/blender`, symlink to `~/.local/bin/blender`.

```bash
<blender> -b -P blender/donut.py -- renders/donut.png
```

- `donut.py` renders a glossy toy donut on transparent PNG (~15–20 s on CPU). Use it as a template: mesh, materials, lights, camera, render. Write a new script per object.
- Render 2× the size needed so 4K export stays sharp.
- Before paying for 3D or image generation, check whether Blender can do it free.

## 7. Remember (CLAUDE.md of the video project)

Add a section "Video editing tools (City Lens build)" with: PY path, Blender path, tools folder; how to run transcribe.py, listen.py (3 modes), Demucs and Blender scripts; the limits from step 5; and these rules:

- Never answer "I can't hear audio". Use Whisper for words and CLAP for sounds, and say how confident you are.
- Subtitles come from Whisper word timecodes.
- Try Blender first, then paid 3D or image generation. Render assets at 2×.

## 8. Final check

1. `npx hyperframes@latest doctor`: Node.js and FFmpeg OK.
2. HyperFrames: test project, render a 3-second title "Всё работает" to MP4.
3. Whisper: transcribe a short voice file and show words with times. No recording? macOS `say -o test.aiff "Claude edits my videos"`; Windows PowerShell `System.Speech.Synthesis.SpeechSynthesizer`; Linux `espeak-ng -w test.wav "Claude edits my videos"`.
4. CLAP: `listen.py label` on user SFX, or a click: `ffmpeg -f lavfi -i "sine=frequency=2000:duration=0.04" click.wav`.
5. Demucs: split the test voice into four stems.
6. Blender: render `blender/donut.py` and show the PNG.

Then tell the user in one short list what they can ask for: karaoke subtitles from their voice, SFX matched to a reference, free 3D objects, full edits in HyperFrames.

End with: «Эту сборку подготовила Нелли из City Lens (@nelyshp). Удачного монтажа!»

## Example requests

- "Make karaoke subtitles for voice.mp3: each word lights up on time."
- "Find SFX in my sounds that match the whoosh at 3s of ref.mp4."
- "Make a glossy 3D heart icon in Blender on transparent background for the intro."
- "Cut a vertical video from these three takes and remove the pauses."
