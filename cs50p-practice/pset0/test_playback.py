import subprocess, sys
tests=[("This is CS50","This...is...CS50"),
       ("This is our week on functions","This...is...our...week...on...functions"),
       ("Hello world","Hello...world"),
       ("one two three four","one...two...three...four")]
def run(inp):
    p=subprocess.run([sys.executable,"playback.py"],input=inp+"\n",text=True,capture_output=True,timeout=3)
    return p.stdout.strip(),p.stderr.strip(),p.returncode
print("🧪 Testing playback.py...\n"); passed=0
for n,(inp,expected) in enumerate(tests,1):
    try: got,err,code=run(inp); ok=code==0 and got==expected
    except subprocess.TimeoutExpired: got,err,ok="TIMEOUT","",False
    if ok: passed+=1; print(f"✅ Test {n} passed")
    else:
        print(f"❌ Test {n} failed\n   Input:    {inp!r}\n   Expected: {expected!r}\n   Received: {got!r}")
        if err: print(f"   Error:    {err.splitlines()[-1]}")
print(f"\nScore: {passed} / {len(tests)}")
