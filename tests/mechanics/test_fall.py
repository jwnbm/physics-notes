import unittest
from math import sqrt

from models.mechanics.fall import (
    GRAVITY,
    LINEAR_DRAG,
    QUADRATIC_DRAG,
    drag_distances,
    drag_speeds,
    free_fall,
    landing_time,
    terminal_speeds,
)


class FallTests(unittest.TestCase):
    def test_landing_is_at_ground_with_downward_velocity(self):
        for height in (20, 40):
            for velocity in (-5, 0, 5):
                time = landing_time(height, velocity)
                position, impact = free_fall(height, velocity, time)
                self.assertGreater(time, 0)
                self.assertAlmostEqual(position, 0)
                self.assertAlmostEqual(impact, -sqrt(velocity**2 + 2 * GRAVITY * height))

    def test_landing_times_from_twenty_metres(self):
        times = [round(landing_time(20, velocity), 2) for velocity in (-5, 0, 5)]
        self.assertEqual(times, [1.57, 2.02, 2.59])

    def test_terminal_drag_balances_weight(self):
        for mass in (0.5, 1, 2):
            linear, quadratic = terminal_speeds(mass)
            self.assertAlmostEqual(LINEAR_DRAG * linear, mass * GRAVITY)
            self.assertAlmostEqual(QUADRATIC_DRAG * quadratic**2, mass * GRAVITY)

    def test_speeds_obey_equations_of_motion(self):
        step = 1e-5
        for mass in (0.5, 1, 2):
            self.assertEqual(drag_speeds(mass, 0), (0, 0))
            for time in (0.1, 1, 6):
                before = drag_speeds(mass, time - step)
                after = drag_speeds(mass, time + step)
                linear, quadratic = drag_speeds(mass, time)
                forces = (LINEAR_DRAG * linear, QUADRATIC_DRAG * quadratic**2)
                for i, drag in enumerate(forces):
                    acceleration = (after[i] - before[i]) / (2 * step)
                    self.assertAlmostEqual(mass * acceleration, mass * GRAVITY - drag)

    def test_one_kilogram_after_one_second(self):
        self.assertEqual([round(v, 2) for v in drag_speeds(1, 1)], [6.25, 7.53])

    def test_distance_derivatives_match_each_drag_model(self):
        step = 1e-5
        for mass in (0.5, 1, 2):
            self.assertEqual(drag_distances(mass, 0), (0, 0))
            for time in (0.1, 1, 6):
                before = drag_distances(mass, time - step)
                after = drag_distances(mass, time + step)
                for i, speed in enumerate(drag_speeds(mass, time)):
                    self.assertAlmostEqual((after[i] - before[i]) / (2 * step), speed)
