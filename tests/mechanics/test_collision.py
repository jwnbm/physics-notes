import unittest

from models.mechanics.collision import disk_collision


class CollisionTests(unittest.TestCase):
    def test_momenta_at_45_degrees(self):
        case = disk_collision(45, 1)
        for key, expected in [("a", (1, -2)), ("b", (2, 2))]:
            for value, component in zip(case[key], expected):
                self.assertAlmostEqual(value, component)

    def test_head_on_examples(self):
        for e, va, vb in [(1, -1, 2), (0.5, 0, 1.5), (0, 1, 1)]:
            case = disk_collision(0, e)
            self.assertEqual(case["a"], [va, 0])
            self.assertEqual(case["b"], [2 * vb, 0])

    def test_vector_balance_normal_restitution_and_energy(self):
        for angle in range(-60, 61, 5):
            for step in range(11):
                e = step / 10
                case = disk_collision(angle, e)
                nx, ny = case["normal"]
                ax, ay = case["a"]
                bx, by = case["b"]
                self.assertAlmostEqual(ax + bx, 3)
                self.assertAlmostEqual(ay + by, 0)
                self.assertAlmostEqual(bx * ny - by * nx, 0)
                separating = (bx / 2 - ax) * nx + (by / 2 - ay) * ny
                self.assertAlmostEqual(separating, 3 * e * nx)
                energy = (ax**2 + ay**2) / 2 + (bx**2 + by**2) / 4
                self.assertAlmostEqual(4.5 - energy, 3 * (1 - e**2) * nx**2)
