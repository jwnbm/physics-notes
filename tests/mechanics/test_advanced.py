from math import cos, hypot, pi, sin, sqrt
import unittest

from models.mechanics.advanced import G, INERTIA, STEPS, experiments


class AdvancedTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.labs = experiments()

    def cases(self, name):
        return self.labs[name]["cases"]

    def test_projection_has_constant_radius_and_quarter_cycle_phase(self):
        for case in self.cases("projection"):
            for x, y in case["rows"]:
                self.assertAlmostEqual(hypot(x, y), 1)
            self.assertAlmostEqual(case["rows"][STEPS//8][1], 1)

    def test_pendulum_period_against_arithmetic_geometric_mean(self):
        for case in self.cases("pendulum"):
            samples = case["rows"]
            a, b = 1, cos(samples[0][0]*pi/360)
            for _ in range(8):
                a, b = (a+b)/2, sqrt(a*b)
            expected = 2*pi/(sqrt(G)*a)
            i = next(i for i, (q, _) in enumerate(samples) if q <= 0)
            q, r = samples[i-1][0], samples[i][0]
            self.assertAlmostEqual(4*(i-1+q/(q-r))*case["duration"]/STEPS,
                                   expected, delta=0.00002)

    def test_tunnel_chords_share_the_same_travel_time(self):
        for case in self.cases("tunnel"):
            self.assertAlmostEqual(case["duration"]/120, 42.2, delta=.05)
            amplitude = case["rows"][0][0]
            self.assertAlmostEqual(case["rows"][STEPS//2][0], -amplitude)
            for s, v in case["rows"]:
                self.assertAlmostEqual(s*s+v*v, amplitude**2)

    def test_rotating_coordinates_transform_back_to_uniform_motion(self):
        for case in self.cases("turntable"):
            for i, (x, y, q) in enumerate(case["rows"]):
                self.assertAlmostEqual(x*cos(q)-y*sin(q), 2*i/STEPS)
                self.assertAlmostEqual(x*sin(q)+y*cos(q), 0)

    def test_elevator_reaches_rest_and_weight_returns_to_normal(self):
        for case in self.cases("elevator"):
            a = case["rows"][0][0]
            self.assertEqual(case["rows"][-1], [0, 0, 3*a])
            self.assertEqual(case["rows"][STEPS//2], [0, a, 2*a])
            self.assertAlmostEqual(case["rows"][7*STEPS//10][0], -a)

    def test_optimal_pivot_agrees_with_reference_rod(self):
        for rod, reference in self.cases("physical-pendulum")[2]["rows"]:
            self.assertAlmostEqual(rod, reference)

    def test_precession_balances_gravitational_torque(self):
        for case in self.cases("precession"):
            rate = 2*pi/case["duration"]
            for x, y, phi, psi, z in case["rows"]:
                self.assertAlmostEqual(rate*hypot(x, y), sqrt(.5))
                self.assertAlmostEqual(z, case["rows"][0][-1])

    def test_free_rotation_preserves_orientation_norm_energy_and_angular_momentum(self):
        for case in self.cases("intermediate-axis"):
            initial = case["rows"][0]
            momentum = [i*w for i, w in zip(INERTIA, initial)]
            energy = sum(l*w for l, w in zip(momentum, initial))
            for x, y, z, w, a, b, c in case["rows"]:
                self.assertAlmostEqual(hypot(w, a, b, c), 1)
                self.assertAlmostEqual(2*x*x+3*y*y+4*z*z, energy)
                u, v, t = 2*x, 3*y, 4*z
                p, q, r = b*t-c*v, c*u-a*t, a*v-b*u
                space = [u+2*(w*p+b*r-c*q), v+2*(w*q+c*p-a*r), t+2*(w*r+a*q-b*p)]
                for actual, expected in zip(space, momentum):
                    self.assertAlmostEqual(actual, expected, delta=1e-6)

    def test_only_intermediate_axis_flips(self):
        for axis, case in zip([1, 0, 2], self.cases("intermediate-axis")):
            self.assertEqual(min(row[axis] for row in case["rows"]) < 0, axis == 1)

    def test_cycloid_finishes_first_at_the_same_endpoint(self):
        for case in self.cases("brachistochrone"):
            a, b, x, y = case["rows"][-1]
            self.assertAlmostEqual(a, b)
            self.assertAlmostEqual(x, y)
            self.assertEqual(case["rows"][-2][2], x)
            self.assertLess(case["rows"][-2][3], y)

    def test_chain_starts_localized_and_satisfies_fixed_ends(self):
        cases = self.cases("chain")
        for j, u in enumerate(cases[0]["rows"][0][2:]):
            self.assertAlmostEqual(u, float(j == 4))
        for case in cases:
            for row in case["rows"]:
                self.assertAlmostEqual(row[2], 0)
                self.assertAlmostEqual(row[-1], 0)
        for row in cases[2]["rows"]:
            self.assertAlmostEqual(row[10], 0)
