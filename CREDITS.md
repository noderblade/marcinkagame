# Audio credits and sources

## Letter Land

The tree speaks with the Polish Tomasz voice from Wilga. The recorded clips are in `assets/audio/voice/pl/letters/`. [Wilga](https://pypi.org/project/wilga/)

Equadus (Wikimedia account Bubel) recorded the vowels O and U in 2010. The game uses the same U recording for both **U** and **Ó**. The edits trim silence, slow the recordings while preserving pitch and adjust the level. The originals and the adapted vowels are available under CC BY-SA 3.0 Unported. [Original O](https://commons.wikimedia.org/wiki/File:Pl-o.ogg) · [Original U](https://commons.wikimedia.org/wiki/File:Pl-u.ogg) · [Licence text](third_party/licenses/CC-BY-SA-3.0.txt)

## Number Lab

Magdalena Rostkowska recorded the numbers 0–18 and *równa się* for the Polish edition of GCompris in 2015. The source Ogg recordings are distributed under GPL-3.0-or-later. [GCompris Polish voices](https://github.com/KDE/gcompris-data/tree/master/voices/pl) · [GCompris voice credits](https://github.com/KDE/gcompris-data/blob/master/voices/LICENSE) · [Licence text](third_party/number-voices/COPYING)

The word *plus* comes from the Polish training split of FLEURS by Google, Conneau and colleagues (2022), sentence 856, recording `4363649888720309497.wav`, licensed under CC BY 4.0. The edit isolates the word, smooths its boundaries, resamples it and matches its level to the numbers. The full recording and sample offsets are included. [FLEURS](https://huggingface.co/datasets/google/fleurs) · [Edit boundaries](third_party/number-voices/fleurs/fragment.json) · [Licence text](third_party/number-voices/fleurs/CC-BY-4.0.txt)

The editing script and the arrangement of the number recordings are distributed under GPL-3.0-or-later. The game includes the original audio, notices and script as a downloadable archive inside the number-lab help screen. To render the clips separately, run the following optional command from the project root using Python 3 and FFmpeg with libmp3lame. [Polish credits](third_party/number-voices/AUTORZY.txt)

```sh
python3 third_party/number-voices/zloz_nagrania.py dist/voice-edit 8 5
```

## Drzewiec’s Garden

The questions use the Polish Gosia voice. In *Gdzie jest mniej?* the beginning is taken from the recorded *Gdzie jest więcej?* prompt. The final word comes from the human-read Gosia clip `0000000119`, from 5.412 to 5.975 seconds. The level and word boundary were adjusted for this edit. The Gosia speech dataset is distributed under CC0 1.0. [Voice model card](https://huggingface.co/rhasspy/piper-voices/blob/main/pl/pl_PL/gosia/medium/MODEL_CARD) · [Gosia speech dataset](https://github.com/OHF-Voice/voice-datasets/releases/download/v1.0.0/pl_PL-gosia.zip) · [CC0 text](third_party/licenses/CC0-1.0.txt)
