"""KitCheck inventory tool. No model, network, ordering, or real stock changes."""
import argparse
import json
from pathlib import Path


def quantity(value, minimum):
    if type(value) is not int or value < minimum:
        raise ValueError(f"Expected a whole number of at least {minimum}")
    return value


def plan(brief, stock):
    people = quantity(brief["students"], 1)
    rows = {}
    if not isinstance(brief["items"], list) or not brief["items"]:
        raise ValueError("List at least one item")
    for line, item in enumerate(brief["items"], 1):
        code = item["sku"]
        if not isinstance(code, str) or code not in stock:
            raise ValueError(f"Unknown item on line {line}")
        available = quantity(stock[code]["count"], 0)
        if item["unit"] != stock[code]["unit"]:
            raise ValueError(f"Unit conflict on line {line} for {code}")
        per_group = quantity(item["count"], 1)
        group = quantity(item["students_per_group"], 1)
        required = ((people + group - 1) // group) * per_group
        row = rows.setdefault(code, {"sku":code, "available":available, "required":0,
                                     "unit":item["unit"], "sources":[]})
        row["required"] += required
        row["sources"].append({"line":line, "required":required, "group_size":group})
    for row in rows.values():
        row["short"] = max(0, row["required"] - row["available"])
    return {"status":"shortage" if any(r["short"] for r in rows.values()) else "covered",
            "materials":list(rows.values())}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Check a workshop packing list.")
    parser.add_argument("file", type=Path, nargs="?", default=Path(__file__).with_name("example.json"))
    try:
        data = json.loads(parser.parse_args().file.read_text(encoding="utf-8"))
        print(json.dumps(plan(data["brief"], data["stock"]), indent=2))
    except (KeyError, TypeError, ValueError, OSError) as error:
        parser.error(f"Review input before packing. {error}")
