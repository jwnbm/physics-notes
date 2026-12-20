import unittest
from math import cos, pi, radians, sin, sqrt

from build_lab import projectile_case, resonance_curves, spring_energy
from models.fall import GRAVITY
from models.oscillation import forced_response, free_response


class MotionTests(unittest.TestCase):
    def test_spring_energy_is_conserved_without_resistance(self):
        for _, position, potential, kinetic in spring_energy(0):
            self.assertAlmostEqual(potential, 2 * position**2, places=6)
            self.assertAlmostEqual(kinetic + potential, 2, places=6)

    def test_spring_energy_loss_equals_work_against_drag(self):
        samples = spring_energy(0.5)
        loss = 0
        for before, after in zip(samples, samples[1:]):
            time, _, potential, kinetic = after
            loss += (before[3] + kinetic) / 2 * (time - before[0])
            self.assertAlmostEqual(2 - potential - kinetic, loss, delta=0.00005)

    def test_scaled_response_at_zero_and_natural_frequency(self):
        for damping in (0.5, 1):
            chart = resonance_curves(damping)
            for curve in chart["curves"]:
                response = curve["response"]
                self.assertAlmostEqual(response[0], 1 / curve["kOverOmega0"])
                self.assertAlmostEqual(response[round(1 / chart["step"])], 1 / damping)

    def test_only_weak_damping_has_a_peak_at_positive_frequency(self):
        chart = resonance_curves(1)
        weak, boundary, strong = chart["curves"]
        self.assertLess(weak["gammaOverOmega0"], 1 / sqrt(2))
        self.assertAlmostEqual(boundary["gammaOverOmega0"], 1 / sqrt(2))
        self.assertGreater(strong["gammaOverOmega0"], 1 / sqrt(2))
        values = weak["response"]
        ratio = values.index(max(values)) * chart["step"]
        self.assertAlmostEqual(ratio, weak["peak"], delta=chart["step"] / 2)
        self.assertAlmostEqual(weak["peak"], sqrt(1 - 0.5 / weak["kOverOmega0"]**2))
        for curve in (boundary, strong):
            self.assertIsNone(curve["peak"])
            values = curve["response"]
            self.assertTrue(all(a > b for a, b in zip(values, values[1:])))

    def test_boundary_response_has_only_a_fourth_power_frequency_term(self):
        chart = resonance_curves(1)
        boundary = chart["curves"][1]
        for index, value in enumerate(boundary["response"]):
            ratio = index * chart["step"]
            self.assertAlmostEqual(value, sqrt(2 / (1 + ratio**4)))

    def test_landing_range_and_velocity(self):
        for speed in (10, 15, 20):
            for angle in (30, 45, 60):
                samples = projectile_case(speed, angle)["samples"]
                time, distance, height, vx, vy = samples[-1]
                theta = radians(angle)
                self.assertGreater(time, samples[-2][0])
                self.assertAlmostEqual(distance, speed**2 * sin(2 * theta) / GRAVITY, places=5)
                self.assertAlmostEqual(height, 0)
                self.assertAlmostEqual(vx, speed * cos(theta), places=5)
                self.assertAlmostEqual(vy, -speed * sin(theta), places=5)

    def test_harmonic_quarter_period(self):
        x, v = free_response(pi / 4, 4, 0, 1, 0)
        self.assertAlmostEqual(x, 0)
        self.assertAlmostEqual(v, -2)

    def test_free_response_in_all_damping_regimes(self):
        step = 1e-5
        for damping in (0.5, 2, 4, 6):
            x, v = free_response(0, 4, damping, 1, 0)
            self.assertAlmostEqual(x, 1)
            self.assertAlmostEqual(v, 0)
            for time in (0.1, 1, 5):
                before = free_response(time - step, 4, damping, 1, 0)
                after = free_response(time + step, 4, damping, 1, 0)
                x, v = free_response(time, 4, damping, 1, 0)
                self.assertAlmostEqual((after[0] - before[0]) / (2 * step), v)
                self.assertAlmostEqual((after[1] - before[1]) / (2 * step), -4 * x - damping * v)

    def test_driven_motion_starts_at_rest_and_obeys_force_balance(self):
        step = 1e-5
        for frequency in (1, 1.87, 2, 3):
            x, v, force = forced_response(0, 1, frequency)
            self.assertAlmostEqual(x, 0)
            self.assertAlmostEqual(v, 0)
            self.assertEqual(force, 1)
            for time in (0.1, 1, 12):
                before = forced_response(time - step, 1, frequency)
                after = forced_response(time + step, 1, frequency)
                x, v, force = forced_response(time, 1, frequency)
                self.assertAlmostEqual(force, cos(frequency * time))
                self.assertAlmostEqual((after[0] - before[0]) / (2 * step), v)
                self.assertAlmostEqual((after[1] - before[1]) / (2 * step), force - v - 4 * x)
