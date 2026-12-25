import re
import unittest
from pathlib import Path


SITE = Path(__file__).resolve().parents[2] / "site"
BOOKS = {
    "newtonian": ("Ⅰ", 18),
    "waves": ("Ⅱ", 17),
    "analytical": ("Ⅲ", 20),
    "dynamical-systems": ("Ⅳ", 5),
    "geometric": ("Ⅴ", 13),
    "integrable": ("Ⅵ", 11),
    "nonlinear": ("Ⅶ", 8),
    "celestial": ("Ⅷ", 7),
    "continuum": ("Ⅸ", 17),
    "nonsmooth": ("Ⅹ", 5),
    "stochastic": ("Ⅺ", 5),
    "inverse": ("Ⅻ", 6),
}


def chapters(folder):
    index = (SITE / "mechanics" / folder / "index.qmd").read_text(encoding="utf-8")
    for number, title, link in re.findall(r"^\[第(\d+)章　(.+?)\]\((.+?\.qmd)\)", index, re.M):
        yield int(number), title, (SITE / "mechanics" / folder / link).resolve()


class ChapterNavigationTests(unittest.TestCase):
    def test_learning_map_and_chapter_guides_link_both_ways(self):
        roadmap = (SITE / "mechanics/map.qmd").read_text(encoding="utf-8")
        visited = set()
        for folder in BOOKS:
            self.assertIn(f"({folder}/index.qmd)", roadmap)
            for _, _, path in chapters(folder):
                with self.subTest(chapter=path):
                    self.assertNotIn(path, visited)
                    visited.add(path)
                    source = path.read_text(encoding="utf-8")
                    guide = source.split("::: {.chapter-guide}")[1].split(":::")[0]
                    self.assertIn("**前提**", guide)
                    self.assertIn("**到達目標**", guide)
                    self.assertIn("../map.qmd", source)
                    math = re.search(r"\((\.\./\.\./math/[\w/-]+\.qmd)\)", guide)[1]
                    lesson = (path.parent / math).read_text(encoding="utf-8")
                    self.assertIn(f"(../../{path.relative_to(SITE).as_posix()})", lesson)
                    self.assertIn("## 理解を確かめる", source)
                    self.assertIn("## 考え方と答え", source)

    def test_links_to_lessons_and_sections_resolve(self):
        pages = [p for p in SITE.rglob("*.qmd")
                 if not any(part.startswith(("_", ".")) for part in p.relative_to(SITE).parts)]
        for page in pages:
            source = page.read_text(encoding="utf-8")
            for name, anchor in re.findall(r"\]\(((?:[\w./-]+\.qmd)?)(?:#([\w-]+))?\)", source):
                with self.subTest(page=page.name, name=name, anchor=anchor):
                    target = page.parent / name if name else page
                    self.assertTrue(target.is_file())
                    if anchor:
                        self.assertRegex(target.read_text(encoding="utf-8"),
                                         r'(?:\{[^}]*#|id=")' + re.escape(anchor) + r'[\s}"]')

    def test_numbered_references_follow_chapters_across_volumes(self):
        numbers = {}
        for folder, (volume, _) in BOOKS.items():
            for number, _, path in chapters(folder):
                numbers[path] = (volume, number)
        for page, (current, _) in numbers.items():
            source = page.read_text(encoding="utf-8")
            for volume, number, link in re.findall(
                r"\[(?:第([Ⅰ-Ⅻ])編)?第(\d+)章[^\]]*\]\(([\w./-]+\.qmd)(?:#[\w-]+)?\)", source
            ):
                target = (page.parent / link).resolve()
                if target in numbers:
                    with self.subTest(page=page.name, link=link):
                        self.assertEqual((volume or current, int(number)), numbers[target])

    def test_new_labs_load_the_scene_before_the_player(self):
        for path, scene in [
            ("waves/drive", "peaks"), ("dynamical-systems/cycles", "cycle"),
            ("geometric/bundles", "dual"), ("nonsmooth/impact", "zeno"),
            ("stochastic/correlation", "msd"), ("inverse/data", "fit"),
        ]:
            source = (SITE / "mechanics" / (path + ".qmd")).read_text(encoding="utf-8")
            self.assertIn(f'data-analytical="{scene}"', source)
            self.assertLess(source.index("mechanics-labs.js"), source.index("analytical-labs.js"))
            catalog = (SITE / "mechanics/experiments.qmd").read_text(encoding="utf-8")
            self.assertIn(f"({path}.qmd#lab-{scene})", catalog)

    def test_mechanics_groups_the_volumes_and_examples(self):
        config = (SITE / "_quarto.yml").read_text(encoding="utf-8")
        group = config.split("    - id: mechanics")[1].split("    - id: math")[0]
        sections = re.findall(r"^        - section: (\S+)", group, re.M)
        volumes = [f"第{volume}編" for volume, _ in BOOKS.values()]
        self.assertEqual(sections, [*volumes, "運動の例"])
        home = (SITE / "index.qmd").read_text(encoding="utf-8")
        self.assertIn("](mechanics/index.qmd)", home)
        mechanics = (SITE / "mechanics/index.qmd").read_text(encoding="utf-8")
        links = re.findall(r"^\[第.編　.+?\]\(([\w-]+/index\.qmd)\)", mechanics, re.M)
        self.assertEqual(links, [f"{folder}/index.qmd" for folder in BOOKS])
        self.assertIn("](examples/index.qmd)", mechanics)

    def test_research_and_references_stay_last(self):
        config = (SITE / "_quarto.yml").read_text(encoding="utf-8")
        sidebar = config.split("  sidebar:\n", 1)[1].split("\nformat:", 1)[0]
        self.assertTrue(sidebar.rstrip().endswith(
            "\n        - research/index.qmd\n        - references/index.qmd"))
        home = (SITE / "index.qmd").read_text(encoding="utf-8")
        self.assertIn("](research/index.qmd)", home.rsplit("\n## ", 1)[1].splitlines()[0])

    def test_research_topics_and_references_link_both_ways(self):
        guide = (SITE / "research/index.qmd").read_text(encoding="utf-8")
        topics, references = guide.split("## 参考文献")
        papers = dict(re.findall(r"::: \{#refpaper-([\w-]+)\}\n(.*?)\n:::", references, re.S))
        cited = set()
        for target, anchor in re.findall(r"\]\(([\w./-]+\.qmd)#([\w-]+)\)", topics):
            chapter = (SITE / "research" / target).read_text(encoding="utf-8")
            section = chapter.split("{#" + anchor + "}", 1)[1].split("\n## ", 1)[0]
            ids = re.findall(r"research/index\.qmd#refpaper-([\w-]+)", section)
            self.assertTrue(ids, target)
            for paper in ids:
                cited.add(paper)
                entry = papers[paper]
                self.assertIn(f"({target}#{anchor})", entry)
                self.assertRegex(entry, r"https://arxiv.org/abs/\d{4}\.\d{4,5}v\d+")
                for url in re.findall(r"\]\((https://[^)]+)\)", entry):
                    self.assertIn(url, section)
        self.assertEqual(cited, set(papers))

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
                    self.assertIn(SITE / "mechanics" / folder / "index.qmd", targets)
                    for neighbor in (n - 1, n + 1):
                        if 1 <= neighbor <= len(rows):
                            self.assertIn(rows[neighbor - 1][2], targets)

    def test_foundation_chapters_end_with_summary_and_practice(self):
        for folder in ("newtonian", "analytical"):
            for _, _, path in chapters(folder):
                with self.subTest(chapter=path.stem):
                    source = path.read_text(encoding="utf-8")
                    headings = ["## この章の要点", "## 自習", "## 理解を確かめる", "## 考え方と答え"]
                    positions = [source.index(h) for h in headings]
                    self.assertEqual(positions, sorted(positions))
