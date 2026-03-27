"""Basic repository smoke checks for FreeLearnCodeWeb."""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

required = [ROOT / "index.html", ROOT / "styles.css", ROOT / "app.js", ROOT / "README.md"]
missing = [str(p.relative_to(ROOT)) for p in required if not p.exists()]
if missing:
    raise SystemExit(f"Missing required files: {', '.join(missing)}")

html = (ROOT / "index.html").read_text(encoding="utf-8")
for marker in ["data-view=\"catalog\"", "data-view=\"playground\"", "id=\"app\""]:
    if marker not in html:
        raise SystemExit(f"Expected marker not found in index.html: {marker}")

print("Python smoke checks passed.")
