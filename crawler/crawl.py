#!/usr/bin/env python3
"""Collect free, not-yet-ended CPD programs from the public PRC CPDAS list.

Standard library only. The list is newest first and serves 10 rows per request.
  python -I crawler/crawl.py                 daily run: newest 1,000 records
  python -I crawler/crawl.py --rows 10000    deeper scan
Records are merged into data/programs.json. If the portal can't be read
reliably, nothing is written and the exit code is 1.
"""
import argparse, datetime as dt, html, json, pathlib, re, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

BASE = "https://cpdas.prc.gov.ph/public/"
OUT = pathlib.Path(__file__).resolve().parent.parent / "data" / "programs.json"
MANILA = dt.timezone(dt.timedelta(hours=8))
UA = {"User-Agent": "Mozilla/5.0 (compatible; free-cpd-finder/1.0)"}
DATES = re.compile(r"^(\w{3} \d{2}, \d{4}) - (\w{3} \d{2}, \d{4})$")
ONLINE = re.compile(r"zoom|on-?\s?line|virtual|webinar|video ?-?conferenc|google meet|google classroom|cisco|ms teams|microsoft teams|webex|e-?learning|facebook live|fb live|\blms\b|synchronous", re.I)
HYBRID = re.compile(r"hybrid|blended|face.to.face.*(zoom|online|virtual)|(zoom|online|virtual).*face.to.face", re.I)


def fetch(url, tries=3):
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=45) as r:
                return r.read().decode("utf-8", "replace")
        except Exception as e:  # network errors only end the run after all tries
            err = e
            time.sleep(2 * (k + 1))
    raise RuntimeError(f"{url[:90]}: {err}")


def text(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()


def clean_venue(v):
    """Keep the place, drop meeting links, passcodes, emails and phone numbers."""
    v = re.sub(r"(https?://|www\.|\S*zoom\.us)[^;]*", "Online link", v, flags=re.I)  # links are often broken by spaces
    v = re.sub(r"(/j/\d|\S*pwd=)[^;]*", "", v, flags=re.I)
    v = re.sub(r"\S+@\S+", "", v)
    v = re.sub(r"(meeting|webinar)\s*id\s*(no\.?)?\s*[:#-]?\s*[\d ]{8,16}", "", v, flags=re.I)
    v = re.sub(r"pass\s?(code|word)\s*[:#-]?\s*\S+", "", v, flags=re.I)
    v = re.sub(r"(\+63|\b09)[\d\s-]{8,13}", "", v)
    return re.sub(r"\s+", " ", v).strip(" ;,/-")


def is_free(fee):
    f = fee.lower().replace("₱", "").replace("php", "").strip()
    return bool(re.fullmatch(r"(free|free of charge|free registration|0+(\.0+)?)", f))


def parse_row(cell):
    """One list entry -> dict, or None when its layout is not the expected one."""
    link = re.search(r"href='(nameOfProvider\.aspx\?id=[^']+)'", cell)
    title = re.search(r"<b>(.*?)</b>", cell, re.S)
    parts = [text(p) for p in re.split(r"<br\s*/?>", cell.split("</h4>")[-1])]
    parts = [p for p in parts if p]
    i = next((n for n, p in enumerate(parts) if DATES.match(p)), None)
    if not link or not title or i is None or i < 4 or len(parts) < i + 2:
        return None
    a, b = (dt.datetime.strptime(x, "%b %d, %Y").date().isoformat() for x in DATES.match(parts[i]).groups())
    units = re.search(r"([\d.]+)\s*units", parts[i - 1])
    hours = re.search(r"([\d.]+)\s*hours", parts[i - 1])
    return {"no": parts[0], "title": text(title.group(1)), "provider": " ".join(parts[1:i - 2]),
            "board": parts[i - 2], "units": float(units.group(1)) if units else None,
            "hours": float(hours.group(1)) if hours else None, "start": a, "end": b,
            "access": parts[i + 1], "fee": parts[i + 2] if len(parts) > i + 2 else "", "id": link.group(1).split("id=")[1]}


def page(offset):
    q = dict(dtTitle="programs", title="", profession="", provider="", sEcho=1, iColumns=1, iDisplayStart=offset,
             iDisplayLength=10, mDataProp_0="col1", sSearch="", iSortCol_0=0, sSortDir_0="asc", iSortingCols=1)
    try:
        return [r["col1"] for r in json.loads(fetch(BASE + "ProgramsTableHandler.ashx?" + urllib.parse.urlencode(q)))["aaData"]]
    except Exception as e:
        print("page failed", offset, e, file=sys.stderr)
        return None


def detail(p):
    """Venue and activity type from the program page (no personal contact data is read)."""
    try:
        s = fetch(BASE + "nameOfProvider.aspx?id=" + p["id"])
        m = re.search(r"<th[^>]*>\s*Attendance.*?<tbody[^>]*>(.*?)</tbody>", s, re.S | re.I)
        rows = re.findall(r"<tr[^>]*>(.*?)(?=<tr|$)", m.group(1), re.S) if m else []
        cells = [[text(c) for c in re.findall(r"<td[^>]*>(.*?)</td>", r, re.S)] for r in rows]
        venues = list(dict.fromkeys(c[1] for c in cells if len(c) > 1 and c[1]))
        p["venue"] = clean_venue("; ".join(venues))[:240]
    except Exception as e:
        print("detail failed", p["no"], e, file=sys.stderr)
    return p


def mode(venue):
    if not venue:
        return "Not Shown"
    return "Hybrid" if HYBRID.search(venue) else "Online" if ONLINE.search(venue) else "In Person"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--rows", type=int, default=1000)
    ap.add_argument("--workers", type=int, default=2)
    a = ap.parse_args()
    now = dt.datetime.now(MANILA)
    today = now.date().isoformat()
    old = json.loads(OUT.read_text("utf-8")) if OUT.exists() else {"programs": [], "deepest": 0}
    with ThreadPoolExecutor(a.workers) as ex:
        pages = list(ex.map(page, range(0, a.rows, 10)))
    good = [p for p in pages if p]
    cells = [c for p in good for c in p]
    seen = [parse_row(c) for c in cells]
    bad = seen.count(None)
    print(f"pages {len(good)}/{len(pages)} rows {len(cells)} unreadable {bad}")
    if len(good) < 0.95 * len(pages) or not cells or bad > 0.05 * len(cells):
        sys.exit("Portal not read reliably: keeping the previous data")
    key = lambda p: (p["no"], p["board"], p["title"], p["start"], p["end"])
    keep = {key(p): p for p in old["programs"]}
    ids = {p["id"]: p for p in old["programs"]}
    for p in filter(None, seen):
        prev = keep.pop(key(p), None) or ids.get(p["id"])
        if prev and prev["id"] == p["id"]:
            keep.pop(key(prev), None)  # dates or fee changed at the source
        if is_free(p["fee"]) and p["end"] >= today:
            if prev and prev.get("venue") and prev["start"] == p["start"]:
                p["venue"] = prev["venue"]
            keep[key(p)] = p
    progs = [p for p in keep.values() if p["end"] >= today]
    todo = [p for p in progs if "venue" not in p]
    print("free and current", len(progs), "details to read", len(todo))
    with ThreadPoolExecutor(a.workers) as ex:
        list(ex.map(detail, todo))
    for p in progs:
        p["mode"] = mode(p.get("venue", ""))
        p.pop("fee", None)
    progs.sort(key=lambda p: (p["start"], p["no"], p["board"]))
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps({"updated": now.isoformat(timespec="minutes"), "deepest": max(a.rows, old.get("deepest", 0)),
                               "programs": progs}, ensure_ascii=False, indent=0) + "\n", "utf-8")


if __name__ == "__main__":
    main()
