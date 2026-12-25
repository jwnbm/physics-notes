import unittest
from math import pi

from generators.labs.mechanics import two_body_spring


class TwoBodySpringTests(unittest.TestCase):
    def test_first_quarter_period_in_example_seven(self):
        lab = two_body_spring()
        model = lab["cases"]["1,2,6"]
        self.assertAlmostEqual(model["period"], 2 * pi / 3)
        extension, phase = lab["wave"][50]
        self.assertAlmostEqual(extension, 0)
        exchanged = 0.6 * model["momentumFactor"] * phase
        self.assertAlmostEqual(0.3 + exchanged, 1.5)
        self.assertAlmostEqual(0.6 - exchanged, -0.6)

    def test_relative_energy_and_period_for_each_mass_and_stiffness(self):
        lab = two_body_spring()
        for key, case in lab["cases"].items():
            a, b, k = map(int, key.split(","))
            mu = a * b / (a + b)
            omega = 2 * pi / case["period"]
            self.assertAlmostEqual(mu * omega**2, k)
            for i, (q, phase) in enumerate(lab["wave"]):
                momentum = case["momentumFactor"] * phase
                self.assertAlmostEqual(momentum**2 / (2 * mu) + k * q**2 / 2, k / 2)
                if i % 100 == 0:
                    self.assertAlmostEqual(q, (-1)**(i // 100))
