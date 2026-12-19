import os

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = os.path.join(root, "src")
s = open(os.path.join(src, "styles.css"), encoding="utf-8").read()

a = s.index("/* —— Multi-page shell —— */")
marker = "body.theatre-lock { overflow: hidden; }"
b = s.index(marker) + len(marker)
props = s[a:b].replace(
    "/* —— Multi-page shell —— */",
    "/* Aero Drift theatre: animated theme properties + stage */",
)
t0 = s.index("/* Theatre — Aero Drift product shop */")
t1 = s.index("/* Collection — Mejuri-style grid */")
theatre = s[t0:t1]

# Mobile theatre overrides from the 900px media block
m0 = s.index("  .theatre-acct, .theatre-panel, .theatre-ship { display: none; }")
m1 = s.index("  .story-cinema { min-height: 62vh; }")
mobile = s[m0:m1]

os.makedirs(os.path.join(src, "styles"), exist_ok=True)
with open(os.path.join(src, "styles", "theatre.css"), "w", encoding="utf-8") as f:
    f.write(props + "\n\n" + theatre + "\n@media (max-width: 900px) {\n" + mobile + "}\n")

head = s[: s.index("html { scroll-behavior: smooth;")]
with open(os.path.join(src, "styles", "_head.tmp"), "w", encoding="utf-8") as f:
    f.write(head)
print("ok", len(props), len(theatre), len(mobile), len(head))
