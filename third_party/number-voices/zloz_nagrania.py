"""Rebuild the Polish digit-stage recordings with Python 3 and FFmpeg."""
# SPDX-License-Identifier: GPL-3.0-or-later
from argparse import ArgumentParser
from array import array
import json
import math
from pathlib import Path
import subprocess
import sys
import wave

ROOT = Path(__file__).resolve().parent
RATE = 44100


def pcm(path, codec, filters=None):
    command = ['ffmpeg', '-nostdin', '-v', 'error', '-i', str(path)]
    if filters:
        command += ['-af', filters]
    command += ['-ar', str(RATE), '-ac', '1', '-f', codec, '-']
    result = array('f' if codec == 'f32le' else 'h')
    result.frombytes(subprocess.check_output(command))
    if sys.byteorder != 'little':
        result.byteswap()
    return result


def load_word(path, filters='atempo=1.11'):
    samples = pcm(path, 'f32le', filters)
    block = RATE // 100
    rms = []
    for start in range(0, len(samples), block):
        frame = samples[start:start+block]
        rms.append(math.sqrt(sum(v*v for v in frame)/len(frame)))
    peak = max(rms)
    spoken = [i for i, level in enumerate(rms) if level >= peak * .033]
    start = max(0, spoken[0]*block - round(RATE*.027))
    end = min(len(samples), (spoken[-1]+1)*block + round(RATE*.036))
    word = samples[start:end]
    body = [v for v in rms if v > .13*peak]
    gain = min(.185 / math.sqrt(sum(v*v for v in body)/len(body)), .87/max(map(abs, word)))
    fade = round(RATE*.006)
    return array('h', (round(32767 * gain * sample * min(1, i/fade, (len(word)-1-i)/fade))
                       for i, sample in enumerate(word)))


def silence(seconds):
    return array('h', [0])*round(RATE*seconds)


def little_endian(samples):
    if sys.byteorder == 'little':
        return samples.tobytes()
    converted = samples[:]
    converted.byteswap()
    return converted.tobytes()


def write_word(path, word):
    with wave.open(str(path), 'wb') as output:
        output.setparams((1, 2, RATE, 0, 'NONE', 'not compressed'))
        output.writeframes(little_endian(silence(.045) + word + silence(.090)))


def mp3(path, samples, title, includes_plus):
    artist = 'Magdalena Rostkowska (GCompris)'
    credits = 'Liczby i „równa się” © Magdalena Rostkowska 2015, GPL-3.0-or-later.'
    if includes_plus:
        artist += ' / FLEURS (pl_pl)'
        credits += ' „Plus” z FLEURS, CC BY 4.0. Wycięcie słowa i wyrównanie głośności.'
    command = ['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(RATE), '-ac', '1', '-i', 'pipe:0',
               '-c:a', 'libmp3lame', '-q:a', '2', '-metadata', 'title='+title, '-metadata', 'artist='+artist,
               '-metadata', 'copyright='+credits, '-metadata', 'comment=Marcinka i Drzewiec. Montaż 2026, GPL-3.0-or-later. Źródła i licencje w Laboratorium_nagrania_i_licencje.zip.', str(path)]
    subprocess.run(command, input=little_endian(samples), check=True)


def render(output, a, b):
    output.mkdir(parents=True, exist_ok=True)
    for folder in ('number', 'operator', 'addend', 'result'):
        (output/folder).mkdir(exist_ok=True)
    numbers = [load_word(ROOT/f'liczby/{n:02}.ogg') for n in range(19)]
    equals = load_word(ROOT/'znaki/rowna-sie.ogg')
    source = json.loads((ROOT/'fleurs/fragment.json').read_text(encoding='utf-8'))
    trim = f"atrim=start_sample={source['start_sample']}:end_sample={source['end_sample']},asetpts=PTS-STARTPTS"
    plus = load_word(ROOT/'fleurs'/source['file'], trim)
    for i, word in enumerate(numbers):
        write_word(output/f'number/{i}.wav', word)
    write_word(output/'operator/plus.wav', plus)
    write_word(output/'operator/rowna-sie.wav', equals)
    for i in range(10):
        spoken = silence(.025) + plus + silence(.045) + numbers[i] + silence(.040)
        mp3(output/f'addend/{i}.mp3', spoken, f'Plus {i}', True)
    for total in range(19):
        spoken = silence(.235) + equals + silence(.044) + numbers[total] + silence(.095)
        mp3(output/f'result/{total}.mp3', spoken, f'Równa się {total}', False)
    # Use precisely the three playable clips in sequence. The extra time is the wait for catch two.
    demo = pcm(output/f'number/{a}.wav', 's16le') + silence(.50)
    demo.extend(pcm(output/f'addend/{b}.mp3', 's16le'))
    demo.extend(pcm(output/f'result/{a+b}.mp3', 's16le'))
    mp3(output/'Glos_lektorki_dodawanie.mp3', demo, f'{a} + {b} = {a+b}', True)


if __name__ == '__main__':
    parser = ArgumentParser(description='Wygeneruj nagrania gry oraz próbkę dwóch kolejnych trafień.')
    parser.add_argument('output', type=Path, help='katalog wynikowy')
    parser.add_argument('a', nargs='?', type=int, default=8, choices=range(10))
    parser.add_argument('b', nargs='?', type=int, default=5, choices=range(10))
    args = parser.parse_args()
    render(args.output, args.a, args.b)
