import json
from pathlib import Path
import unittest
from kitcheck import plan


class TestPlan(unittest.TestCase):
    def setUp(self):
        data = json.loads(Path(__file__).with_name("example.json").read_text())
        self.brief, self.stock = data["brief"], data["stock"]

    def test_partial_group_and_repeated_stock(self):
        paper, scissors = plan(self.brief, self.stock)["materials"]
        self.assertEqual((paper["required"], paper["short"], scissors["short"]),(56,6,0))
        self.assertEqual([s["line"] for s in paper["sources"]], [1,3])

    def test_invalid_inputs(self):
        for prop, value in [("sku","UNKNOWN"),("unit","roll"),("students_per_group",1.5),
                            ("students_per_group",0),("count",True)]:
            row = dict(self.brief["items"][0], **{prop:value})
            with self.assertRaises(ValueError):
                plan({"students":17,"items":[row]},self.stock)
        with self.assertRaises(ValueError):
            plan(dict(self.brief,students=0),self.stock)

    def test_exact_inventory(self):
        self.stock["PAPER"]["count"] = 56
        self.assertEqual(plan(self.brief,self.stock)["status"],"covered")
