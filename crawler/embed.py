#!/usr/bin/env python3
"""Write data/programs.json into the data block of index.html, so the page works as one file."""
import json, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
data = json.loads((root / "data" / "programs.json").read_text("utf-8"))
blob = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c").replace("\u2028", " ").replace("\u2029", " ")
page = (root / "index.html").read_text("utf-8")
new, n = re.subn(r'(<script type="application/json" id="cpd-data">).*?(</script>)', lambda m: m[1] + blob + m[2], page, flags=re.S)
assert n == 1, "data block not found"
(root / "index.html").write_text(new, "utf-8", newline="\n")
print("embedded", len(data["programs"]), "programs;", len(new.encode()), "bytes")
