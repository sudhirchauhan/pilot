"""Render only authored lines with espeakng-loader 0.2.4 and FFmpeg."""
import ctypes as c
import json
import subprocess
from pathlib import Path

import espeakng_loader as engine

lib = c.CDLL(engine.get_library_path())
rate = lib.espeak_Initialize(2, 0, str(Path(engine.get_data_path()).parent).encode(), 0)
assert rate > 0
audio = bytearray()


@c.CFUNCTYPE(c.c_int, c.c_void_p, c.c_int, c.c_void_p)
def receive(samples, count, events):
    """Collect signed 16-bit mono samples in synchronous mode."""
    if samples and count:
        audio.extend(c.string_at(samples, count * 2))
    return 0


lib.espeak_SetSynthCallback(receive)
lib.espeak_SetParameter(1, 145, 0)
out = Path("backend/static/speech")
out.mkdir(exist_ok=True)
for name, pair in json.loads(Path("game/content/dialogue.json").read_text()).items():
    for locale, line in zip(["en", "hi"], pair):
        audio.clear()
        assert lib.espeak_SetVoiceByName(locale.encode()) == 0
        text = line.encode()
        assert lib.espeak_Synth(text, len(text)+1, 0, 1, 0, 1, None, None) == 0
        assert len(audio) > rate
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le",
                        "-ar", str(rate), "-ac", "1", "-i", "-", "-b:a", "64k",
                        str(out / f"{locale}-{name}.mp3")], input=audio, check=True)
