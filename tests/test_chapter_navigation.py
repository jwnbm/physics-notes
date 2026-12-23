import re
import unittest
from pathlib import Path


SITE = Path(__file__).resolve().parents[1] / "site"
BOOKS = {
    "mechanics": ("Ⅰ", 18),
    "analytical": ("Ⅱ", 20),
    "integrable": ("Ⅲ", 15),
    "nonlinear": ("Ⅳ", 10),
    "advanced": ("Ⅴ", 7),
}


def chapters(folder):
    index = (SITE / folder / "index.qmd").read_text(encoding="utf-8")
    for number, title, link in re.findall(r"^\[第(\d+)章　(.+?)\]\((.+?\.qmd)\)", index, re.M):
        yield int(number), title, (SITE / folder / link).resolve()


class ChapterNavigationTests(unittest.TestCase):
    def test_sidebar_and_contents_follow_the_same_chapters(self):
        config = (SITE / "_quarto.yml").read_text(encoding="utf-8")
        sidebar = config.split("第Ⅰ編", 1)[1].split("section: 運動の例", 1)[0]
        links = re.findall(r'text: "(\d+)\. (.+?)"\s+href: (\S+\.qmd)', sidebar)
        expected = []
        for folder, (volume, count) in BOOKS.items():
            rows = list(chapters(folder))
            self.assertEqual([n for n, _, _ in rows], list(range(1, count + 1)))
            for n, title, path in rows:
                expected.append((str(n), title, path.relative_to(SITE).as_posix()))
                source = path.read_text(encoding="utf-8")
                self.assertIn(f"title: {title}\n", source)
                self.assertRegex(source, rf"subtitle: 第{volume}編　.+　第{n}章\n")
        self.assertEqual(links, expected)

    def test_footer_links_return_to_volume_and_adjacent_chapters(self):
        for folder in BOOKS:
            rows = list(chapters(folder))
            for n, _, path in rows:
                with self.subTest(chapter=path.stem):
                    source = path.read_text(encoding="utf-8")
                    footer = source.split("::: {.reading-links}")[1].split(":::")[0]
                    targets = {(path.parent / url).resolve()
                               for url in re.findall(r"\]\(([^)]+\.qmd)\)", footer)}
                    self.assertIn(SITE / folder / "index.qmd", targets)
                    for neighbor in (n - 1, n + 1):
                        if 1 <= neighbor <= len(rows):
                            self.assertIn(rows[neighbor - 1][2], targets)

    def test_foundation_chapters_end_with_summary_and_practice(self):
        for folder in ("mechanics", "analytical"):
            for _, _, path in chapters(folder):
                with self.subTest(chapter=path.stem):
                    source = path.read_text(encoding="utf-8")
                    headings = ["## この章の要点", "## 自習", "## 理解を確かめる", "## 考え方と答え"]
                    positions = [source.index(h) for h in headings]
                    self.assertEqual(positions, sorted(positions))
