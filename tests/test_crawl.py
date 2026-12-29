"""Offline checks of the crawler: merge, removal, expiry and the no-write-on-failure gate. Run: python -I tests/test_crawl.py"""
import datetime as dt, importlib.util as u, json, pathlib, sys, tempfile
sp = u.spec_from_file_location("crawl", pathlib.Path(__file__).resolve().parent.parent / "crawler" / "crawl.py"); c = u.module_from_spec(sp); sp.loader.exec_module(c)
c.OUT = pathlib.Path(tempfile.mkdtemp()) / "programs.json"; T = dt.datetime.now(c.MANILA).date()
def cell(i, fee="FREE", s=5, e=5, acc="Open to All"):
    f = lambda n: (T + dt.timedelta(days=n)).strftime("%b %d, %Y")
    return f"<a href='nameOfProvider.aspx?id=id{i}%3d'><div><h4><b> Synth &amp; Program {i}</b></h4>  <br/> SYN-1-{i} <br/><br/> Synth Center <br/> Nursing <br/> 2.50 units - 3 hours<br/>{f(s)} - {f(e)}<br/>{acc}<br/>{fee}</div></a>"
def run(cells):
    c.page = lambda o: cells(o); c.detail = lambda p: (calls.append(p["no"]), p.update(venue="Zoom"))[1] or p
    sys.argv = ["crawl.py", "--rows", "20"]
    try: c.main(); return 0
    except SystemExit as e: return e.code
def got(): return {p["no"]: p for p in json.loads(c.OUT.read_text("utf-8"))["programs"]}
calls = []; bad = 0
def ok(x, m):
    global bad; bad += not x; print("PASS" if x else "FAIL", m)
one = [cell(1), cell(2, "300"), cell(3, "0"), cell(4, s=-9, e=-1), cell(5, s=-9, e=0), cell(6, "")]
run(lambda o: one); g = got()
ok(set(g) == {"SYN-1-1", "SYN-1-3", "SYN-1-5"}, f"free and current only: {sorted(g)}")
ok(g["SYN-1-1"]["title"] == "Synth & Program 1" and g["SYN-1-1"]["units"] == 2.5 and g["SYN-1-1"]["mode"] == "Online" and g["SYN-1-1"]["provider"] == "Synth Center", "fields read")
calls.clear(); run(lambda o: [cell(1, "500"), cell(7), cell(3, s=9, e=9)]); g = got()
ok(set(g) == {"SYN-1-3", "SYN-1-5", "SYN-1-7"}, f"now-paid removed, older kept: {sorted(g)}")
ok(g["SYN-1-3"]["start"] == (T + dt.timedelta(days=9)).isoformat() and sorted(calls) == ["SYN-1-3", "SYN-1-7"], f"moved date replaced, details read only when needed: {calls}")
before = c.OUT.read_bytes()
ok(run(lambda o: None) not in (0, None) and c.OUT.read_bytes() == before, "portal down: data untouched")
ok(run(lambda o: ["<b>new layout</b>"] * 10) not in (0, None) and c.OUT.read_bytes() == before, "layout changed: data untouched")
sys.exit(bad)
