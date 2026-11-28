#!/usr/bin/env python3
"""Render the bundled British English speech clips with Kokoro v1.0 and FFmpeg."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess

import numpy as np
import onnxruntime as ort

ROOT = Path(__file__).resolve().parents[1]
FILES = {
    "kokoro-v1.0.int8.onnx": "ae315a79b623f244700e4afb9246c46a26066782e049ba174bf3ba433970ee9c",
    "voices-v1.0.bin": "bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d",
    "config.json": "5abb01e2403b072bf03d04fde160443e209d7a0dad49a423be15196b9b43c17f",
}
# Kokoro's English phoneme notation. Q is the British GOAT vowel; Z is 'zed'.
LETTERS = (
    "ˈA bˈiː sˈiː dˈiː ˈiː ˈɛf ʤˈiː ˈAʧ ˈI ʤˈA kˈA ˈɛl ˈɛm ˈɛn "
    "ˈQ pˈiː kjˈuː ˈɑː ˈɛs tˈiː jˈuː vˈiː dˈʌbᵊljuː ˈɛks wˈI zˈɛd"
).split()
NUMBERS = (
    "zˈɪəɹQ wˈʌn tˈuː θɹˈiː fˈɔː fˈIv sˈɪks sˈɛvᵊn ˈAt nˈIn tˈɛn "
    "ɪlˈɛvᵊn twˈɛlv θˌɜːtˈiːn fˌɔːtˈiːn fˌɪftˈiːn sˌɪkstˈiːn sˌɛvəntˈiːn ˌAtˈiːn"
).split()


def lines():
    for code, name in zip("abcdefghijklmnopqrstuvwxyz", LETTERS):
        yield f"letters/{code}", "bm_george", name + "."
    for n, name in enumerate(NUMBERS):
        if n < 10:
            yield f"numbers/{n}", "bf_emma", name + "."
            yield f"addition/plus-{n}", "bf_emma", "plˌʌs " + name + "."
        yield f"addition/equals-{n}", "bf_emma", "ˈiːkwəlz " + name + "."
    for key, word in [("more", "mˈɔː"), ("less", "fjˈuːə")]:
        yield f"garden/{key}", "bf_emma", "wɪʧ bˈɒks hæz " + word + "?"


def encode(samples, path):
    # Keep consonant releases and a short breath between two queued phrases.
    voiced = np.flatnonzero(np.abs(samples) > 0.0025)
    if not voiced.size:
        raise ValueError(f"Silent clip: {path}")
    clip = samples[max(0, voiced[0] - 960):voiced[-1] + 1921].copy()
    active = clip[np.abs(clip) > 0.012]
    gain = min(0.13 / np.sqrt(np.mean(active ** 2)), 0.89 / np.max(np.abs(clip)))
    clip *= gain
    ramp = np.linspace(0, 1, min(120, len(clip) // 2), dtype=np.float32)
    clip[:len(ramp)] *= ramp
    clip[-len(ramp):] *= ramp[::-1]
    path.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", "24000",
                    "-ac", "1", "-i", "pipe:0", "-map_metadata", "-1", "-c:a", "libmp3lame",
                    "-b:a", "80k", str(path)], input=clip.astype("<f4").tobytes(), check=True)


def render_line(session, vocab, style, phonemes, prefix):
    # Isolated vowels need speech context to sound like letter and number names.
    # Keep only the requested word, using the model's per-phoneme timing.
    ids = [vocab[p] for p in prefix + phonemes]
    audio, durations = session.run(None, {
        "input_ids": np.array([[0, *ids, 0]], dtype=np.int64),
        "style": style[len(ids) - 1],
        "speed": np.array([0.94], dtype=np.float32),
    })
    audio = audio.ravel()
    if not prefix:
        return audio
    edges = np.concatenate(([0], np.cumsum(durations.ravel())))
    edges = edges * (audio.size / edges[-1])
    # The token sequence starts with a padding token. Split the space before the word.
    first = len(prefix) + 1
    return audio[round((edges[first - 1] + edges[first]) / 2):]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("models", type=Path, help="directory containing the three files listed in CREDITS.md")
    parser.add_argument("--out", type=Path, default=ROOT / "assets/audio/voice/en")
    args = parser.parse_args()
    for name, expected in FILES.items():
        if hashlib.sha256((args.models / name).read_bytes()).hexdigest() != expected:
            parser.error(f"Model file checksum differs: {name}")
    vocab = json.loads((args.models / "config.json").read_text(encoding="utf-8"))["vocab"]
    ort.disable_telemetry_events()
    options = ort.SessionOptions()
    options.intra_op_num_threads = 2
    options.inter_op_num_threads = 1
    session = ort.InferenceSession(str(args.models / "kokoro-v1.0.int8.onnx"), options,
                                   providers=["CPUExecutionProvider"])
    with np.load(args.models / "voices-v1.0.bin") as voices:
        styles = {name: voices[name] for name in ("bm_george", "bf_emma")}
        for filename, voice, phonemes in lines():
            prefix = ""
            if filename.startswith("numbers/"):
                prefix = "ðə nˈʌmbəɹ ɪz "
            elif filename == "letters/n":
                # A different carrier keeps the final consonant of N distinct from M.
                prefix = "wiː spˈɛl "
            elif filename.startswith("letters/"):
                prefix = "ðə lˈɛtəɹ ɪz "
            samples = render_line(session, vocab, styles[voice], phonemes, prefix)
            encode(samples, args.out / (filename + ".mp3"))


if __name__ == "__main__":
    main()
