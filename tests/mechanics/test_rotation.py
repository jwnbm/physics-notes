from math import hypot, pi, radians, sin, sqrt
import unittest

from models.mechanics.rotation import central_force_lab, rolling_lab


class RotationTests(unittest.TestCase):
    def test_race_order_and_energy_on_each_slope(self):
        lab = rolling_lab()
        for angle, cases in lab["cases"].items():
            arrivals = [case["arrival"] for case in cases]
            self.assertEqual(arrivals, sorted(set(arrivals)))
            for case in cases:
                a = case["acceleration"]
                for fraction in (0, 0.25, 0.5, 1):
                    t = case["arrival"] * fraction
                    distance = a * t**2 / 2
                    kinetic = (1 + case["factor"]) * (a * t)**2 / 2
                    self.assertAlmostEqual(kinetic, lab["gravity"] * distance * sin(radians(angle)))
                self.assertAlmostEqual(distance, lab["length"])

    def test_orbits_conserve_angular_momentum_and_energy_per_unit_mass(self):
        lab = central_force_lab()
        for eccentricity, states in lab["cases"].items():
            e = float(eccentricity)
            a, mu = lab["axis"], lab["strength"]
            h = sqrt(mu * a * (1 - e**2))
            self.assertAlmostEqual(h * lab["period"] / 2, pi * a**2 * sqrt(1 - e**2))
            for x, y, vx, vy in states:
                self.assertAlmostEqual(x*vy - y*vx, h)
                self.assertAlmostEqual((vx**2 + vy**2)/2 - mu/hypot(x, y), -mu/(2*a))
            for start, end in zip(states[0], states[-1]):
                self.assertAlmostEqual(start, end)

    def test_equal_time_sectors_at_near_and_far_points(self):
        states = central_force_lab()["cases"]["0.6"]
        def area(start):
            return sum(states[i][0]*states[i+1][1] - states[i][1]*states[i+1][0]
                       for i in range(start, start+60)) / 2
        self.assertAlmostEqual(area(0), area(360), delta=0.001)
        self.assertAlmostEqual(states[0][3], 4)
        self.assertAlmostEqual(states[360][3], -1)
