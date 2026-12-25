"""分野別の目録から Quarto の目次、章番号、読書順を生成する。"""
import argparse
import json
import posixpath
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SITE = ROOT / "site"
SEPARATOR = "　／　"


def read(path):
    return path.read_text(encoding="utf-8")


def block(source, name, content):
    start, end = f"<!-- {name} -->", f"<!-- /{name} -->"
    before, rest = source.split(start)
    _, after = rest.split(end)
    return f"{before}{start}\n\n{content.strip()}\n\n{end}{after}"


def link(text, path):
    return f"[{text}]({path}.qmd)"


def sidebar(field, title, items):
    return f"""    - id: {field}
      title: {title}
      style: docked
      collapse-level: 1
      contents:
""" + "\n".join("        " + line for line in items)


def volume_label(number):
    return "第" + (chr(0x215F + number) if number <= 12 else str(number)) + "編"


def lesson_list(rows, prefix, math):
    lines = []
    part = 0
    for row in rows:
        if "part" in row:
            part += 1
            if lines:
                lines.append(":::\n")
            lines.append(f"## 第{part}部　{row['part']}\n")
        if "intro" in row:
            lines.append(row["intro"] + "\n")
        if not math and (not lines or "part" in row):
            lines.append("::: {.chapter-list}")
        entry = link(row["label"], prefix + row["id"])
        if math:
            lines.append("- " + entry + row["tags"])
        else:
            lines.append(entry + " " + row["question"] + "\n")
    if not math:
        lines.append(":::")
    return "\n".join(lines).strip()


def field_pages(cat, menus):
    field, title = cat["id"], cat["title"]
    math = field == "math"
    continuous = field == "computational"
    numbered = not (math or continuous)
    base = SITE / field
    items = [f"- {field}/index.qmd"]
    if field == "mechanics":
        items.extend(f"- mechanics/{slug}.qmd" for slug in ("map", "themes", "experiments"))
    volumes = []
    all_rows = []
    for i, book in enumerate(cat["volumes"], 1):
        slug = book["id"]
        folder = base / slug
        volume = volume_label(i)
        heading = (volume + "　" if numbered else "") + book["title"]
        items.extend([f"- section: {heading}", f"  href: {field}/{slug}/index.qmd", "  contents:"])
        rows = book["chapters"]
        for j, row in enumerate(rows, 1):
            n = len(all_rows) + 1 if continuous else j
            row["folder"] = slug
            row["label"] = ("" if math else f"第{n}章　") + row["title"]
            path = f"{field}/{slug}/{row['id']}.qmd"
            source = read(SITE / path)
            if math:
                items.append(f"    - {path}")
                row["tags"] = "".join(
                    f"　[{label}]{{.math-visual-tag}}" for label, marker in
                    [("操作実験", "data-analytical="), ("図解", ".svg)")] if marker in source
                )
                subtitle = f"{title}　{heading}"
            else:
                if "part" in row:
                    items.extend(["    - section: " + row["part"], "      contents:"])
                indent = "        " if "part" in rows[0] else "    "
                items.extend([f'{indent}- text: "{n}. {row["title"]}"', f"{indent}  href: {path}"])
                subtitle = f"{heading if numbered else title}　第{n}章"
            row["source"] = re.sub(r"^title: .+\nsubtitle: .+", lambda _: (
                f"title: {row['title']}\nsubtitle: {subtitle}"), source, count=1, flags=re.M)
            all_rows.append(row)

        index = folder / "index.qmd"
        source = read(index)
        if numbered:
            source = re.sub(r"^title: .+\nsubtitle: .+", (
                f"title: {book['title']}の目次\nsubtitle: {volume}　全{len(rows)}章"), source, flags=re.M)
            source = re.sub(r"\[第1章から読む\]\(.+?\.qmd\)", link("第1章から読む", rows[0]["id"]), source)
            if "group" in book:
                volumes.append("### " + book["group"])
            volumes.append(link(heading, slug + "/index") + f" 全{len(rows)}章。" + book["summary"])
        else:
            source = re.sub("^title: .+", "title: " + heading, source, count=1, flags=re.M)
            volumes.append(f"## {heading}\n\n" + link("この分野の目次", slug + "/index")
                           + "\n\n" + lesson_list(rows, slug + "/", math))
        yield index, block(source, "chapters", lesson_list(rows, "", math))

        if not continuous:
            yield from neighbors(base, rows, title, cat["volumes"] if numbered else [], i)
    if continuous:
        yield from neighbors(base, all_rows, title, [], 0)
    top = base / "index.qmd"
    source = read(top)
    if continuous:
        source = re.sub("subtitle: 全[0-9]+章", f"subtitle: 全{len(all_rows)}章", source)
    yield top, block(source, "volumes", "\n\n".join(volumes))
    if "examples" in cat:
        items.extend(["- section: 運動の例", f"  href: {field}/examples/index.qmd", "  contents:"])
        for row in cat["examples"]:
            items.extend([f"    - text: 例{row['number']}　{row['title']}",
                          f"      href: {field}/examples/{row['id']}.qmd"])
    menus.append(sidebar(field, title, items))


def neighbors(base, rows, title, books, number):
    for i, row in enumerate(rows):
        slug = row["folder"]
        label = volume_label(number) if books else "この分野"
        links = [link(label + "の目次", "index")]
        if base.name == "mechanics":
            links.append(link("力学の学習マップ", "../map"))
        else:
            links.append(link(title + "の目次", "../index"))
        adjacent = []
        for j in (i - 1, i + 1):
            if 0 <= j < len(rows):
                other = rows[j]
                dest = posixpath.relpath(other["folder"] + "/" + other["id"], slug)
                adjacent.append(link(other["label"], dest))
            elif books:
                target = number + (-1 if j < 0 else 1)
                if 1 <= target <= len(books):
                    book = books[target - 1]
                    name = volume_label(target) + "　" + book["title"] + "へ"
                    adjacent.append(link(name, "../" + book["id"] + "/index"))
            elif base.name == "computational":
                adjacent.append(link("ホーム", "../../index"))
        content = SEPARATOR.join(links) + "\n\n" + SEPARATOR.join(adjacent)
        yield base / slug / (row["id"] + ".qmd"), block(row["source"], "neighbors", content)


def generate():
    menus = []
    for name in ("mechanics", "math", "computational"):
        yield from field_pages(json.loads(read(ROOT / f"catalog/{name}.json")), menus)
    items = ["- index.qmd", "- map.qmd", "- section: 分野横断テーマ", "  href: topics/index.qmd",
             "  contents:"]
    items.extend(f"    - topics/{path.name}" for path in sorted((SITE / "topics").glob("*.qmd"))
                 if path.stem != "index")
    items.extend(f"- {name}/index.qmd" for name in ("experiments", "glossary", "research", "references"))
    menus.append(sidebar("guide", "物理ノート", items))
    yield SITE / "_quarto.yml", read(ROOT / "templates/quarto.yml.in").replace("{{SIDEBARS}}", "\n".join(menus))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    changed = []
    for path, content in generate():
        if read(path) != content:
            changed.append(path.relative_to(ROOT))
            if not args.check:
                path.write_text(content, encoding="utf-8", newline="\n")
    if args.check and changed:
        raise SystemExit("目次の再生成が必要です\n" + "\n".join(map(str, changed)))
