"""Run with: python test.py  (no extra installation needed)."""
import unittest
from starter import STUDENTS, rank_students, find_at_risk, add_bonus


class StudentPerformanceTests(unittest.TestCase):
    def test_rank_students(self):
        self.assertEqual(rank_students(STUDENTS), [
            ("David", 96), ("Alice", 85), ("Charlie", 78),
            ("Bob", 52), ("Emma", 43),
        ])

    def test_rank_students_different_data(self):
        self.assertEqual(rank_students([("Zoe", 15), ("Amy", 80)]),
                         [("Amy", 80), ("Zoe", 15)])

    def test_at_risk(self):
        self.assertEqual(find_at_risk(STUDENTS), ["Bob", "Emma"])

    def test_at_risk_boundary(self):
        self.assertEqual(find_at_risk([("A", 60), ("B", 59)]), ["B"])

    def test_bonus(self):
        self.assertEqual(add_bonus([78, 52, 85, 43, 96]), [83, 57, 90, 48, 101])

    def test_bonus_empty(self):
        self.assertEqual(add_bonus([]), [])


if __name__ == "__main__":
    unittest.main(verbosity=2)
