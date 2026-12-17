import subprocess, sys

tests = [
    ("HELLO", "hello"),
    ("THIS IS CS50", "this is cs50"),
    ("Hello, WORLD!", "hello, world!"),
    ("123 ABC", "123 abc"),
]

def run(inp):
    p = subprocess.run([sys.executable, "indoor.py"], input=inp+"\n",
                       text=True, capture_output=True, timeout=3)
    return p.stdout.strip(), p.stderr.strip(), p.returncode

print("🧪 Testing indoor.py...\n")
passed = 0
for n, (inp, expected) in enumerate(tests, 1):
    try:
        got, err, code = run(inp)
        ok = code == 0 and got == expected
    except subprocess.TimeoutExpired:
        got, err, ok = "TIMEOUT", "", False
    if ok:
        passed += 1
        print(f"✅ Test {n} passed")
    else:
        print(f"❌ Test {n} failed")
        print(f"   Input:    {inp!r}")
        print(f"   Expected: {expected!r}")
        print(f"   Received: {got!r}")
        if err: print(f"   Error:    {err.splitlines()[-1]}")
print(f"\nScore: {passed} / {len(tests)}")
