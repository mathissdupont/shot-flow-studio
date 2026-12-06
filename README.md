# Shot Akış Atölyesi

Üç shot çeşidi için tıklanabilir, düzenlenebilir kalite mühendisliği akış şeması. Kullanıcılar için Jupyter bilgisi gerekmez. Proje kaynak notebook'u içerir.

Başlangıç içeriği, depodaki `flowchart.drawio` dosyasından aktarılmıştır: **9 aşama, 35 adım ve 39 bağlantı**. `index.html` doğrudan kullanıma hazırdır. İşlem kutularındaki alternatif bağlantılar da gösterilir; karantina adımından belge kontrolüne geri dönülebilir.

## Kendi dosyanızı yükleme

1. Üst menüden **Dosya yükle** düğmesine basın.
2. Kendi `.drawio` veya Draw.io’dan kaydedilmiş `.xml` dosyanızı seçin. Dosya ana ekrandakiyle aynı **Atölye görünümü**nde açılır: renkli aşamalar, Shot A/B/C sekmeleri ve sağdaki adım ayrıntıları yüklediğiniz dosyaya aittir. Örnek projenin verileri değişmez.
3. **Düzenle** ile adım adını, ortak/Shot açıklamalarını, sorumluyu, kalite aracını, belge bağlantısını, aşamayı ve sonraki adımları değiştirin. **Uygula** değişiklikleri asıl Draw.io dosyasına işler; dosya ve bulut kaydı otomatik güncellenir. Aşama adı/rengi, proje başlığı ve Shot adları da değiştirilebilir. Aşamalar dosyadaki gruplardan veya otomatik bölümlerden oluşturulur; başlangıç `flowchart.drawio` dosyası örnekteki 9 aşama / 35 adım düzenini kullanır.
4. **Özgün düzen** dosyanın kendi yerleşimini açar. Bir kutuya tıklayıp sağ panelden metnini, şeklini, renklerini, konumunu ve boyutunu değiştirin; sürükleyerek taşıyın. Bu ekranda değişiklikler kısa bir beklemeden sonra otomatik uygulanır; **Kaydet** beklemeden uygular. **Kutu ekle**, **Bağlantı ekle** ve **Öğeyi sil** ile akışı değiştirin. **Atölye görünümü** aynı dosyayı tekrar renkli aşamalarla gösterir. İki görünüm aynı XML modelini kullanır; birinde yapılan değişiklik diğerinde de görünür. **Geri al / Yinele** iki görünümdeki işlem geçmişini kullanır.
5. Çok sayfalı dosyalarda **Sayfa** listesini kullanın. **Genişliğe sığdır**, **Tamamını sığdır** ve yakınlaştırma düğmeleriyle sunum yapın. **.drawio indir** tüm sayfaları güncel ve yeniden düzenlenebilir dosya olarak verir; **SVG indir** açık sayfanın görselini indirir.

Normal ve sıkıştırılmış Draw.io dosyaları desteklenir. Düzenleyici asıl XML modelini değiştirir; diğer sayfalar, ek alanlar ve değiştirilmemiş özel şekil tanımları indirilen dosyada korunur. Atölye bilgileri (sorumlu, açıklamalar, Shot alanları, aşamalar) de dosyada saklanır; aynı dosyayı yeniden yüklediğinizde geri gelir. Ek karar dalları korunur ve sağ panelden takip edilebilir; bütün okları özgün düzende düzenleyebilirsiniz. Özgün düzende temel akış şekilleri gösterilir; özel ikonlar/şekiller temel kutu olarak görünebilir, haricî görseller yüklenmez. **Örnek projeye dön** başlangıç örneğini açar; yüklenen dosya taslağınız korunur.

Dosya boyutu ve sıkıştırma açıldıktan sonraki içerik en fazla 8 MB, sayfa sayısı en fazla 30 ve her sayfa en fazla 5.000 öğe olabilir. Yüklenen her dosya için ayrı bir tarayıcı taslağı tutulur. Sayfayı yenileyince son taslak geri gelir; önceki dosyaları **Kayıtlı taslak** listesinden açabilirsiniz. Tarayıcı verileri silinebilir; **.drawio indir** ile ayrıca dosya yedeği alın.

Aynı düğmeden uygulamanın daha önce dışa aktardığı `project.json` yedeği de yüklenebilir. JSON içe aktarımı onaydan sonra düzenlenebilir tarayıcı taslağının yerine geçer; kendi verinizi korumak için önce dışa aktarın.

## Otomatik bulut kaydı ve paylaşım

Yayımlanan HTTPS sitesinde yüklenen Draw.io dosyaları Cloudflare Worker + D1 veritabanına otomatik kaydedilir. Kayıt durumunu düzenleyicinin üstünde görün. **Buluta kaydedildi** mesajı başarıyla tamamlanan kaydı belirtir. İnternet bağlantısı yoksa yerel taslak korunur; bağlantı geldiğinde veya **Buluta şimdi kaydet** ile tekrar denenir.

**Düzenleme bağlantısını kopyala** ile aynı şemayı başka cihazda açabilir veya arkadaşınızla paylaşabilirsiniz. Bağlantı açık görünümü ve sayfayı da taşır; Atölye görünümünden paylaşılan bağlantı diğer cihazda da Atölye görünümünü açar. Bağlantı bir düzenleme anahtarı içerir; bu bağlantıya sahip kişiler şemayı okuyup düzenleyebilir. Başka cihazda açmak için bağlantıyı saklayın. Şemalar herkese açık bir listede gösterilmez. Eş zamanlı iki farklı düzenleme çakışırsa eski sürüm yenisinin üstüne yazılmaz: **Buluttaki sürümü aç** veya **Yeni bulut kopyası** seçenekleri sunulur. Önceki yerel sürüm kayıtlı taslaklarda korunur; bu sistem canlı ortak düzenleme/cursor senkronizasyonu sunmaz.

Bulut dosyası en fazla 1,5 MB olabilir; daha büyük dosyalar cihazda düzenlenebilir ve indirilebilir. Cloudflare Workers Free ve D1 Free kullanılır; ücretli plana geçiş yapılmaz. Hizmetin ücretsiz kotaları dolarsa bulut istekleri hata verir, yerel düzenleme ve dosya indirme çalışmaya devam eder. Küçük ekip kurulumu ayrıca toplam 200 kayıt, günde 100 yeni kayıt ve aynı IP için günde 20 yeni kayıt sınırı uygular; mevcut kayıtları güncellemek bu oluşturma sınırlarından etkilenmez.

`file://` ile açılan bağımsız HTML çevrimdışı düzenleme ve tarayıcı kaydı kullanır. Bulut için GitHub Pages adresini açın. Ana ekrandaki örnek proje/JSON düzenleyicisi önceki tarayıcı taslağı ve dışa aktarma akışını kullanmaya devam eder; bulut kaydı yüklenen Draw.io dosyaları içindir.

### Bulut servisinin bakımı

Kaynaklar `cloud/worker.mjs`, D1 şeması `cloud/migrations/` ve dağıtım ayarları `cloud/wrangler.toml` içindedir. Servis adresi `template.html` içindeki `DRAWIO_CLOUD_ENDPOINT` değerindedir. Farklı GitHub Pages hesabına/alan adına taşırken Worker'ın `ALLOWED_ORIGIN` ayarını da güncelleyin.

```powershell
npx wrangler d1 migrations apply shot-flow-studio --remote --config cloud/wrangler.toml
npx wrangler deploy --config cloud/wrangler.toml
```

Veritabanında düzenleme anahtarının SHA-256 özeti tutulur; açık anahtar sunucuya Authorization başlığıyla gönderilir ve paylaşım bağlantısının fragment bölümünde taşınır. Cloudflare hesap token'ları ön yüz dosyalarına veya depoya yazılmaz.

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

## Ana örnek projenin kullanımı

1. `index.html` dosyasını tarayıcıda açın.
2. **Düzenle** düğmesine basın ve bir kutu seçin.
3. Adı, açıklamayı, sorumluyu, kalite aracını ve belge bağlantısını doldurun. **Uygula** düğmesine basın.
4. Her shot için ayrı açıklama yazabilirsiniz. Boş bırakılan shot açıklaması, ortak açıklamayı kullanır.
5. Adım ekleyebilir, silebilir, sıralayabilir ve bağlantı hedeflerini değiştirebilirsiniz. Aşama adları/renkleri ve proje başlığı da değiştirilebilir.

**Bu bölüm ana ekrandaki örnek projeyi anlatır; onun düzenlemeleri tarayıcı taslağına kaydolur. Kendi Draw.io dosyanız için yukarıdaki otomatik bulut kaydını kullanın.**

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
- Kontroller: `node tools/check.mjs`, `node tools/check_browser.mjs`, `node tools/check_cloud.mjs` ve `node tools/check_cloud_browser.mjs`. Tarayıcı kontrollerinde gerekirse Chrome/Chromium konumunu `SHOT_CHROME` ortam değişkeniyle belirtin. Bulut testleri Node.js 24'ün SQLite desteğini kullanır; ek npm paketi ve üretim veritabanına yazma gerekmez.

Web'de düzenledikten sonra yalnızca `index.html` güncellenirse depodaki `project.json` eski kalır. Jupyter ile yeniden üretmeyi planlıyorsanız **veriyi de indirip depoda güncelleyin** veya web'den indirdiğiniz bağımsız notebook'u kullanın.

## Sunum

- Bir kutuya tıklayın; açıklaması sağ panelde açılır.
- Evet/alternatif yol düğmeleri ilgili adıma gider.
- **Sunum modu**, ana başlığı ve yardımcı notları gizleyerek şemaya alan açar; Escape ile kapanır.
- **Genişliğe sığdır** ve yakınlaştırma düğmelerini kullanın.
- **Akış şemasını SVG indir** ile rapor ve sunum için vektör çıktı alın.
- Excel/sunum bağlantıları için erişim izni verilmiş HTTPS paylaşım bağlantıları kullanın. Yerel `C:\...` yolları başka cihazlarda çalışmaz.

## Kapsam

İçerik, kaynak Draw.io şemasındaki ürün geliştirme, fasoncu seçimi, pilot üretim, hammadde kabulü, paketleme, teslimat ve geri bildirim akışını içerir. Reçete, sağlık iddiası veya tamamlanmış analiz sonucu sunmaz. Kalite aracı isimleri, o analizin tamamlandığı anlamına gelmez. Ana örnek proje tarayıcı taslağı kullanır. Yüklenen Draw.io dosyaları ayrı düzenleyicide yerel ve bulut kaydı kullanır; paylaşım düzenleme bağlantısıyla yapılır. Site üzerinden GitHub'a otomatik yazılmaz.

HTML dosyası dış kitaplık, CDN veya font kullanmaz; internet olmadan da açılır. HTTPS yayındaki Draw.io düzenleyicisi dosya içeriğini otomatik bulut kaydı için Cloudflare servisine gönderir. Yerel HTML ve ana örnek projenin taslağı tarayıcıda çalışır. GitHub'da yayımladığınız dosyalar seçtiğiniz deponun ve Pages yayınının erişim koşullarına tabidir.
