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
        required = {"index.html", "manifest.json", "icon-180.png"} | {i["src"] for i in manifest["icons"]}
        self.assertEqual(set(shell), required)
        for name, digest in shell.items():
            self.assertEqual(sha256((self.web / name).read_bytes()).hexdigest(), digest, name)
        self.assertEqual({f.name for f in self.web.iterdir()}, required | {"sw.js", self.info["file"]})


if __name__ == "__main__":
    unittest.main()
