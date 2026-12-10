"""Rebuild the public source download, splitting large bundles across ZIPs."""
import hashlib
import re
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "dist/source"
INDEX = SOURCE / "index.html"
LIMIT = 25 * 1024**2
BASE = "rock-explorers-source"
BEGIN = "<!-- source-zip-links -->"
END = "<!-- /source-zip-links -->"


def write_archive(destination, files):
    with ZipFile(destination, "w", ZIP_DEFLATED, compresslevel=9) as archive:
        for path in files:
            archive.write(path, path.relative_to(ROOT).as_posix())


def links(names, revision):
    base_url = "https://findrock.zap15.chatgpt.site/source/"
    note = '<p class="description">ZIP을 모두 내려받아 같은 폴더에 풀어 주세요.</p>' if len(names) > 1 else ""
    downloads = "\n      ".join(
        f'<a class="download" href="{base_url}{name}?v={revision}" download="{name}">{name} 다운로드</a>'
        for name in names
    )
    after = f"\n      {note}" if note else ""
    return f"{BEGIN}\n      {downloads}{after}\n      {END}"


def main():
    exclusions = {SOURCE / "og.png", ROOT / "dist/github/og.png"}
    files = [ROOT / "README.md", ROOT / "package.json"]
    files += sorted((ROOT / "scripts").glob("*.mjs")) + sorted((ROOT / "scripts").glob("*.py"))
    files += [
        path for path in sorted((ROOT / "dist").rglob("*"))
        if path.is_file() and path not in exclusions
        and not (path.parent == SOURCE and path.name.startswith(BASE) and path.suffix == ".zip")
    ]
    index = INDEX.read_text(encoding="utf-8")
    pattern = re.escape(BEGIN) + r".*?" + re.escape(END)
    if len(re.findall(pattern, index, re.S)) != 1:
        raise ValueError("Source page must have exactly one ZIP link block")
    revision_hash = hashlib.sha256()
    for path in files:
        if path != INDEX:
            revision_hash.update(path.read_bytes())
    revision = revision_hash.hexdigest()[:10]

    with TemporaryDirectory(dir=ROOT) as temp:
        tmp = Path(temp)
        whole = tmp / f"{BASE}.zip"
        write_archive(whole, files)
        groups = [files]
        if whole.stat().st_size >= LIMIT:
            groups, current = [], []
            remaining = LIMIT - 128 * 1024
            with ZipFile(whole) as archive:
                for file, entry in zip(files, archive.infolist(), strict=True):
                    size = entry.compress_size + 256 + 2 * len(entry.filename.encode())
                    if size >= LIMIT - 128 * 1024:
                        raise ValueError(f"One download entry exceeds the ZIP size limit: {entry.filename}")
                    if size > remaining:
                        groups.append(current)
                        current, remaining = [], LIMIT - 128 * 1024
                    current.append(file)
                    remaining -= size
                groups.append(current)
        names = [f"{BASE}.zip"] + [f"{BASE}-{i + 1}.zip" for i in range(1, len(groups))]
        updated = re.sub(pattern, links(names, revision), index, flags=re.S)
        try:
            INDEX.write_text(updated, encoding="utf-8")
            for name, group in zip(names, groups, strict=True):
                archive_path = tmp / name
                write_archive(archive_path, group)
                if archive_path.stat().st_size >= LIMIT:
                    raise ValueError(f"Archive exceeds the ZIP size limit: {name}")
                with ZipFile(archive_path) as archive:
                    if archive.testzip() is not None:
                        raise ValueError(f"Archive failed its integrity check: {name}")
        except Exception:
            INDEX.write_text(index, encoding="utf-8")
            raise
        for name in names:
            (tmp / name).replace(SOURCE / name)
        for path in SOURCE.glob(f"{BASE}-*.zip"):
            if re.fullmatch(rf"{BASE}-\d+\.zip", path.name) and path.name not in names:
                path.unlink()
        print(f"Source package: {len(files)} files in {len(names)} ZIP(s)")


if __name__ == "__main__":
    main()
