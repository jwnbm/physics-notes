from math import hypot
import unittest

from models.mechanics.rotation import central_force_lab


class RungeLenzTests(unittest.TestCase):
    def test_eccentricity_vector_points_to_periapsis_throughout_each_orbit(self):
        lab = central_force_lab()
        mu = lab["strength"]
        for eccentricity, states in lab["cases"].items():
            for x, y, vx, vy in states:
                r = hypot(x, y)
                h = x*vy - y*vx
                ex, ey = vy*h/mu - x/r, -vx*h/mu - y/r
                self.assertAlmostEqual(ex, float(eccentricity))
                self.assertAlmostEqual(ey, 0)
                self.assertAlmostEqual(r + ex*x + ey*y, h*h/mu)
                energy = (vx*vx + vy*vy)/2 - mu/r
                self.assertAlmostEqual(ex*ex + ey*ey, 1 + 2*energy*h*h/mu**2)

    def test_velocity_circle_in_example_nine(self):
        lab = central_force_lab()
        for _, _, vx, vy in lab["cases"]["0.6"]:
            self.assertAlmostEqual(hypot(vx, vy - 1.5), 2.5)
