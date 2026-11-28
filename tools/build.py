"""Jupyter kaynağındaki derleyiciyi çalıştırır. Yalnızca Python standart kitaplığı."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
notebook = json.loads((ROOT / "proje.ipynb").read_text(encoding="utf-8"))
scope = {"ROOT": ROOT, "__name__": "__main__"}
for cell in notebook["cells"]:
    if cell["cell_type"] == "code" and "build" in cell.get("metadata", {}).get("tags", []):
        exec(compile("".join(cell["source"]), "proje.ipynb", "exec"), scope)
