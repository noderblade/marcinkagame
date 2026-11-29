"""Regression checks for the standalone file, static PWA and source download."""
from base64 import b64decode
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import re
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
from zipfile import ZipFile


ROOT = Path(__file__).resolve().parents[1]


def constant(javascript, name):
    match = re.search(r"\bconst " + name + r"\s*=\s*(.+?);\s*$", javascript, re.MULTILINE)
    if not match:
        raise AssertionError(f"Missing {name}")
    return json.loads(match[1])


class DistributionTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        temp = TemporaryDirectory(prefix="marcinka build ")
        cls.addClassCleanup(temp.cleanup)
        cls.out = Path(temp.name)
        subprocess.run(
            [sys.executable, "-B", str(ROOT / "scripts" / "build.py"), "all", "--out", str(cls.out)],
            cwd=temp.name, stdout=subprocess.DEVNULL, check=True,
        )
        cls.web = cls.out / "web"
        cls.page = (cls.web / "index.html").read_text(encoding="utf-8")
        cls.info = constant(cls.page, "packageInfo")
        cls.pack = (cls.web / cls.info["file"]).read_bytes()

    def test_both_targets_contain_the_same_complete_game(self):
        folder = self.out / "standalone"
        self.assertEqual([p.name for p in folder.iterdir()], ["Marcinka.html"])
        standalone = (folder / "Marcinka.html").read_text(encoding="utf-8")
        self.assertEqual(constant(standalone, "packageInfo"), self.info)
        self.assertEqual(constant(standalone, "pwaBuild"), "")
        embedded = re.search(r'<script[^>]*\bid="cartridge"[^>]*>([^<]+)</script>', standalone)
        self.assertIsNotNone(embedded)
        self.assertEqual(b64decode(embedded[1], validate=True), self.pack)
        self.assertNotIn('id="cartridge"', self.page)
        self.assertEqual(sha256(self.pack).hexdigest(), self.info["sha"])
        self.assertEqual(len(self.pack), self.info["size"])

    def test_each_asset_and_downloadable_source_is_recoverable(self):
        catalog = json.loads((ROOT / "assets" / "catalog.json").read_text(encoding="utf-8"))
        self.assertEqual(self.pack[:8], b"MARCINKA")
        offset = 8
        seen = set()
        for key, mime, length in self.info["items"]:
            self.assertNotIn(key, seen)
            seen.add(key)
            data = self.pack[offset:offset + length]
            offset += length
            if key == "lab/source":
                self.assertEqual(mime, "application/zip")
                directory = ROOT / "third_party" / "number-voices"
                members = json.loads((directory / "contents.json").read_text(encoding="utf-8"))
                with ZipFile(BytesIO(data)) as download:
                    self.assertEqual(sorted(download.namelist()), sorted(members))
                    for name in members:
                        self.assertEqual(download.read(name), (directory / name).read_bytes())
            else:
                self.assertEqual(data, (ROOT / "assets" / catalog[key]).read_bytes(), key)
        self.assertEqual(offset, len(self.pack))
        self.assertEqual(seen, set(catalog) | {"lab/source"})

    def test_offline_worker_matches_files_and_icons(self):
        worker = (self.web / "sw.js").read_text(encoding="utf-8")
        self.assertEqual(constant(worker, "build"), constant(self.page, "pwaBuild"))
        self.assertEqual(constant(worker, "packFile"), self.info["file"])
        self.assertEqual(constant(worker, "packHash"), self.info["sha"])
        shell = constant(worker, "assets")
        manifest = json.loads((self.web / "manifest.json").read_text(encoding="utf-8"))
        required = {"index.html", "manifest.json", "manifest.en.json", "icon-180.png"} | {i["src"] for i in manifest["icons"]}
        self.assertEqual(set(shell), required)
        for name, digest in shell.items():
            self.assertEqual(sha256((self.web / name).read_bytes()).hexdigest(), digest, name)
        self.assertEqual({f.name for f in self.web.iterdir()}, required | {"sw.js", self.info["file"]})

    def test_library_facts_and_all_spoken_questions(self):
        facts = json.loads((ROOT / "src/levels/library-facts.json").read_text(encoding="utf-8"))
        self.assertGreaterEqual(len(facts), 100)
        self.assertEqual(len({fact["id"] for fact in facts}), len(facts))
        for code in ("pl", "en"):
            self.assertEqual(len({fact[code] for fact in facts}), len(facts))
            prefix = ("en/" if code == "en" else "") + "library/"
            expected = {prefix + "facts/" + fact["id"] for fact in facts}
            expected.update(prefix + "digits/" + str(digit) for digit in range(10))
            expected.add(prefix + "wrong")
            for a in range(10):
                for b in range(10):
                    expected.add(f"{prefix}questions/plus-{a}-{b}")
                    if a >= b:
                        expected.add(f"{prefix}questions/minus-{a}-{b}")
            actual = {key for key, mime, length in self.info["items"]
                      if key.startswith(prefix) and mime == "audio/mpeg" and length > 1000}
            self.assertEqual(actual, expected)
            messages = json.loads((ROOT / "src/locales" / f"{code}.json").read_text(encoding="utf-8"))
            self.assertTrue(all("library.topic." + fact["topic"] in messages for fact in facts))
        media = {key for key, _, _ in self.info["items"]}
        self.assertTrue({"world13", "preview13", "libraryPortrait", "libraryJoy", "librarySad", "boyIdle", "boyStepLeft",
                         "boyStepRight", "boyCatch", "music/library"} <= media)
        self.assertTrue({"libraryTopic-" + fact["topic"] for fact in facts} <= media)

    def test_locale_text_manifests_and_voice_inventory(self):
        locales = {code: json.loads((ROOT / "src/locales" / (code + ".json")).read_text(encoding="utf-8"))
                   for code in ("pl", "en")}
        self.assertEqual(set(locales["pl"]), set(locales["en"]))
        for key, polish in locales["pl"].items():
            self.assertTrue(locales["en"][key], key)
            self.assertCountEqual(re.findall(r"\{\w+\}", polish),
                                  re.findall(r"\{\w+\}", locales["en"][key]), key)
        for code, filename in [("pl", "manifest.json"), ("en", "manifest.en.json")]:
            manifest = json.loads((self.web / filename).read_text(encoding="utf-8"))
            self.assertEqual(manifest["lang"], code)
            self.assertEqual(manifest["name"], locales[code]["app.name"])
            self.assertEqual(manifest["id"], "./")
        ids = {key for key, mime, _ in self.info["items"] if mime.startswith("audio/")}
        for code, letters in [("pl", [f"{i:02d}" for i in range(32)]),
                              ("en", list("abcdefghijklmnopqrstuvwxyz"))]:
            prefix = "en/" if code == "en" else ""
            speech = {"voice/" + letter for letter in letters}
            speech.update(f"lab/number/{n}" for n in range(10))
            speech.update(f"lab/addend/{n}" for n in range(10))
            speech.update(f"lab/result/{n}" for n in range(19))
            speech.update(("garden/more", "garden/less"))
            self.assertTrue({prefix + key for key in speech} <= ids)
            if code == "en":
                self.assertEqual({key for key in ids if key.startswith(prefix) and not key.startswith("en/library/")},
                                 {prefix + key for key in speech})
        catalog = json.loads((ROOT / "assets/catalog.json").read_text(encoding="utf-8"))
        self.assertTrue({"letterQ", "letterV", "letterX"} <= catalog.keys())


if __name__ == "__main__":
    unittest.main()
