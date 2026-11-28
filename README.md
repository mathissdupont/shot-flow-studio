# Shot Akış Atölyesi

Üç shot çeşidi için tıklanabilir, düzenlenebilir kalite mühendisliği akış şeması. Kullanıcılar için Jupyter bilgisi gerekmez. Proje kaynak notebook'u içerir.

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

Web'de düzenledikten sonra yalnızca `index.html` güncellenirse depodaki `project.json` eski kalır. Jupyter ile yeniden üretmeyi planlıyorsanız **veriyi de indirip depoda güncelleyin** veya web'den indirdiğiniz bağımsız notebook'u kullanın.

## Sunum

- Bir kutuya tıklayın; açıklaması sağ panelde açılır.
- Evet/alternatif yol düğmeleri ilgili adıma gider.
- **Sunum modu**, ana başlığı ve yardımcı notları gizleyerek şemaya alan açar; Escape ile kapanır.
- **Genişliğe sığdır** ve yakınlaştırma düğmelerini kullanın.
- **Akış şemasını SVG indir** ile rapor ve sunum için vektör çıktı alın.
- Excel/sunum bağlantıları için erişim izni verilmiş HTTPS paylaşım bağlantıları kullanın. Yerel `C:\...` yolları başka cihazlarda çalışmaz.

## Kapsam

Örnek içerik 9 aşama ve 22 adım içerir. Reçete, sağlık iddiası, teknik üretim sınırı veya tamamlanmış analiz sonucu sunmaz. Kalite aracı isimleri, o analizin tamamlandığı anlamına gelmez. Düzenleme ekranı yerel bir araçtır; kimlik doğrulamalı ortak çalışma sistemi değildir. Site üzerinden GitHub'a otomatik yazılmaz.

HTML dosyası dış kitaplık, CDN, font veya sunucu kullanmaz; internet olmadan da açılır. Proje verileri tarayıcıdan haricî bir servise gönderilmez. GitHub'da yayımladığınız dosyalar seçtiğiniz deponun ve Pages yayınının erişim koşullarına tabidir.
