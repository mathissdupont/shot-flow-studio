# Shot Akış Atölyesi

Üç shot çeşidi için tıklanabilir, düzenlenebilir kalite mühendisliği akış şeması. Kullanıcılar için Jupyter bilgisi gerekmez. Proje kaynak notebook'u içerir.

Başlangıç içeriği, depodaki `flowchart.drawio` dosyasından aktarılmıştır: **9 aşama, 35 adım ve 39 bağlantı**. `index.html` doğrudan kullanıma hazırdır. İşlem kutularındaki alternatif bağlantılar da gösterilir; karantina adımından belge kontrolüne geri dönülebilir.

## Kendi dosyanızı yükleme

1. Üst menüden **Dosya yükle** düğmesine basın.
2. Kendi `.drawio` veya Draw.io’dan kaydedilmiş `.xml` dosyanızı seçin. Şema ayrı bir görüntüleme ekranında açılır; mevcut proje taslağınız değişmez.
3. Çok sayfalı dosyalarda **Sayfa** listesini kullanın. **Genişliğe sığdır**, **Tamamını sığdır** ve yakınlaştırma düğmeleriyle sunum yapın. Bir kutuya tıklayınca tam metni altta görünür; **SVG indir** ile açık sayfayı kaydedebilirsiniz.

Normal ve sıkıştırılmış Draw.io dosyaları desteklenir. Görüntüleyici konumları, temel akış şekillerini, metinleri, renkleri ve okların kontrol noktalarını kullanır. Özel ikonlar/şekiller temel kutu olarak gösterilebilir; haricî görseller yüklenmez. Bu ekran görüntüleme içindir; Draw.io dosyasını düzenlemek için kendi Draw.io düzenleyicinizi kullanın. **Kapat** mevcut projenize döner; **Yüklenen şema** dosyayı aynı oturumda yeniden açar.

Dosya boyutu en fazla 2 MB, sıkıştırma açıldıktan sonra toplam içerik en fazla 8 MB, sayfa sayısı en fazla 30 ve her sayfa en fazla 5.000 öğe olabilir. Dosya tarayıcıda işlenir; sunucuya yüklenmez ve sayfa yenilenince yeniden seçilmelidir. Diğer ziyaretçilerin ekranı değişmez.

Aynı düğmeden uygulamanın daha önce dışa aktardığı `project.json` yedeği de yüklenebilir. JSON içe aktarımı onaydan sonra düzenlenebilir tarayıcı taslağının yerine geçer; kendi verinizi korumak için önce dışa aktarın.

## Draw.io kaynağını güncelleme

`flowchart.drawio` kaynak dosyası, `project.json` düzenlenebilir uygulama verisi, `template.html` ise web şablonudur. Draw.io dosyasını değiştirdikten sonra proje klasöründe çalıştırın:

```powershell
python tools/import_drawio.py
python tools/build.py
node tools/check.mjs
```

İlk komut `project.json` dosyasını kaynak şemadan yeniden oluşturur; web'de veya JSON'da yaptığınız düzenlemeleri korumak için önce yedek alın. Kutular eklenir veya silinirse `tools/import_drawio.py` içindeki aşama eşleştirmesini de güncelleyin. Tanımsız kutu veya hedefi belirsiz ok bulunduğunda aktarım hata verir.

Aktarımda özgün kutu metinleri ve kimlikleri korunur; başlıkların yazımı sunum için düzenlenmiştir. Aşama grupları okunabilirlik için eklenmiştir. Ayrı metin kutularında duran YES/NO etiketleri ilgili karar yollarına bağlanmıştır. Kutulara uzanan ancak XML'de hedefi yazılmamış üç ok, START → AR-GE, Xbar / Hayır → ana anlaşma ve boş şişe/iade → END olarak eşleştirilmiştir.

Kaynakta **“Fasoncu mu, içerik mi?” kararının çıkışları** ve **FMEA / balık kılçığı adımının devamı** çizilmemiştir. Bu iki adımın açıklamasında eksik bağlantı notu bulunur; hedefleri Düzenle ekranından belirleyebilirsiniz. Kaynaktaki panel puanı eşiği aynen aktarılmıştır; şema, testlerin tamamlandığı anlamına gelmez. Shot isimleri kaynakta bulunmadığından Shot A/B/C olarak bırakılmıştır.

## Hızlı kullanım

1. `index.html` dosyasını tarayıcıda açın.
2. **Düzenle** düğmesine basın ve bir kutu seçin.
3. Adı, açıklamayı, sorumluyu, kalite aracını ve belge bağlantısını doldurun. **Uygula** düğmesine basın.
4. Her shot için ayrı açıklama yazabilirsiniz. Boş bırakılan shot açıklaması, ortak açıklamayı kullanır.
5. Adım ekleyebilir, silebilir, sıralayabilir ve bağlantı hedeflerini değiştirebilirsiniz. Aşama adları/renkleri ve proje başlığı da değiştirilebilir.

**Düzenlemeler önce yalnızca o tarayıcıda saklanır. Siteyi ziyaret eden diğer kişiler değişiklikleri kendiliğinden görmez.**

## GitHub Pages ile yayımlama

1. GitHub'da yeni bir public depo oluşturun. GitHub Free ile Pages için public depo kullanılır.
2. `index.html` ve `.nojekyll` dosyalarını deponun köküne yükleyin. Kaynak için proje klasöründeki diğer dosyaları da ekleyebilirsiniz.
3. **Settings → Pages → Build and deployment → Deploy from a branch** seçin.
4. **main** dalını ve **/ (root)** klasörünü seçip kaydedin.
5. GitHub Pages ayarlarında gösterilen yayımlanmış adresi sunumunuzda kullanın.

Güncellemek için web ekranından **Dışa aktar → Güncel siteyi indir** seçin. İndirilen `index.html` ile depodaki dosyayı değiştirip commit edin. Pages yayını tamamlandıktan sonra güncelleme görünür. Tarayıcıdaki eski taslak, yeni yayımla aynı veri sürümü olmadıkça otomatik açılmaz.

## Yedekleme ve Jupyter

- **Proje verisini indir:** Güncel `project.json` verisi. Başka cihazda **Proje verisini içe aktar** ile kullanılabilir.
- **Jupyter kaynağını indir:** Güncel veriyi ve web şablonunu içinde taşıyan bağımsız `proje.ipynb`. Jupyter'de hücreleri sırayla çalıştırmak yeni `index.html` ve `project.json` üretir. İnternet veya ek Python paketi gerekmez.
- Depodaki başlangıç `proje.ipynb` dosyası `project.json` ve `template.html` dosyalarını okuyarak aynı siteyi üretir. Proje klasöründe çalıştırın.
- Terminalden aynı notebook'un build hücresini çalıştırmak için: `python tools/build.py`.
- Kontroller: `node tools/check.mjs`. Dosya yükleme ve tarayıcı kontrolleri için `node tools/check_browser.mjs`; gerekirse Chrome/Chromium konumunu `SHOT_CHROME` ortam değişkeniyle belirtin. Ek npm paketi gerekmez.

Web'de düzenledikten sonra yalnızca `index.html` güncellenirse depodaki `project.json` eski kalır. Jupyter ile yeniden üretmeyi planlıyorsanız **veriyi de indirip depoda güncelleyin** veya web'den indirdiğiniz bağımsız notebook'u kullanın.

## Sunum

- Bir kutuya tıklayın; açıklaması sağ panelde açılır.
- Evet/alternatif yol düğmeleri ilgili adıma gider.
- **Sunum modu**, ana başlığı ve yardımcı notları gizleyerek şemaya alan açar; Escape ile kapanır.
- **Genişliğe sığdır** ve yakınlaştırma düğmelerini kullanın.
- **Akış şemasını SVG indir** ile rapor ve sunum için vektör çıktı alın.
- Excel/sunum bağlantıları için erişim izni verilmiş HTTPS paylaşım bağlantıları kullanın. Yerel `C:\...` yolları başka cihazlarda çalışmaz.

## Kapsam

İçerik, kaynak Draw.io şemasındaki ürün geliştirme, fasoncu seçimi, pilot üretim, hammadde kabulü, paketleme, teslimat ve geri bildirim akışını içerir. Reçete, sağlık iddiası veya tamamlanmış analiz sonucu sunmaz. Kalite aracı isimleri, o analizin tamamlandığı anlamına gelmez. Düzenleme ekranı yerel bir araçtır; kimlik doğrulamalı ortak çalışma sistemi değildir. Site üzerinden GitHub'a otomatik yazılmaz.

HTML dosyası dış kitaplık, CDN, font veya sunucu kullanmaz; internet olmadan da açılır. Proje verileri tarayıcıdan haricî bir servise gönderilmez. GitHub'da yayımladığınız dosyalar seçtiğiniz deponun ve Pages yayınının erişim koşullarına tabidir.
