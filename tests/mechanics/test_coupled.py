from math import pi
import unittest

from models.mechanics.oscillation import MASS, coupled_modes


class CoupledModesTests(unittest.TestCase):
    def test_displacement_moves_to_b_and_returns(self):
        lab = coupled_modes()
        self.assertAlmostEqual(lab["duration"], 2*pi)
        plus = lab["symmetric"]["wave"]
        minus = lab["antisymmetric"]["4.5"]["wave"]
        for i, a, b in [(0, 1, 0), (len(plus)//2, 0, 1), (-1, 1, 0)]:
            self.assertAlmostEqual((plus[i]+minus[i])/2, a)
            self.assertAlmostEqual((plus[i]-minus[i])/2, b)

    def test_removing_middle_spring_leaves_b_at_rest(self):
        lab = coupled_modes()
        self.assertEqual(lab["symmetric"]["wave"], lab["antisymmetric"]["0"]["wave"])

    def test_modes_match_spring_forces(self):
        lab = coupled_modes()
        for c, mode in lab["antisymmetric"].items():
            for p, q in zip(lab["symmetric"]["wave"], mode["wave"]):
                a, b = p + q, p - q
                acc = -lab["symmetric"]["omega"]**2*p - mode["omega"]**2*q
                force = -lab["stiffness"]*a + float(c)*(b-a)
                self.assertAlmostEqual(MASS*acc, force)
