# CS50P PSet 0 - Tip: Local Tests
# Put this file in the same folder as tip.py.
# Run: python3 test_tip.py

import ast
from pathlib import Path

def load_functions():
    source = Path("tip.py").read_text(encoding="utf-8")
    tree = ast.parse(source)
    tree.body = [n for n in tree.body if isinstance(n, ast.FunctionDef)]
    ns = {}
    exec(compile(tree, "tip.py", "exec"), ns)
    return ns["dollars_to_float"], ns["percent_to_float"]

def check(label, actual, expected):
    ok = abs(actual - expected) < 0.000001
    print(("✓ " if ok else "✗ ") + label)
    if not ok:
        print(f"  Expected: {expected}")
        print(f"  Got:      {actual}")
    return ok

try:
    dollars_to_float, percent_to_float = load_functions()
except Exception as e:
    print(f"Could not load tip.py: {type(e).__name__}: {e}")
    raise SystemExit

print("=== dollars_to_float() ===")
results = [
    check("$1.00 -> 1.0", dollars_to_float("$1.00"), 1.0),
    check("$15.00 -> 15.0", dollars_to_float("$15.00"), 15.0),
    check("$100.00 -> 100.0", dollars_to_float("$100.00"), 100.0),
    check("$12.50 -> 12.5", dollars_to_float("$12.50"), 12.5),
]

print("\n=== percent_to_float() ===")
results += [
    check("15% -> 0.15", percent_to_float("15%"), 0.15),
    check("20% -> 0.20", percent_to_float("20%"), 0.20),
    check("25% -> 0.25", percent_to_float("25%"), 0.25),
    check("18% -> 0.18", percent_to_float("18%"), 0.18),
]

print("\n==============================")
print(f"Score: {sum(results)}/{len(results)}")
print("✓ All tests passed!" if all(results) else "Keep debugging the conversion functions.")
