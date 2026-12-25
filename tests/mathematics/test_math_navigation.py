import re
import unittest
from pathlib import Path


SITE = Path(__file__).resolve().parents[2] / "site"
MATH = SITE / "math"


class MathNavigationTests(unittest.TestCase):
    def test_each_lesson_defines_terms_and_proves_its_results(self):
        result = re.compile(
            r"^::: \{#(?:thm|prp|lem)-[\w-]+\}\n## [^\n]+\n\n"
            r"(?:(?!^:::).)+?^:::\s+::: \{\.proof\}\n"
            r"(?:(?!^:::).)+?^:::$", re.M | re.S
        )
        for page in MATH.glob("*/*.qmd"):
            if page.stem == "index":
                continue
            with self.subTest(page=page.name):
                lesson = page.read_text(encoding="utf-8").split("## 理解を確かめる", 1)[0]
                self.assertRegex(lesson, r"(?m)^::: \{#def-[\w-]+\}\n## [^\n]+\n\n\S")
                claims = re.findall(r"^::: \{#(?:thm|prp|lem)-", lesson, re.M)
                self.assertTrue(claims)
                self.assertEqual(len(result.findall(lesson)), len(claims))
                self.assertEqual(lesson.count("::: {.proof}"), len(claims))

    def test_every_lesson_appears_once_in_the_same_order(self):
        index = (MATH / "index.qmd").read_text(encoding="utf-8")
        entries = re.findall(r"^- \[(.+?)\]\(([\w/-]+\.qmd)\)", index, re.M)
        names = [name for _, name in entries]
        self.assertCountEqual(names, [p.relative_to(MATH).as_posix() for p in MATH.glob("*/*.qmd") if p.stem != "index"])
        config = (SITE / "_quarto.yml").read_text(encoding="utf-8")
        sidebar = re.findall(r"^ +- math/([\w/-]+\.qmd)$", config, re.M)
        self.assertEqual(sidebar, ["index.qmd", *names])
        for title, name in entries:
            with self.subTest(name=name):
                source = (MATH / name).read_text(encoding="utf-8")
                self.assertIn(f"title: {title}\n", source)
                self.assertIn("](index.qmd)", source.split("::: {.reading-links}")[-1])

    def test_every_lesson_has_an_exercise_solution_and_neighbor_links(self):
        index = (MATH / "index.qmd").read_text(encoding="utf-8")
        for section in index.split("\n## ")[1:]:
            names = re.findall(r"^- \[.+?\]\(([\w/-]+\.qmd)\)", section, re.M)
            for i, name in enumerate(names):
                with self.subTest(name=name):
                    source = (MATH / name).read_text(encoding="utf-8")
                    body, footer = source.rsplit("::: {.reading-links}", 1)
                    exercise = body.split("## 理解を確かめる", 1)[1]
                    self.assertIn("## 考え方と答え", exercise)
                    for neighbor in names[max(0, i - 1):i] + names[i + 1:i + 2]:
                        self.assertIn(f"]({Path(neighbor).name})", footer)

    def test_visual_labels_match_embedded_experiments_and_figures(self):
        index = (MATH / "index.qmd").read_text(encoding="utf-8")
        for line in index.splitlines():
            entry = re.match(r"^- \[.+?\]\(([\w/-]+\.qmd)\)", line)
            if not entry:
                continue
            with self.subTest(page=entry[1]):
                source = (MATH / entry[1]).read_text(encoding="utf-8")
                figures = re.findall(r"\]\(([\w./-]+/(?:figures|images)/[^)]+)\)", source)
                self.assertEqual("[操作実験]{.math-visual-tag}" in line,
                                 "data-analytical=" in source)
                self.assertEqual("[図解]{.math-visual-tag}" in line, bool(figures))
                for figure in figures:
                    self.assertTrue(((MATH / entry[1]).parent / figure).is_file())

    def test_published_counts_match_the_index(self):
        index = (MATH / "index.qmd").read_text(encoding="utf-8")
        groups = len(re.findall(r"^## ", index, re.M))
        lessons = len(re.findall(r"^- \[", index, re.M))
        for path in (SITE / "index.qmd", SITE.parent / "README.md"):
            self.assertIn(f"{groups}分野{lessons}項目", path.read_text(encoding="utf-8"))

    def test_lesson_links_and_explicit_anchors_exist(self):
        for page in MATH.glob("*/*.qmd"):
            source = page.read_text(encoding="utf-8")
            for name, anchor in re.findall(r"\]\(([\w./-]+\.qmd)(?:#([\w-]+))?\)", source):
                with self.subTest(page=page.name, name=name, anchor=anchor):
                    target = page.parent / name
                    self.assertTrue(target.is_file())
                    if anchor:
                        self.assertRegex(target.read_text(encoding="utf-8"),
                                         r"\{#" + re.escape(anchor) + r"[\s}]")
