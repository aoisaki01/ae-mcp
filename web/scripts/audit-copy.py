import pathlib, re

src_root = pathlib.Path(r"C:\Users\Carlos\Desktop\ae mcp\web\src")
files = sorted(list(src_root.rglob("*.tsx")) + list(src_root.rglob("*.ts")))

banned = re.compile(
    r"\b(elevate|unlock|seamless|seamlessly|robust|crucial|pivotal|showcase|delve|landscape|"
    r"vibrant|tapestry|testament|cutting-edge|revolutionize|supercharge|unleash|next-level|"
    r"effortless|game-changing|empower|harness|meticulous|meticulously|not just|not only|"
    r"rather than|additionally|at its core|fundamentally|what really matters|let's dive)\b",
    re.I,
)

hits = []
for fp in files:
    txt = fp.read_text(encoding="utf-8")
    for idx, line in enumerate(txt.splitlines(), 1):
        # Ignore URLs and static media folder paths when auditing rendered copy
        check_line = re.sub(r"https?://\S+", "", line)
        check_line = re.sub(r"/media/[A-Za-z0-9_./-]+", "", check_line)
        if "\u2014" in check_line or "\u2013" in check_line or " -- " in check_line:
            hits.append((fp.name, idx, "DASH", line.strip()))
        for m in banned.finditer(check_line):
            hits.append((fp.name, idx, f"BANNED:{m.group(0)}", line.strip()))

print(f"Audited {len(files)} source files, findings={len(hits)}")
for h in hits:
    print(f"  {h[0]}:L{h[1]} [{h[2]}] {h[3]}")
if hits:
    raise SystemExit(1)
