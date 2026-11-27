"""Pack the game's media and the downloadable Polish number-voice sources."""
from dataclasses import dataclass
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
from zipfile import ZIP_STORED, ZipFile, ZipInfo

MIME = {
    ".webp": "image/webp",
    ".woff": "font/woff",
    ".ogg": "audio/ogg",
    ".wav": "audio/wav",
    ".mp3": "audio/mpeg",
}


@dataclass
class Cartridge:
    data: bytes
    filename: str
    checksum: str
    entries: list

    def descriptor(self):
        return {
            "file": self.filename,
            "size": len(self.data),
            "sha": self.checksum,
            "items": self.entries,
        }


def source_file(directory: Path, name: str) -> Path:
    path = (directory / name).resolve()
    if not path.is_relative_to(directory.resolve()) or not path.is_file():
        raise ValueError(f"Missing or invalid source file: {name}")
    return path


def voice_source_archive(directory: Path) -> bytes:
    """Use fixed ZIP metadata so two checkouts produce the same cartridge."""
    stream = BytesIO()
    members = json.loads((directory / "contents.json").read_text(encoding="utf-8"))
    with ZipFile(stream, "w", compression=ZIP_STORED) as archive:
        for name in sorted(members):
            info = ZipInfo(name, (1980, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, source_file(directory, name).read_bytes())
    return stream.getvalue()


def build_cartridge(root: Path) -> Cartridge:
    assets = root / "assets"
    catalog = json.loads((assets / "catalog.json").read_text(encoding="utf-8"))
    buffer = BytesIO()
    buffer.write(b"MARCINKA")
    entries = []

    def add(key, mime, data):
        if not data:
            raise ValueError(f"Empty asset: {key}")
        entries.append([key, mime, len(data)])
        buffer.write(data)

    for key, name in sorted(catalog.items()):
        asset = source_file(assets, name)
        add(key, MIME[asset.suffix], asset.read_bytes())

    if "lab/source" in catalog:
        raise ValueError("lab/source is generated from third_party/number-voices")
    add("lab/source", "application/zip", voice_source_archive(root / "third_party" / "number-voices"))
    data = buffer.getvalue()
    checksum = sha256(data).hexdigest()
    return Cartridge(data, f"polana-{checksum[:16]}.bin", checksum, entries)
