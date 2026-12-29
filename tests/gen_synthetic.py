"""Synthetic listings plus expected figures counted here, never by the page. Usage: gen_synthetic.py out.json"""
import datetime as dt, json, random, sys
random.seed(7)
T = dt.datetime.now(dt.timezone(dt.timedelta(hours=8))).date(); d = lambda n: (T + dt.timedelta(days=n)).isoformat()
B = ["Nursing", "Professional Teachers", "Agricultural and Biosystems Engineering", "Accountancy", "Speech-Language Pathology"]
M = {"Online": "Online through Zoom platform", "In Person": "Synth Conference Hall, Fourth Floor, Synth Regional Hospital, San Fernando City, La Union", "Hybrid": "Face to face and Zoom", "Not Shown": ""}
P = []
for i in range(180):
    s = random.choice([-20, 0, 3, 14, 15, 40, 75]); m = random.choice(list(M))
    P.append(dict(no=f"SYN-2026-{i:03d}-{1000+i}", title=("=Synth <b>formula</b> title" if i == 5 else f"Synth Comprehensive Interprofessional Competency Development Program for Practitioners {i}"),
        provider=f"Synth Regional Hospital and Medical Center Continuing Education Department {i % 23}", board=random.choice(B), units=random.choice([None, 1.5, 8, 45]), hours=random.choice([None, 1, 8, 240]),
        start=d(s), end=d(max(s, 0) + random.choice([0, 0, 30])), access=random.choice(["Open to All", "Public", "In-House"]), id=f"syn{i}%3d", venue=M[m], mode=m))
P.append({**P[0], "no": "SYN-ENDED", "start": d(-9), "end": d(-1)})
L = [p for p in P if p["end"] >= d(0)]; o = [p for p in L if p["access"] != "In-House"]
soon = lambda p: d(0) <= p["start"] <= d(14)
nur = [p for p in o if p["board"] == "Nursing"]; two = [p for p in o if p["board"] in ("Nursing", "Accountancy")]
exp = dict(total=len(L), open=len(o), open_online=sum(p["mode"] == "Online" for p in o), open_person=sum(p["mode"] == "In Person" for p in o), open_soon=sum(map(soon, o)), inhouse=len(L) - len(o),
           nursing=len(nur), nursing_online=sum(p["mode"] == "Online" for p in nur), two=len(two), online_acct_option=sum(p["mode"] == "Online" and p["board"] == "Accountancy" for p in o), started=sum(p["start"] < d(0) for p in o))
json.dump(dict(data=dict(updated=d(-5) + "T06:00+08:00", programs=P), exp=exp), open(sys.argv[1], "w", encoding="utf-8")); print(exp)
