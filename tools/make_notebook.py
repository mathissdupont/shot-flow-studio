"""İlk kaynak notebook'unu oluşturur; site içinden de güncel notebook indirilebilir."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
build_source = '''import json
from pathlib import Path

ROOT = globals().get('ROOT', Path.cwd())
data = json.loads((ROOT / 'project.json').read_text(encoding='utf-8'))
assert data['schemaVersion'] == 1
assert len(data['variants']) == 3, 'Üç shot adı gerekli'
ids = {node['id'] for node in data['nodes']}
assert len(ids) == len(data['nodes']), 'Adım kimlikleri tekrarlanamaz'
phases = {phase['id'] for phase in data['phases']}
for node in data['nodes']:
    assert node['phase'] in phases, 'Aşama bulunamadı'
    for key in ('next', 'alternative'):
        assert not node.get(key) or node[key] in ids, 'Hedef adım bulunamadı'

template = (ROOT / 'template.html').read_text(encoding='utf-8')
serialized = json.dumps(data, ensure_ascii=False).replace('<', '\\\\u003c')
html = template.replace('__PROJECT_' + 'DATA__', serialized, 1)
(ROOT / 'index.html').write_text(html, encoding='utf-8')
print('index.html oluşturuldu. Tarayıcıda açabilir veya GitHub Pages ile paylaşabilirsiniz.')
'''


def cell(kind, text, tags=None):
    result = {"cell_type": kind, "metadata": {"tags": tags or []}, "source": text.splitlines(keepends=True)}
    if kind == "code":
        result.update(execution_count=None, outputs=[])
    return result


notebook = {
    "nbformat": 4,
    "nbformat_minor": 4,
    "metadata": {
        "kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"},
        "language_info": {"name": "python", "version": "3.12"},
    },
    "cells": [
        cell("markdown", "# Shot Akış Atölyesi\n\nBu notebook, düzenlenebilir akış şemasını web sayfası olarak üretir. Aynı klasördeki `project.json` verilerini ve `template.html` şablonunu kullanır. Python standart kitaplığı yeterlidir.\n\n**Arkadaşlarınızın Jupyter kullanması gerekmez:** `index.html` içindeki Düzenle ekranını kullanabilirler. Sayfanın Dışa aktar bölümünden, güncel verileri kendi içinde taşıyan bağımsız bir Jupyter notebook da indirilebilir.\n\nSüreç içeriği bir taslaktır; sayısal teknik sınırlar veya tamamlanmış deney sonuçları içermez.\n"),
        cell("markdown", "## 1. Akış şemasını üret\n\nAşağıdaki hücre verileri kontrol eder ve kendi başına açılabilen `index.html` dosyasını oluşturur. Notebook'u proje klasöründe açın.\n"),
        cell("code", build_source, ["build"]),
        cell("markdown", "## 2. Önizleme\n\nİsterseniz `index.html` dosyasını doğrudan tarayıcıda açın. Aşağıdaki hücre Jupyter içinden önizleme içindir; IPython yalnızca bu hücrede kullanılır. Bağlantılar ve sunum modu için tarayıcıda açmak daha uygundur.\n"),
        cell("code", "from IPython.display import IFrame, display\ndisplay(IFrame('index.html', width='100%', height=850))\n"),
        cell("markdown", "## 3. Paylaşım\n\nGitHub deposuna `index.html` ve `.nojekyll` dosyalarını yükleyin. Settings → Pages → Deploy from a branch → main → / (root) ayarını kullanın. Notebook'u kaynak olarak depoda saklayabilirsiniz.\n\nTarayıcıda düzenlenen içerik yalnızca o cihazda kalır. **Dışa aktar → Güncel siteyi indir** ile yeni `index.html` dosyasını indirin ve GitHub'a yükleyin. Diğer ziyaretçiler, Pages yayını tamamlandığında güncellemeyi görür.\n\n`project.json` içe/dışa aktarımı farklı cihazlar arasında düzenlenebilir yedek sağlar. Yapılmayan analizleri yapılmış gibi sunmayın.\n"),
    ],
}
(ROOT / "proje.ipynb").write_text(json.dumps(notebook, ensure_ascii=False, indent=2), encoding="utf-8")
print("proje.ipynb oluşturuldu.")
