import subprocess, sys
tests=[("Hello :)","Hello 🙂"),("Goodbye :(","Goodbye 🙁"),
       ("Hello :) Goodbye :(","Hello 🙂 Goodbye 🙁"),("Nothing changes","Nothing changes")]
def run(inp):
    p=subprocess.run([sys.executable,"faces.py"],input=inp+"\n",text=True,capture_output=True,timeout=3)
    return p.stdout.strip(),p.stderr.strip(),p.returncode
print("🧪 Testing faces.py...\n"); passed=0
for n,(inp,expected) in enumerate(tests,1):
    try: got,err,code=run(inp); ok=code==0 and got==expected
    except subprocess.TimeoutExpired: got,err,ok="TIMEOUT","",False
    if ok: passed+=1; print(f"✅ Test {n} passed")
    else:
        print(f"❌ Test {n} failed\n   Input:    {inp!r}\n   Expected: {expected!r}\n   Received: {got!r}")
        if err: print(f"   Error:    {err.splitlines()[-1]}")
print(f"\nScore: {passed} / {len(tests)}")
