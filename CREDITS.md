# Audio credits and sources

## Polish · Letter Land

The tree speaks with the Polish Tomasz voice from Wilga. The recorded clips are in `assets/audio/voice/pl/letters/`. [Wilga](https://pypi.org/project/wilga/)

Equadus (Wikimedia account Bubel) recorded the vowels O and U in 2010. The game uses the same U recording for both **U** and **Ó**. The edits trim silence, slow the recordings while preserving pitch and adjust the level. The originals and the adapted vowels are available under CC BY-SA 3.0 Unported. [Original O](https://commons.wikimedia.org/wiki/File:Pl-o.ogg) · [Original U](https://commons.wikimedia.org/wiki/File:Pl-u.ogg) · [Licence text](third_party/licenses/CC-BY-SA-3.0.txt)

## Polish · Number Lab

Magdalena Rostkowska recorded the numbers 0–18 and *równa się* for the Polish edition of GCompris in 2015. The source Ogg recordings are distributed under GPL-3.0-or-later. [GCompris Polish voices](https://github.com/KDE/gcompris-data/tree/master/voices/pl) · [GCompris voice credits](https://github.com/KDE/gcompris-data/blob/master/voices/LICENSE) · [Licence text](third_party/number-voices/COPYING)

The word *plus* comes from the Polish training split of FLEURS by Google, Conneau and colleagues (2022), sentence 856, recording `4363649888720309497.wav`, licensed under CC BY 4.0. The edit isolates the word, smooths its boundaries, resamples it and matches its level to the numbers. The full recording and sample offsets are included. [FLEURS](https://huggingface.co/datasets/google/fleurs) · [Edit boundaries](third_party/number-voices/fleurs/fragment.json) · [Licence text](third_party/number-voices/fleurs/CC-BY-4.0.txt)

The editing script and the arrangement of the number recordings are distributed under GPL-3.0-or-later. The game includes the original audio, notices and script as a downloadable archive inside the number-lab help screen. To render the clips separately, run the following optional command from the project root using Python 3 and FFmpeg with libmp3lame. [Polish credits](third_party/number-voices/AUTORZY.txt)

```sh
python3 third_party/number-voices/zloz_nagrania.py dist/voice-edit 8 5
```

## Polish · The Tree Spirit’s Garden

The questions use the Polish Gosia voice. In *Gdzie jest mniej?* the beginning is taken from the recorded *Gdzie jest więcej?* prompt. The final word comes from the human-read Gosia clip `0000000119`, from 5.412 to 5.975 seconds. The level and word boundary were adjusted for this edit. The Gosia speech dataset is distributed under CC0 1.0. [Voice model card](https://huggingface.co/rhasspy/piper-voices/blob/main/pl/pl_PL/gosia/medium/MODEL_CARD) · [Gosia speech dataset](https://github.com/OHF-Voice/voice-datasets/releases/download/v1.0.0/pl_PL-gosia.zip) · [CC0 text](third_party/licenses/CC0-1.0.txt)

## British English narration

The 67 English clips were generated with Kokoro v1.0 and are stored in `assets/audio/voice/en/`. The tree uses **George** (`bm_george`) for the 26 letter names. **Emma** (`bf_emma`) reads the ten digits, ten “plus” phrases, nineteen “equals” phrases and two garden questions. Each phrase was rendered in one take to keep its rhythm. The game plays the resulting MP3 files offline. [Model card](https://huggingface.co/hexgrad/Kokoro-82M) · [Voice catalogue](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md)

### Rendering the clips again

The ordinary game build uses the committed MP3s. To regenerate them, install NumPy, ONNX Runtime and FFmpeg with the libmp3lame encoder. Download the following files to one directory. The generator checks their SHA-256 digests before rendering.

| File | Source |
| --- | --- |
| `kokoro-v1.0.int8.onnx` | [Kokoro ONNX model-files-v1.1](https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.1/kokoro-v1.0.int8.onnx) |
| `voices-v1.0.bin` | [Voice styles from the same release](https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.1/voices-v1.0.bin) |
| `config.json` | [Kokoro v1 vocabulary](https://huggingface.co/hexgrad/Kokoro-82M/resolve/f3ff3571791e39611d31c381e3a41a3af07b4987/config.json) |

```sh
python3 scripts/render_english_voices.py /path/to/models
```

The generator supplies pronunciations directly to the neural model. It renders short names in a sentence, isolates the names using phoneme timings and normalises the recordings before encoding. It accepts `--out PATH` to render into another directory. Kokoro’s model is distributed under Apache 2.0. [Kokoro ONNX release](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.1) · [Apache 2.0 licence text](https://www.apache.org/licenses/LICENSE-2.0)

## The Tree Spirit’s Library

The librarian uses the Polish Darkman voice and a northern English male voice. Each language has ten individual digit names, 100 narrated facts, 155 complete spoken arithmetic questions and one incorrect-answer recording. The Polish training dataset is listed as CC0. The British voice is based on the Northern England speech recordings from OpenSLR 83, licensed under CC BY-SA 4.0. The English library recordings are available under that same licence. The game ships the rendered audio. [Polish model card](https://huggingface.co/rhasspy/piper-voices/blob/v1.0.0/pl/pl_PL/darkman/medium/MODEL_CARD) · [English model card](https://huggingface.co/rhasspy/piper-voices/blob/v1.0.0/en/en_GB/northern_english_male/medium/MODEL_CARD) · [OpenSLR 83 and recording credits](https://www.openslr.org/83/) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

The two voice directories in the linked Piper release contain an ONNX file and its matching ONNX JSON configuration. Download those four files into one directory. The generator verifies their SHA-256 checksums. To render the spoken assets, install Piper TTS 1.4.2, NumPy, ONNX Runtime and FFmpeg with libmp3lame, then run these commands from the project root.

```sh
python3 scripts/render_library_voices.py /path/to/models pl
python3 scripts/render_library_voices.py /path/to/models en
```

The bilingual scripts for the discoveries are in `src/levels/library-facts.json`. The librarian, the library, the boy's four poses and the ten illustrated subject plates were created for this board. *Between the Pages* is an original instrumental waltz. To render the loop from its score, run `python3 scripts/render_library_music.py` with NumPy and FFmpeg with libvorbis installed. [Science references](docs/library-science.md)
