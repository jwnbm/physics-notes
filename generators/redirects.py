import json
import os
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def build(output):
    paths = json.loads((ROOT / "catalog/redirects.json").read_text(encoding="utf-8"))
    for old, new in paths.items():
        source, target = output / old, output / new
        if new in paths or (ROOT / "site" / old).with_suffix(".qmd").exists():
            raise ValueError(f"転送先の重複または既存ページとの衝突 {old} → {new}")
        if not target.is_file():
            continue
        source.parent.mkdir(parents=True, exist_ok=True)
        if source.suffix != ".html":
            shutil.copyfile(target, source)
            continue
        url = os.path.relpath(target, source.parent).replace(os.sep, "/")
        source.write_text(
            '<!doctype html><html lang="ja"><meta charset="utf-8"><title>ページの移動</title>\n'
            f'<link rel="canonical" href="{url}">\n'
            f'<script>location.replace("{url}"+location.search+location.hash)</script>\n'
            f'<a href="{url}">新しいページを開く</a></html>\n', encoding="utf-8"
        )


if __name__ == "__main__":
    build(Path(os.environ.get("QUARTO_PROJECT_OUTPUT_DIR", ROOT / "site/_site")))
