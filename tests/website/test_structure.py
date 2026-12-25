import json
import os
import re
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from build_navigation import ROOT, SITE, generate, read
from generators.redirects import build


class StructureTests(unittest.TestCase):
    def test_each_page_has_one_sidebar_entry(self):
        config = read(SITE / "_quarto.yml").split("  sidebar:\n")[1]
        entries = re.findall(r"^ +(?:- |href: )([\w/-]+\.qmd)$", config, re.M)
        pages = [p.relative_to(SITE).as_posix() for p in SITE.rglob("*.qmd")
                 if not any(x.startswith((".", "_")) for x in p.relative_to(SITE).parts)]
        self.assertCountEqual(entries, pages)

    def test_generation_is_current_and_does_not_repeat_pages(self):
        seen = set()
        for path, content in generate():
            self.assertNotIn(path, seen)
            seen.add(path)
            self.assertEqual(read(path), content, path)

    def test_all_old_links_lead_directly_to_published_material(self):
        routes = json.loads(read(ROOT / "catalog/redirects.json"))
        self.assertFalse(set(routes).intersection(routes.values()))
        for old, new in routes.items():
            with self.subTest(old=old):
                self.assertFalse((SITE / old).with_suffix(".qmd").exists())
                target = SITE / new
                if target.suffix == ".html" and "labs" not in target.parts:
                    target = target.with_suffix(".qmd")
                self.assertTrue(target.is_file(), new)

    def test_old_links_keep_query_fragment_and_site_prefix(self):
        with TemporaryDirectory() as directory:
            root = Path(directory) / "physics-notes"
            target = root / "mechanics/newtonian/energy.html"
            target.parent.mkdir(parents=True)
            target.touch()
            build(root)
            old = root / "mechanics/energy.html"
            relative = os.path.relpath(target, old.parent).replace(os.sep, "/")
            self.assertIn(f'location.replace("{relative}"+location.search+location.hash)', read(old))

    def test_embedded_resources_and_player_dependencies(self):
        for folder in ("mechanics", "math", "computational"):
            for page in (SITE / folder).rglob("*.qmd"):
                source = read(page)
                for path in re.findall(r'(?:src="|\]\()([\w./-]+\.(?:svg|html|js))', source):
                    self.assertTrue((page.parent / path).is_file(), (page, path))
                if 'data-analytical="' in source:
                    self.assertLess(source.index("/plot.js"), source.index("/analytical-labs.js"))

    def test_first_and_last_chapters_link_to_neighboring_volumes(self):
        books = json.loads(read(ROOT / "catalog/mechanics.json"))["volumes"]
        for left, right in zip(books, books[1:]):
            for book, index, other in [(left, -1, right), (right, 0, left)]:
                chapter = book["chapters"][index]["id"]
                text = read(SITE / "mechanics" / book["id"] / (chapter + ".qmd"))
                self.assertIn(f"](../{other['id']}/index.qmd)", text.split("<!-- neighbors -->")[1])
