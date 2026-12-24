import math
import re
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch
from xml.etree import ElementTree

import figure_svg
from math_figures import Chart, math_charts


SITE = Path(__file__).resolve().parents[1] / "site"


class MathFigureTests(unittest.TestCase):
    def test_generated_plots_match_lesson_images_and_have_alt_text(self):
        images = []
        for lesson in (SITE / "math").glob("*.qmd"):
            for line in lesson.read_text(encoding="utf-8").splitlines():
                if "../figures/plot-" in line:
                    self.assertRegex(line, r'fig-alt="[^"]+"', lesson.name)
                    images.append(re.search(r"plot-[\w-]+\.svg", line)[0])
        self.assertTrue(images)
        with TemporaryDirectory() as temp, patch.object(figure_svg, "OUTPUT", Path(temp)):
            math_charts()
            self.assertCountEqual(images, [p.name for p in Path(temp).glob("*.svg")])
            for name in images:
                with self.subTest(name=name):
                    plot = Path(temp) / name
                    svg = ElementTree.parse(plot).getroot()
                    self.assertTrue(svg.findtext("{*}title"))
                    self.assertEqual(plot.read_text(encoding="utf-8"),
                                     (SITE / "figures" / name).read_text(encoding="utf-8"))

    def test_all_samples_are_finite_and_within_the_axes(self):
        def checked(axis, transform):
            def check(chart, value):
                self.assertTrue(math.isfinite(value))
                self.assertGreaterEqual(value, getattr(chart, axis + "min") - 1e-12)
                self.assertLessEqual(value, getattr(chart, axis + "max") + 1e-12)
                return transform(chart, value)
            return check

        with patch.object(Chart, "x", checked("x", Chart.x)), \
                patch.object(Chart, "y", checked("y", Chart.y)), \
                patch.object(figure_svg.Figure, "save"):
            math_charts()
