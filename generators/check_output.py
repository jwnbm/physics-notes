"""公開前に全ページの内部リンク、節、実験、転送先を検査する。"""
import html
import json
import re
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"
OUTPUT = SITE / "_site"


def check():
    anchors = {}
    links = []
    issues = []
    for source in SITE.rglob("*.qmd"):
        relative = source.relative_to(SITE)
        if any(part.startswith((".", "_")) for part in relative.parts):
            continue
        page = OUTPUT / relative.with_suffix(".html")
        content = page.read_text(encoding="utf-8")
        anchors[page] = set(re.findall(r'\sid="([^"]+)"', content))
        main = content.split("<main ", 1)[1].split("</main>", 1)[0]
        for raw in re.findall(r'(?:href|src)="([^"]+)"', main):
            url = urlsplit(html.unescape(raw))
            if url.scheme or url.netloc:
                continue
            target = (page.parent / unquote(url.path)).resolve() if url.path else page
            if target.is_dir():
                target /= "index.html"
            links.append((relative, target, unquote(url.fragment)))
    for source, target, anchor in links:
        if not target.is_file() or (target in anchors and anchor and anchor not in anchors[target]):
            issues.append(f"{source} → {target}#{anchor}")

    routes = json.loads((ROOT / "catalog/redirects.json").read_text(encoding="utf-8"))
    for old, new in routes.items():
        source, target = OUTPUT / old, OUTPUT / new
        if not source.is_file() or not target.is_file():
            issues.append(f"{old} → {new}")
        elif old.endswith(".html"):
            match = re.search(r'location\.replace\("([^"]+)"\+location.search\+location.hash\)',
                              source.read_text(encoding="utf-8"))
            if not match or (source.parent / match[1]).resolve() != target:
                issues.append(f"{old} → {new}")
    if issues:
        raise SystemExit("\n".join(issues))
    print(f"{len(anchors)} ページ、本文のリンクと埋め込み {len(links)} 件、旧 URL {len(routes)} 件")


if __name__ == "__main__":
    check()
