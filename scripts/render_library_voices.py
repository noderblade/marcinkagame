#!/usr/bin/env python3
"""Render the librarian's bilingual speech. Building the game uses the stored MP3s."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

import numpy as np
import onnxruntime as ort
from piper import PiperConfig, PiperVoice, SynthesisConfig

ROOT = Path(__file__).resolve().parents[1]
MODELS = {
    "pl": ("pl_PL-darkman-medium", "db505438a5364e8e2e0242c4324130a873ed660dfbe8d9689cef428ffb1b645f",
           "70f999f11fa8ad13d3ef779041ee93c9f38be5abdbacdfad42449712fe91c81b"),
    "en": ("en_GB-northern_english_male-medium", "57a219ae8e638873db7d18893304be5069c42868f392bb95c3ff17f0690d0689",
           "69557ed3d974463453e9b0c09dd99a7ed0e52b8b87b64b357dbeeb2540a97d47"),
}
NUMBERS = {
    "pl": "zero jeden dwa trzy cztery pięć sześć siedem osiem dziewięć".split(),
    "en": "zero one two three four five six seven eight nine".split(),
}
def script_lines(language):
    facts = json.loads((ROOT / "src/levels/library-facts.json").read_text("utf-8"))
    messages = json.loads((ROOT / "src/locales" / (language + ".json")).read_text("utf-8"))
    for value, name in enumerate(NUMBERS[language]):
        yield f"digits/{value}", name.capitalize() + "."
    for fact in facts:
        yield "facts/" + fact["id"], fact[language]
    feedback = messages["library.wrong"]
    if language == "pl":
        # Keep the hard dz in nagrodzę distinct from the soft dź in odpowiedź.
        feedback = feedback.replace("nagrodzę", "[[naɡrˈɔdzɛ]]")
    yield "wrong", feedback
    for a, left in enumerate(NUMBERS[language]):
        for b, right in enumerate(NUMBERS[language]):
            for op in ("plus", "minus"):
                if op == "minus" and b > a:
                    continue
                yield f"questions/{op}-{a}-{b}", f"{left.capitalize()} {op} {right}. {messages['library.ask']}"

def open_voice(directory, language):
    model, model_hash, config_hash = MODELS[language]
    path = directory / (model + ".onnx")
    config = directory / (model + ".onnx.json")
    for file, expected in ((path, model_hash), (config, config_hash)):
        if hashlib.sha256(file.read_bytes()).hexdigest() != expected:
            raise ValueError(f"Unexpected model file: {file}")
    ort.disable_telemetry_events()
    options = ort.SessionOptions()
    options.intra_op_num_threads = 2
    options.inter_op_num_threads = 1
    session = ort.InferenceSession(str(path), options, providers=["CPUExecutionProvider"])
    return PiperVoice(session=session, config=PiperConfig.from_dict(json.loads(config.read_text("utf-8"))))

def render(voice, words, target):
    settings = SynthesisConfig(length_scale=1.03, noise_scale=0.58, noise_w_scale=0.70)
    rate = voice.config.sample_rate
    pause = np.zeros(round(rate * 0.21), dtype=np.float32)
    segments = []
    for chunk in voice.synthesize(words, syn_config=settings):
        wave = chunk.audio_float_array
        active = np.flatnonzero(np.abs(wave) > 0.003)
        if not active.size:
            continue
        if segments:
            segments.append(pause)
        segments.append(wave[max(0, active[0] - 380):active[-1] + 760])
    if not segments:
        raise ValueError(f"No speech for {target}")
    data = np.concatenate(segments)
    active = data[np.abs(data) > 0.015]
    gain = min(0.145 / np.sqrt(np.mean(active ** 2)), 0.94 / np.max(np.abs(data)))
    target.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=target.parent) as temp:
        encoded = Path(temp) / "speech.mp3"
        subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-f", "f32le",
                        "-ar", str(rate), "-ac", "1", "-i", "pipe:0", "-map_metadata", "-1",
                        "-c:a", "libmp3lame", "-b:a", "48k", str(encoded)],
                       input=(data * gain).astype("<f4").tobytes(), check=True)
        encoded.replace(target)

def main():
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("models", type=Path)
    args.add_argument("language", choices=MODELS)
    args.add_argument("--out", type=Path, default=ROOT / "assets/audio/voice")
    args.add_argument("--skip-existing", action="store_true")
    options = args.parse_args()
    voice = open_voice(options.models, options.language)
    for key, words in script_lines(options.language):
        target = options.out / options.language / "library" / (key + ".mp3")
        if not (options.skip_existing and target.is_file()):
            render(voice, words, target)

if __name__ == "__main__":
    main()
