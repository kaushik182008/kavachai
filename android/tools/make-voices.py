"""Generates the bundled spoken warnings for KavachAI.

Run once at build time (not on the phone):
    python tools/make-voices.py

Outputs app/src/main/assets/voice/<lang>-<level>.mp3|wav
"""

import asyncio
import json
import os
import subprocess
import sys
import time
from pathlib import Path

from gtts import gTTS
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "app" / "src" / "main" / "assets" / "voice"
WARNINGS = json.loads((ROOT / "tools" / "warnings.json").read_text(encoding="utf-8"))

ESPEAK = Path(os.environ.get(
    "ESPEAK_NG_EXE",
    r"C:\Users\Onlym\AppData\Local\Temp\opencode\espeak\out151\eSpeak NG\espeak-ng.exe",
))

# Microsoft neural voices (natural sounding)
NEURAL = {
    "en-IN": "en-IN-NeerjaNeural",
    "hi-IN": "hi-IN-SwaraNeural",
    "bn-IN": "bn-IN-TanishaaNeural",
    "mr-IN": "mr-IN-AarohiNeural",
    "ta-IN": "ta-IN-PallaviNeural",
    "te-IN": "te-IN-ShrutiNeural",
    "gu-IN": "gu-IN-DhwaniNeural",
    "kn-IN": "kn-IN-SapnaNeural",
    "ml-IN": "ml-IN-SobhanaNeural",
    "ur-IN": "ur-IN-GulNeural",
}

# Languages Microsoft's public endpoint does not expose
GTTS = {"pa-IN": "pa"}

# eSpeak NG voice ids (robotic but genuine pronunciation, fully offline)
ESPEAK_VOICES = {"or-IN": "or", "as-IN": "as"}


async def neural(text: str, voice: str, path: Path):
    last = None
    for attempt in range(4):
        try:
            communicator = edge_tts.Communicate(text, voice, rate="-6%")
            await communicator.save(str(path))
            if path.exists() and path.stat().st_size > 4000:
                return
            last = "empty audio"
        except Exception as exc:  # network hiccups are common
            last = exc
        await asyncio.sleep(2 + attempt * 3)
    raise RuntimeError(f"edge-tts failed for {voice}: {last}")


def espeak(text: str, voice: str, path: Path):
    txt = path.with_suffix(".txt")
    txt.write_text(text, encoding="utf-8")
    env = dict(os.environ)
    env["ESPEAK_DATA_PATH"] = str(ESPEAK.parent / "espeak-ng-data")
    subprocess.run(
        [str(ESPEAK), "-v", voice, "-s", "148", "-f", str(txt), "-w", str(path)],
        check=True, env=env, capture_output=True,
    )
    txt.unlink(missing_ok=True)
    if not path.exists() or path.stat().st_size < 10000:
        raise RuntimeError(f"espeak produced no audio for {voice}")


async def main():
    OUT.mkdir(parents=True, exist_ok=True)
    only = set(sys.argv[1:])
    for code, levels in WARNINGS.items():
        if only and code not in only:
            continue
        for level in ("h", "m", "l"):
            text = levels[level]
            base = OUT / f"{code}-{level}"
            if code in NEURAL:
                path = base.with_suffix(".mp3")
                await neural(text, NEURAL[code], path)
            elif code in GTTS:
                path = base.with_suffix(".mp3")
                gTTS(text, lang=GTTS[code]).save(str(path))
            elif code in ESPEAK_VOICES:
                path = base.with_suffix(".wav")
                espeak(text, ESPEAK_VOICES[code], path)
            else:
                print(f"!! no voice configured for {code}")
                continue
            size = path.stat().st_size
            print(f"{path.name:18} {size/1024:7.1f} KB")
            time.sleep(0.4)


if __name__ == "__main__":
    asyncio.run(main())
