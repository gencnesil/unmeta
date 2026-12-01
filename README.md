# Unmeta — şirket içi görsel aracı

Giriş sonrasında görsel yükleme alanı ve kısa kullanım açıklaması açılır. JPEG, PNG ve WebP dosyalarının metaverisini inceleme, temizleme, dönüştürme ve indirme işlemleri tarayıcıda yapılır; görseller sunucuya gönderilmez. Tanıtım içeriği, menü, alt bilgi ve belge çalışma alanı gösterilmez.

## Yerel çalıştırma

Node.js 22.12 veya üstü gerekir.

1. `npm ci` çalıştırın.
2. `.env.example` dosyasını `.env.local` olarak kopyalayın.
3. `AUTH_USERNAME`, `AUTH_PASSWORD` ve en az 32 karakterli rastgele `AUTH_SECRET` değerlerini belirleyin.
4. `npm run dev` çalıştırıp http://127.0.0.1:3000 adresini açın.

Rastgele oturum anahtarı oluşturmak için:

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Kimlik bilgileri ve oturum anahtarı yalnızca sunucuda kullanılır. `.env.local` Git dışında tutulur. Eksik parola veya anahtar yapılandırmasında giriş kapalı kalır.

## Vercel yayını

Sunucuda giriş doğrulaması gerektiği için uygulama artık statik `out/` çıktısı kullanmaz.

- Framework: **Next.js**
- Build command: `npm run build`
- Output directory: **varsayılan**; varsa eski `out` ayarını kaldırın.
- Environment variables: `AUTH_USERNAME`, `AUTH_PASSWORD`, `AUTH_SECRET`

Bu değişkenleri Vercel projesine ekleyip yeniden dağıtın. `.env.local` dosyası Vercel'e yüklenmez. Başka bir Node.js sunucusunda `npm run build` ve `npm start` kullanın. Statik barındırma veya doğrudan Apache dosya sunumu giriş sistemini çalıştırmaz.

## Erişim ve arama motorları

- Ana sayfa hem Next.js Proxy hem sunucu bileşeni tarafından doğrulanır.
- Oturumlar imzalı, sekiz saat geçerli, HttpOnly ve HTTPS üzerinde Secure çerezler kullanır.
- Giriş ve çıkış yalnızca aynı kaynaktan POST isteklerini kabul eder.
- Kullanıcı adı, parola veya oturum anahtarı değişince mevcut oturumlar geçersizleşir.
- `robots.txt` tüm tarayıcılara `Disallow: /` döndürür. HTML robots metası ve `X-Robots-Tag` başlığı `noindex` içerir; sitemap bağlantısı verilmez.
- Erişimi giriş sistemi sınırlar. Arama motorlarının daha önce dizine aldığı URL'lerin kaybolması zaman alabilir.
- Eski herkese açık PWA önbelleği kaldırılır; giriş korumalı sayfalar çevrimdışı saklanmaz. Eski sürümden kalan cihazların temizlik güncellemesini almak için siteyi çevrimiçi açması gerekir.

## Doğrulama

```sh
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Playwright testleri üretim Next.js sunucusunu 3100 portunda başlatır. Giriş/çıkış, hatalı veya değiştirilmiş oturumlar, robots başlıkları, önbellek temizliği, görsel metaverisi temizleme, indirme, ZIP, boyutlandırma, saydamlık ve mobil görünümü kontrol eder. Testlerde kullanılan kullanıcı yalnızca test sunucusuna ait ortam değişkenleriyle ayarlanır.

## Görsel sınırları

Dosya başına 30 MB, oturum başına 30 görsel ve toplam 150 MB orijinal dosya sınırı vardır. JPEG, PNG ve WebP desteklenir. Görseller ve sonuçlar tarayıcı belleğinde tutulur; sayfa kapandığında kaybolur.

## Lisans

[ISC lisansı](LICENSE) ve [üçüncü taraf bildirimleri](THIRD_PARTY_NOTICES.md) korunmuştur.
