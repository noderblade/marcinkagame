#!/usr/bin/env python3
"""Build Marcinka as a single offline HTML file, a static PWA, or both."""
import argparse
from base64 import b64encode
from hashlib import sha256
import json
from pathlib import Path
import re
import sys
from tempfile import TemporaryDirectory

from media import Cartridge, build_cartridge, source_file


ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
ICONS = ("icon-180.png", "icon-192.png", "icon-512.png")
MARKER = re.compile(r"@@([A-Z_]+)@@")
WORKER_MARKER = "/* @build-settings */"
BASE_CSP = (
    "default-src 'none'; media-src blob:; style-src 'unsafe-inline'; "
    "script-src 'unsafe-inline'; font-src blob:; base-uri 'none'; form-action 'none'; "
)
WEB_CSP = BASE_CSP + (
    "img-src 'self' data: blob:; connect-src 'self' data:; "
    "worker-src 'self'; child-src 'self'; manifest-src 'self'"
)
FILE_CSP = BASE_CSP + "img-src data: blob:; connect-src 'none'; worker-src 'none'; manifest-src 'none'"


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def b64(data: bytes) -> str:
    return b64encode(data).decode("ascii")


def compact(value) -> str:
    return json.dumps(value, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")


def render(template: str, values: dict) -> str:
    used = set(MARKER.findall(template))
    if used != set(values):
        raise ValueError(f"Template fields differ from the build: {sorted(used ^ set(values))}")
    return MARKER.sub(lambda match: values[match.group(1)], template)


def bundle(names: list[str]) -> str:
    return "\n".join(read(source_file(SRC, name)) for name in names)


def read_locales() -> dict:
    locales = {code: json.loads(read(SRC / "locales" / f"{code}.json")) for code in ("pl", "en")}
    if locales["pl"].keys() != locales["en"].keys():
        raise ValueError("Locale message keys differ")
    for key, polish in locales["pl"].items():
        fields = lambda message: sorted(re.findall(r"\{(\w+)\}", message))
        if fields(polish) != fields(locales["en"][key]):
            raise ValueError(f"Locale placeholders differ for {key}")
    return locales


def common_fields(media: Cartridge, locales: dict) -> dict:
    order = json.loads(read(SRC / "bundle.json"))
    return {
        "GAME": bundle(order["scripts"]),
        "LIBRARY_FACTS": compact(json.loads(read(SRC / "levels" / "library-facts.json"))),
        "LOCALES": compact(locales),
        "LANGUAGE": read(SRC / "platform" / "locale.js"),
        "STYLES": bundle(order["styles"]),
        "DISPLAY": read(SRC / "platform" / "display.js"),
        "BOOT_ART": b64((ROOT / "assets" / "art" / "interface" / "loading.webp").read_bytes()),
        "MEDIA_INFO": compact(media.descriptor()),
    }


def write_standalone(stage: Path, media: Cartridge, template: str, common: dict):
    fields = {
        **common,
        "HEAD": '<link rel="icon" href="data:,">',
        "CSP": FILE_CSP,
        "PWA_BUILD": '""',
        "CARTRIDGE": '<script type="application/octet-stream" id="cartridge">'
                     + b64(media.data) + "</script>",
    }
    (stage / "Marcinka.html").write_bytes(render(template, fields).encode("utf-8"))


def write_web(stage: Path, media: Cartridge, template: str, common: dict):
    worker = read(SRC / "pwa" / "service-worker.js")
    head = read(SRC / "pwa" / "head.html")
    settings = json.loads(read(SRC / "pwa" / "manifest.json"))
    files = {}
    for code, messages in json.loads(common["LOCALES"]).items():
        manifest = {**settings, "lang": code, "name": messages["app.name"],
                    "description": messages["app.description"]}
        name = "manifest.json" if code == "pl" else "manifest.en.json"
        files[name] = (json.dumps(manifest, ensure_ascii=False, indent=2) + "\n").encode("utf-8")
    for name in ICONS:
        files[name] = (ROOT / "assets" / "icons" / name).read_bytes()

    # Hash the unversioned shell and every worker input. Media content is
    # already identified by its full SHA-256 in the descriptor.
    shell = render(template, {**common, "HEAD": head, "CSP": WEB_CSP,
                              "PWA_BUILD": '"@@BUILD_ID@@"', "CARTRIDGE": ""})
    fingerprint = sha256(shell.encode("utf-8"))
    fingerprint.update(worker.encode("utf-8"))
    for name, data in sorted(files.items()):
        fingerprint.update(name.encode("ascii"))
        fingerprint.update(sha256(data).digest())
    build = fingerprint.hexdigest()[:20]
    files["index.html"] = render(shell, {"BUILD_ID": build}).encode("utf-8")
    hashes = {name: sha256(data).hexdigest() for name, data in files.items()}
    settings = {"build": build, "packFile": media.filename, "packHash": media.checksum, "assets": hashes}
    if worker.count(WORKER_MARKER) != 1:
        raise ValueError("Missing service worker build settings")
    declarations = "\n".join(f"const {key} = {compact(value)};" for key, value in settings.items())
    (stage / media.filename).write_bytes(media.data)
    for name, data in files.items():
        (stage / name).write_bytes(data)
    (stage / "sw.js").write_bytes(worker.replace(WORKER_MARKER, declarations).encode("utf-8"))


def finish_target(stage: Path, target: Path):
    target.mkdir(parents=True, exist_ok=True)
    # Commit the content-addressed media first, then the HTML, then the worker.
    # Older cartridges can still be requested by a browser holding an older shell.
    priority = {"index.html": 1, "sw.js": 2}
    for file in sorted(stage.iterdir(), key=lambda p: (priority.get(p.name, 0), p.name)):
        file.replace(target / file.name)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("target", choices=["standalone", "web", "all"], nargs="?", default="all")
    parser.add_argument("--out", type=Path, default=ROOT / "dist", help="output root (default: dist/)")
    args = parser.parse_args()
    output = args.out.resolve()
    media = build_cartridge(ROOT)
    common = common_fields(media, read_locales())
    template = read(SRC / "index.html")
    output.mkdir(parents=True, exist_ok=True)
    targets = ("standalone", "web") if args.target == "all" else (args.target,)
    with TemporaryDirectory(prefix=".marcinka-", dir=output) as staging:
        for target in targets:
            stage = Path(staging) / target
            stage.mkdir()
            writer = write_standalone if target == "standalone" else write_web
            writer(stage, media, template, common)
        for target in targets:
            finish_target(Path(staging) / target, output / target)
            entry = "Marcinka.html" if target == "standalone" else "index.html"
            print(output / target / entry)


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError) as exc:
        sys.exit(f"Build failed: {exc}")
