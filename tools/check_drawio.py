"""Kaynak şemanın tüm kutu ve oklarının aktarımını doğrular."""
import json
from pathlib import Path
import tempfile
import xml.etree.ElementTree as ET

from import_drawio import ROOT, LOOSE_TARGETS, YES_EDGES, convert, plain_text

source = ROOT / "flowchart.drawio"
project = convert(source)
assert project == json.loads((ROOT / "project.json").read_text(encoding="utf-8"))
cells = ET.parse(source).getroot().findall(".//mxCell")
boxes = {c.get("id"): c for c in cells if c.get("vertex") == "1" and not c.get("style", "").startswith("text;")}
nodes = {n["id"]: n for n in project["nodes"]}
assert nodes.keys() == boxes.keys()
for node_id, cell in boxes.items():
    assert nodes[node_id]["source"]["originalText"] == plain_text(cell.get("value", ""))
    assert (nodes[node_id]["type"] == "decision") == ("rhombus" in cell.get("style", ""))

expected, actual = {}, {}
for cell in cells:
    if cell.get("edge") != "1":
        continue
    target = cell.get("target") or LOOSE_TARGETS[cell.get("id")]
    expected[cell.get("id")] = (cell.get("source"), target)
    if not cell.get("target"):
        point = cell.find("mxGeometry/mxPoint[@as='targetPoint']")
        geometry = boxes[target].find("mxGeometry")
        x, y, w, h = (float(geometry.get(key, 0)) for key in ("x", "y", "width", "height"))
        # Kaynakta oklar kutudan en fazla 10 birim uzakta bitiyor.
        assert x - 11 <= float(point.get("x")) <= x + w + 11
        assert y - 11 <= float(point.get("y")) <= y + h + 11
for node in nodes.values():
    for key in ("next", "alternative"):
        if node.get(key):
            actual[node["source"][key + "Edge"]] = (node["id"], node[key])
assert actual == expected, "Kaynak oklarından biri kaybolmuş veya yön değiştirmiş."
for node_id, edge_id in YES_EDGES.items():
    assert nodes[node_id]["source"]["nextEdge"] == edge_id
    assert nodes[node_id]["yesLabel"] == "Evet"
    assert nodes[node_id]["noLabel"] == "Hayır"

# İşlem kutusunun iki çıkışı ve kaynakta tamamlanmamış yollar korunmalı.
assert nodes["eYIIGPJ_t-ovi0ubTtEK-9"]["alternative"] == "eYIIGPJ_t-ovi0ubTtEK-7"
for node_id in ("eYIIGPJ_t-ovi0ubTtEK-54", "eYIIGPJ_t-ovi0ubTtEK-56"):
    assert not nodes[node_id].get("next") and not nodes[node_id].get("alternative")
    assert "Kaynak şemada" in nodes[node_id]["description"]

seen, pending = set(), [project["nodes"][0]["id"]]
while pending:
    node_id = pending.pop()
    if node_id in seen:
        continue
    seen.add(node_id)
    pending.extend(nodes[node_id][key] for key in ("next", "alternative") if nodes[node_id].get(key))
assert seen == nodes.keys(), "Başlangıçtan erişilemeyen kutu var."

# Kaynak değişirse tanımsız kutu veya bağlantı sessizce atlanmamalı.
with tempfile.TemporaryDirectory() as directory:
    for attributes in (
        {"id": "new-box", "vertex": "1"},
        {"id": "new-edge", "edge": "1", "source": project["nodes"][0]["id"], "target": "missing"},
    ):
        tree = ET.parse(source)
        ET.SubElement(tree.find(".//root"), "mxCell", attributes)
        changed = Path(directory) / "changed.drawio"
        tree.write(changed, encoding="utf-8")
        try:
            convert(changed)
        except ValueError:
            pass
        else:
            raise AssertionError("Tanımsız kaynak değişikliği reddedilmedi.")

print(f"PASS: {len(nodes)} kaynak kutusu ve {len(expected)} ok eksiksiz; karar yolları, serbest ok uçları ve erişilebilirlik doğrulandı.")
