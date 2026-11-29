# Marcinka i Drzewiec · Marcinka and the Tree Spirit

![Marcinka carrying a basket under the smiling tree spirit](assets/art/interface/cover.webp)

Marcinka runs under the branches of Drzewiec, a tree spirit who follows her with his eyes. Catch a falling apple and he grins. Let several roll away and his smile fades. This game for children is playable in Polish and English. It starts with a basket of fruit and grows into fourteen short adventures with music, spoken letters and arithmetic.

## The idea

Children can read the tree’s face before they can read the instructions. A swaying branch shows where to run, and a streak of catches makes the basket wider. Each board introduces a different use for familiar controls. A jump that shakes leaves from the basket in a storm can knock sweets from a birthday piñata.

The learning boards give each action a voice. In the Number Lab, catching an 8 triggers *eight*. Catching a 5 adds *plus five*, followed by *equals thirteen*. In Polish the same catches play *osiem*, *plus pięć* and *równa się trzynaście*. In the garden, choosing the larger or smaller group of objects decides where Marcinka pours her water.

## Language and narration

On first launch the game reads the browser’s preferred languages in order. It uses the first Polish or English entry, including regional variants such as `pl-PL`, `en-GB` or `en-US`. Other languages fall back to English. The flag in the toolbar and pause menu lets you choose **Polski**, **English** or **Automatic (browser)**. A manual choice is remembered on the device. Both languages are included in the standalone file and in the offline PWA.

| Activity | Polish | English |
| --- | --- | --- |
| Letter Land | 32 letters including Ą, Ł and Ż. U and Ó share a pronunciation. | 26 letters including Q, V and X. The tree uses British letter names, including *zed*. |
| Number Lab | A narrator reads the first digit, the next addend and the result in Polish. | A British English narrator reads each part as it happens. Every sum from 0 to 18 has a recorded result. |
| The Tree Spirit’s Library | The librarian names each falling digit in Polish, reads the equation and tells a science fact after a correct answer. | A British English librarian reads the digits, puzzles and discoveries. |
| The Tree Spirit’s Garden | *Gdzie jest więcej?* and *Gdzie jest mniej?* | *Which box has more?* and *Which box has fewer?* |

Changing language keeps scores and settings. During a Letter Land round, caught letters that belong to the selected alphabet still count.

In the library, both voices read a whole question in one recording. Subtraction puts the larger digit first. An incorrect answer reveals the solution. The next discovery is drawn from facts the child has yet to hear in either language. After all 100, a new cycle begins. [Library science reading](docs/library-science.md)

## Build and play

The game builds with Python 3.10 or newer and its standard library. The illustrations, recordings, music and font are included in this repository. Run the commands from the project root.

| Target | Linux | Windows | Output |
| --- | --- | --- | --- |
| Standalone | `python3 scripts/build.py standalone` | `py -3 scripts/build.py standalone` | `dist/standalone/Marcinka.html` |
| Static web and PWA | `python3 scripts/build.py web` | `py -3 scripts/build.py web` | `dist/web/` |
| Both | `python3 scripts/build.py` | `py -3 scripts/build.py` | Both directories |

Double-click **`dist/standalone/Marcinka.html`** to play offline. For a local preview of the web build, run the following command and open [the game on localhost](http://127.0.0.1:8000/).

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist/web
```

On Windows, use `py -3` in place of `python3`. In the web version, **Ready offline** (Polish **Gotowa offline**) in the menu means the game has finished saving its offline copy.

The browser game and installed PWA check for a new release on launch, when you return to the game, when the connection comes back, and every five minutes while the game is visible. The check uses the small `sw.js` file. Unchanged media stay cached. Once the new release is ready offline, the main menu reloads automatically. An open round, quiz or dialog stays on screen until you return to the menu. Scores, discoveries and settings carry over. If a download fails, the current release remains playable and the game checks again later.

## Boards

| Board | What to do |
| --- | --- |
| **Wiosna** · Spring | Learn to follow a swaying branch and catch eight pieces of fruit. Watch for a golden apple. |
| **Lato** · Summer | Catch ten pieces of fruit. Cherries sometimes fall in pairs from one branch. |
| **Jesień** · Autumn | Follow the wind and the landing marker to gather twelve pieces of fruit. |
| **Zima** · Winter | Gather fourteen icy apples. An icicle freezes Marcinka for ten seconds while the apples keep falling. Blue mushrooms make Drzewiec happy and dizzy. |
| **Sylwester** · New Year’s Eve | Catch fireworks and confetti bombs. Drzewiec watches the rockets, and a dropped bomb sends Marcinka to the edge of the clearing. |
| **Urodziny** · Birthday | Collect presents and teddy bears. Jump at the piñata to release sweets. Too many sweets make Drzewiec queasy. |
| **Halloween** | Catch pumpkins and spiders in the candlelight. Escaped spiders scurry harmlessly across the ground. |
| **Święta** · Christmas | Catch ornaments and presents from a decorated fir. Catch a falling star to light up its eyes, or watch it tear up when a star falls. |
| **Burza** · Rainstorm | Gather twelve walnuts. Three wet leaves clog the basket. Jump to shake them out. |
| **Transylvania** | Catch as many mushrooms as possible in sixty seconds. Earthquakes and lightning shake loose waves of six colours. |
| **Kraina literek** · Letter Land | Catch all 32 Polish letters or all 26 English letters. Drzewiec says each one. Tap his face or press **R** to hear it again. |
| **Laboratorium cyfr** · Number Lab | Catch digits from 0 to 9 in pairs. A narrator reads each addition as you catch it, and Marcinka shows the equation in a speech bubble. Complete ten sums. |
| **Ogród Drzewca** · The Tree Spirit’s Garden | Fill the watering can at the lake. At the sapling, choose which box has more or fewer objects. A wrong answer spills the water beside the roots. Twenty successful waterings awaken Drzewiec with a dance, fireworks and a fanfare. The round ends with the correct and incorrect answer counts. |
| **Biblioteka Drzewca** · The Tree Spirit’s Library | Catch two digits as the librarian calls them out, then choose the sum or difference from four answers. He smiles at a catch and frowns when a digit hits the floor. You start with five hearts. Only dropped digits cost a heart, and the puzzles continue until the last heart is gone. Each correct answer unlocks one of 100 narrated science facts. Discoveries and the best score carry over between rounds. |

## Controls

| Action | Keyboard | Mouse or touch |
| --- | --- | --- |
| Move | **← / →** or **A / D** | Point along the path or touch the destination. In the garden, click or tap either bank. |
| Jump on the birthday and rain boards | **Space**, **↑** or **W** | Use **Jump** or **Skok**. On the birthday board you can also touch the piñata. |
| Choose a box in the garden | **← / →**, then **Enter**, or **1 / 2** | Click or tap a box. |
| Repeat a letter or a garden question | **R** | Tap Drzewiec’s face on the letters board or **Listen again** or **Posłuchaj ponownie** in a garden question. |
| Answer a library puzzle | **1–4**, or **arrow keys** then **Enter** | Click or tap a result. |
| Replay the librarian’s question or fact | **R** | Select **Listen again**. |
| Pause | **P** or **Esc** | Use the pause button. |

The mixer has separate controls for music and for effects and voices.

## Project layout

| Path | Contents |
| --- | --- |
| `src/index.html`, `src/styles/`, `src/ui/` | Shared HTML, layouts, level picker, dialogs and controls |
| `src/game/`, `src/levels/` | Round state, player movement, collisions, board definitions and special rules |
| `src/render/`, `src/audio/` | Canvas drawing, procedural pixel sprites, character animation, music and narration |
| `src/locales/pl.json`, `src/locales/en.json` | Interface, board and accessibility text keyed identically in both languages |
| `src/platform/`, `src/pwa/` | Language selection, media loader, fullscreen and landscape handling, localised manifests and service worker |
| `assets/art/` | Backgrounds, board previews, character poses, collectibles, letter and number tiles, scenery and interface art |
| `assets/audio/` | Music, effects and bundled Polish and English speech grouped by activity |
| `assets/fonts/`, `assets/icons/` | Polana Pixel display font and application icons |
| `scripts/`, `tests/` | Build tools and distribution checks |
| `third_party/` | Audio source material, its editing script, attributions and licences |

## Technical notes

- **Rendering.** Two Canvas 2D layers separate the scenery from the characters, falling objects and effects. The game sizes its pixel buffers for the display and draws sprites with image smoothing disabled. The menu and questions use ordinary HTML controls.
- **Media.** `assets/catalog.json` maps runtime IDs to editable files. `src/render/pixel-art.js` defines the small fruits and interface symbols drawn in code. The audio mixer plays the bundled recordings and also synthesizes short effects with Web Audio.
- **Packaging.** `src/bundle.json` defines the order of the JavaScript and CSS. Both targets use the same media cartridge. Standalone embeds it in HTML. The web build reads it as a separate, content-addressed file so the loader can report download progress. The service worker verifies the shell and media before caching them.
- **Saved progress.** The level selection, completion marks, best scores and volume settings live in the browser’s local storage. Phones use a landscape playfield and can use the on-screen controls.
- **Build checks.** Run `python3 -m unittest discover -s tests` to check both targets, compare their media and validate the offline cache hashes. Use `--out PATH` on the build command to choose another output directory.

The credits identify the voices in both languages and link to the source recordings, speech model, licences and optional audio tools. [Audio credits and sources](CREDITS.md)

With Python Playwright and Chromium installed, the test suite also plays a library round past eight puzzles, checks the spoken digits and loss of the last heart, and exercises PWA upgrades across open tabs, interrupted downloads and offline launches. To use an existing Chromium binary, set `MARCINKA_CHROMIUM` to its path.
