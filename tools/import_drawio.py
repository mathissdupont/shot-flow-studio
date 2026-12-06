"""Depodaki flowchart.drawio şemasını düzenlenebilir proje verisine dönüştürür.

Yalnızca standart kitaplık kullanılır. Kutuların kimlikleri ve özgün metinleri
korunur. Aşama grupları, okunabilir başlıklar ve YES/NO yolları bu kaynak şema
için aşağıda tanımlıdır; yeni kutular sessizce atlanmak yerine hata verir.
"""
import json
from html.parser import HTMLParser
from pathlib import Path
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]


class LabelParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if tag in {"br", "div", "p"}:
            self.parts.append("\n")

    def handle_endtag(self, tag):
        if tag in {"div", "p"}:
            self.parts.append("\n")

    def handle_data(self, data):
        self.parts.append(data)


def plain_text(value):
    parser = LabelParser()
    parser.feed(value)
    return "\n".join(
        line for part in "".join(parser.parts).splitlines()
        if (line := " ".join(part.split()))
    )


# Kimlik, sunum başlığı. Sıra, web şemasında aşama içindeki gösterim sırasıdır.
GROUPS = [
    ("Ürün geliştirme", "#8d3563", [
        ("TWiF4XaiX_zMzIca_rLq-4", "START"),
        ("Eov1iS6pqYwYRSUu27Ba-1", "AR-GE"),
        ("G9JLJqQwAPrisPn1PHuY-3", "Spesifikasyon geliştirme"),
        ("G9JLJqQwAPrisPn1PHuY-5", "Sude’nin yaptığı test"),
        ("G9JLJqQwAPrisPn1PHuY-8", "Panel puanı n ≥ 5 mi?"),
        ("G9JLJqQwAPrisPn1PHuY-12", "Kalite kriterlerinin tanımlanması"),
    ]),
    ("Marka ve ambalaj", "#b06923", [
        ("G9JLJqQwAPrisPn1PHuY-15", "Marka tasarımı"),
        ("CXghpya8LGuQHWCAI0yS-5", "Ambalaj tasarımı"),
    ]),
    ("Fasoncu seçimi ve denetim", "#96751c", [
        ("CXghpya8LGuQHWCAI0yS-10", "Fasoncu araştırması ve gizlilik sözleşmesi"),
        ("CXghpya8LGuQHWCAI0yS-12", "Fizibilite ve maliyet analizi"),
        ("CXghpya8LGuQHWCAI0yS-16", "Tesis denetimi"),
        ("CXghpya8LGuQHWCAI0yS-18", "Denetim yeterli mi?"),
        ("CXghpya8LGuQHWCAI0yS-22", "İmzalı sözleşmeler"),
    ]),
    ("Pilot üretim ve onay", "#7755a3", [
        ("CXghpya8LGuQHWCAI0yS-24", "Pilot üretim"),
        ("CXghpya8LGuQHWCAI0yS-26", "Pilot üretim ve spesifikasyon limitleri uygun mu?"),
        ("eYIIGPJ_t-ovi0ubTtEK-54", "Fasoncu mu, içerik mi?"),
        ("CXghpya8LGuQHWCAI0yS-35", "Ana anlaşma ve numune verisi"),
        ("CXghpya8LGuQHWCAI0yS-42", "Xbar"),
        ("CXghpya8LGuQHWCAI0yS-45", "Sızdırmazlık test sonuçları ve sevk irsaliyesi"),
        ("fiqQq_olno6sentyyfcR-2", "Spesifikasyon limitleri ve NDA"),
    ]),
    ("Talep ve operasyon planlama", "#426d9c", [
        ("CXghpya8LGuQHWCAI0yS-47", "Talep tahmini"),
        ("eYIIGPJ_t-ovi0ubTtEK-1", "Aylık SOP hazırlanması"),
    ]),
    ("Hammadde kabulü ve kontrol", "#277984", [
        ("eYIIGPJ_t-ovi0ubTtEK-3", "Hammaddelerin fasoncuya gelişi ve karantina"),
        ("eYIIGPJ_t-ovi0ubTtEK-7", "Belgeler tam mı, COA’ya uygun mu?"),
        ("eYIIGPJ_t-ovi0ubTtEK-9", "Karantina ya da bekleme"),
        ("eYIIGPJ_t-ovi0ubTtEK-11", "Sorun düzeldi mi?"),
        ("eYIIGPJ_t-ovi0ubTtEK-13", "Hammadde iade"),
    ]),
    ("Paketleme", "#257361", [
        ("eYIIGPJ_t-ovi0ubTtEK-18", "Paketleme"),
    ]),
    ("Teslimat", "#42783d", [
        ("eYIIGPJ_t-ovi0ubTtEK-29", "Müşteriye teslim"),
    ]),
    ("Geri bildirim ve iyileştirme", "#6d713a", [
        ("eYIIGPJ_t-ovi0ubTtEK-31", "Geri bildirim toplama"),
        ("eYIIGPJ_t-ovi0ubTtEK-33", "Şikâyet ve iade var mı?"),
        ("eYIIGPJ_t-ovi0ubTtEK-41", "Müşteri memnuniyetini artırma"),
        ("eYIIGPJ_t-ovi0ubTtEK-56", "FMEA ve balık kılçığı analizi"),
        ("eYIIGPJ_t-ovi0ubTtEK-36", "Boş şişe ve iade"),
        ("eYIIGPJ_t-ovi0ubTtEK-47", "END"),
    ]),
]

# Serbest uçların bitiş noktası ilgili kutunun üzerindedir. Diagrams.net bu
# okların target alanını kaydetmediği için kaynak kimliğine göre eşleştirilir.
LOOSE_TARGETS = {
    "TWiF4XaiX_zMzIca_rLq-6": "Eov1iS6pqYwYRSUu27Ba-1",
    "eYIIGPJ_t-ovi0ubTtEK-23": "CXghpya8LGuQHWCAI0yS-35",
    "eYIIGPJ_t-ovi0ubTtEK-48": "eYIIGPJ_t-ovi0ubTtEK-47",
}

# Kaynakta YES/NO yazıları ayrı metin kutularıdır. YES yolunun ok kimliği:
YES_EDGES = {
    "G9JLJqQwAPrisPn1PHuY-8": "CXghpya8LGuQHWCAI0yS-9",
    "CXghpya8LGuQHWCAI0yS-18": "CXghpya8LGuQHWCAI0yS-23",
    "CXghpya8LGuQHWCAI0yS-26": "fiqQq_olno6sentyyfcR-7",
    "CXghpya8LGuQHWCAI0yS-42": "CXghpya8LGuQHWCAI0yS-46",
    "eYIIGPJ_t-ovi0ubTtEK-7": "eYIIGPJ_t-ovi0ubTtEK-19",
    "eYIIGPJ_t-ovi0ubTtEK-11": "eYIIGPJ_t-ovi0ubTtEK-20",
    "eYIIGPJ_t-ovi0ubTtEK-33": "eYIIGPJ_t-ovi0ubTtEK-42",
}

NOTES = {
    "eYIIGPJ_t-ovi0ubTtEK-54": "Kaynak şemada bu kararın çıkış okları çizilmemiş. Fasoncu ve içerik yollarının hedefleri Düzenle ekranından belirlenmeli.",
    "eYIIGPJ_t-ovi0ubTtEK-56": "Kaynak şemada bu adımdan sonraki bağlantı çizilmemiş; devam adımı belirtilmeli.",
    "fiqQq_olno6sentyyfcR-2": "Kaynak şema notu: bize veri göndermesi.",
    "eYIIGPJ_t-ovi0ubTtEK-9": "Kaynak şemadaki iki çıkış korunmuştur: sorun kontrolüne ilerleme ve belge kontrolüne geri dönüş.",
}


def convert(source):
    cells = ET.parse(source).getroot().findall(".//mxCell")
    boxes = {cell.get("id"): cell for cell in cells
             if cell.get("vertex") == "1" and not cell.get("style", "").startswith("text;")}
    configured = [node_id for _, _, group in GROUPS for node_id, _ in group]
    if set(configured) != set(boxes) or len(configured) != len(boxes):
        raise ValueError("Kaynak kutuları değişmiş; GROUPS eşleştirmesini güncelleyin.")

    outgoing = {node_id: [] for node_id in boxes}
    for edge in cells:
        if edge.get("edge") != "1":
            continue
        target = edge.get("target") or LOOSE_TARGETS.get(edge.get("id"))
        if edge.get("source") not in boxes or target not in boxes:
            raise ValueError(f"Hedefi belirsiz ok: {edge.get('id')}")
        outgoing[edge.get("source")].append((edge.get("id"), target))

    phases, nodes = [], []
    for index, (title, color, group) in enumerate(GROUPS, 1):
        phase_id = f"p{index}"
        phases.append({"id": phase_id, "title": title, "color": color})
        for node_id, node_title in group:
            cell = boxes[node_id]
            original = plain_text(cell.get("value", ""))
            node = {"id": node_id, "phase": phase_id, "title": node_title,
                    "type": "decision" if "rhombus" in cell.get("style", "") else "process",
                    "description": original, "owner": "", "tool": "",
                    "source": {"file": "flowchart.drawio", "originalText": original}}
            if node_id in NOTES:
                node["description"] += "\n\n" + NOTES[node_id]
            edges = outgoing[node_id]
            if len(edges) > 2:
                raise ValueError(f"İkiden fazla çıkış: {node_id}")
            if node["type"] == "decision" and edges:
                if len(edges) != 2 or node_id not in YES_EDGES:
                    raise ValueError(f"Karar yolları eşleştirilmeli: {node_id}")
                edges = sorted(edges, key=lambda edge: edge[0] != YES_EDGES[node_id])
                if edges[0][0] != YES_EDGES[node_id]:
                    raise ValueError(f"YES oku bulunamadı: {node_id}")
                node.update(yesLabel="Evet", noLabel="Hayır")
            for key, (edge_id, target) in zip(("next", "alternative"), edges):
                node[key] = target
                node["source"][key + "Edge"] = edge_id
            if node_id == "eYIIGPJ_t-ovi0ubTtEK-9":
                node["noLabel"] = "Belge kontrolüne dön"
            nodes.append(node)
    return {"schemaVersion": 1, "title": "SHOT / Ürün ve Fason Üretim Akışı",
            "subtitle": "flowchart.drawio · Ürün geliştirmeden müşteri geri bildirimine",
            "variants": ["Shot A", "Shot B", "Shot C"], "phases": phases, "nodes": nodes}


if __name__ == "__main__":
    project = convert(ROOT / "flowchart.drawio")
    (ROOT / "project.json").write_text(json.dumps(project, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"project.json oluşturuldu: {len(project['nodes'])} adım, {len(project['phases'])} aşama.")
