# FarmakoHafıza – TUS | İlerleme Kaydı (PROGRESS)

**Son Güncelleme:** 2026-12-19  
**Aktif Dal:** `main`  
**Canlı Adres:** https://pehlivancaai.space/tus/  
**Durum:** V1.0 Tamamlandı, GitHub'a push edildi ve canlıya alındı

## Tamamlananlar
- [x] Repo `/home/abuz/Tus` dizinine klonlandı, izole ED25519 Deploy Key (`github-tus`) yapılandırıldı ve `main` dalı GitHub'a push edildi.
- [x] **Aşama 1:** TUS antiaritmik kaynak doğrulaması ve bağımsız rehber `docs/ANTIARITMIK_OGRENME_REHBERI.md` oluşturuldu.
- [x] **Aşama 2:** React 18 + Vite 5 + TypeScript + Tailwind CSS 3 uygulaması, modüler JSON paketi (`src/data/packs/antiarrhythmics.json`), 5 interaktif SVG görsel hafıza sahnesi, deterministik arama, karşılaştırma, aşamalı aktif hatırlama + SRS ve çoklu cevaplı yan etki çalışması geliştirildi.
- [x] **Son İçerik & UI Kalite Kontrolü:**
  - Sınıf II & IV kapsamı güçlendirildi: *Sınıf II Üçlüsü* ve *Sınıf II vs. Sınıf IV* karşılaştırmaları, *Sınıf II & IV (SA/AV Düğüm Fren Odası)* 5. görsel sahnesi, Aksiyon Potansiyeli sahnesine hizalı EKG şeridi, WPW & hipoglisemi maskeleme çoklu cevaplı yan etki soruları ve Sınıf II/IV alternatif hafıza bağları eklendi.
  - Mobil Safari iyileştirmeleri: `text-base sm:text-sm` ile iOS odaklanma zoom'u engellendi, `overflow-x: hidden`, `viewport-fit=cover` ve güvenli alan dolgusu eklendi.
  - Tailwind v3 uyumluluk düzeltmeleri (`backdrop-blur-xs` → `backdrop-blur-sm`, `shadow-xs` → `shadow-sm`) ve yüksek kontrastlı Açık/Koyu tema geçişi (`localStorage`) eklendi.
  - Hafif iPhone PWA desteği (`manifest.webmanifest`, `icon.svg`, `apple-touch-icon.png`) ve önbellek bayatlamasını önleyen `Cache-Control: no-cache, must-revalidate` başlıkları eklendi.
- [x] **Canlıya Alma:** Vite `base: '/tus/'` ile derlenen `dist/` dosyaları `/var/www/tus` dizinine yerleştirildi. `pehlivancaai.space` domainini sunan aktif web sunucusu **Caddy** (`/etc/caddy/Caddyfile`) yedeklenerek (`/etc/caddy/Caddyfile.bak.20261219`) `/tus/` statik SPA rotası eklendi, `caddy validate` ile doğrulandı ve reload edildi (ek Node.js servisi açılmadı).
- [x] **Doğrulama:** `npm test` (6/6), `npm run build`, canlı `/tus/` + alt yol yenileme + asset/manifest/ikon + mevcut projeler (`LearnWithWords`, `Starwords`, `SpideyWords`, `Hub`, `Özel Öğretmen`, `Kelime Ezberi`) HTTP 200 doğrulandı.
