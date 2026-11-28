#!/usr/bin/env python3
"""Render Between the Pages, an original sixteen-bar waltz, with NumPy and FFmpeg."""
from pathlib import Path
import subprocess
import numpy as np

RATE = 32000
BEAT = 60 / 88
BARS = 16
length = round(BARS * 3 * BEAT * RATE)
mix = np.zeros((length, 2), dtype=np.float64)

def note(beat, pitch, beats, voice, pan):
    span = beats * BEAT
    t = np.arange(round((span + 0.65) * RATE)) / RATE
    omega = 2 * np.pi * 440 * 2 ** ((pitch - 69) / 12)
    if voice == "reed":
        phase = omega * t + 0.09 * np.sin(2 * np.pi * 4.6 * t)
        wave = np.sin(phase) + 0.18 * np.sin(3 * phase) + 0.055 * np.sin(5 * phase)
        env = (1 - np.exp(-t / 0.048)) * np.exp(-0.65 * t) * np.exp(-10 * np.maximum(0, t - span))
        level = 0.145
    else:
        bass = voice == "bass"
        wave = sum(np.sin(omega * (k + 1) * t) * strength * np.exp(-t * k * 2.2)
                   for k, strength in enumerate((1, 0.32, 0.18, 0.13, 0.05)))
        env = (1 - np.exp(-t / 0.009)) * np.exp(-t * (2.8 if bass else 4.2))
        env *= np.exp(-8 * np.maximum(0, t - span))
        level = 0.14 if bass else 0.10
    mono = level * wave * env
    for delay, gain in [(0.0, 1.0), (0.091, 0.12), (0.172, 0.068)]:
        indices = (round((beat * BEAT + delay) * RATE) + np.arange(len(t))) % length
        mix[indices, 0] += mono * gain * (1 - pan) ** 0.5
        mix[indices, 1] += mono * gain * pan ** 0.5

def main():
    chords = [(52,59,64,67),(48,55,60,64),(55,59,62,67),(50,57,62,66),
              (52,59,64,67),(45,57,60,64),(47,54,59,63),(52,59,64,67),
              (55,59,62,67),(50,57,62,66),(48,55,60,64),(47,55,59,62),
              (45,57,60,64),(48,55,60,64),(47,54,59,63),(52,55,59,64)]
    melody = [(71,74,76),(72,71,67),(67,69,71),(74,0,69),
              (71,76,79),(76,72,69),(71,75,78),(76,0,71),
              (79,78,74),(78,74,69),(76,79,76),(74,71,67),
              (72,76,81),(79,76,72),(78,75,71),(76,0,0)]
    for bar, (chord, phrase) in enumerate(zip(chords, melody)):
        start = bar * 3
        note(start, chord[0] - 12, 1.25, "bass", 0.42)
        for when, index in [(0.50,1),(1.04,2),(1.51,3),(2.03,2),(2.52,1)]:
            note(start + when, chord[index], 0.75, "lute", 0.66)
        for i, pitch in enumerate(phrase):
            if pitch:
                hold = 1
                while i + hold < len(phrase) and not phrase[i + hold]:
                    hold += 1
                note(start + i + 0.025, pitch, hold * 0.87, "reed", 0.39)
    dest = Path(__file__).resolve().parents[1] / "assets/audio/music/library.ogg"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(RATE),
                    "-ac", "2", "-i", "pipe:0", "-map_metadata", "-1", "-c:a", "libvorbis",
                    "-q:a", "4", str(dest)], input=mix.astype("<f4").tobytes(), check=True)

if __name__ == "__main__":
    main()
