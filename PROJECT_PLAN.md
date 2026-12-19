# FarmakoHafıza – TUS | V1.0 Proje Planı

**Kapsam:** Antiaritmik İlaçlar (Vaughan Williams IA, IB, IC, II, III, IV + Sınıflandırma Dışı / Ritim Yönetim Ajanları: Adenozin, Digoksin, Magnezyum Sülfat, Atropin).

> **Uyarı:** Bu içerik yalnızca TUS eğitimi amaçlıdır; klinik karar destek sistemi değildir.

## Aşamalar

### Aşama 1 — Eğitim Araştırması, Hafıza Sistemi ve Rehber
1. TUS farmakoloji müfredatına göre antiaritmik ilaçların güvenilir kaynaklardan (Katzung, Goodman & Gilman, StatPearls/NCBI, ACC/AHA, ESC, WHO INN kökleri) doğrulanması.
2. Çok katmanlı hafıza sisteminin tasarlanması:
   - **Ana Çerçeve:** *Kardiyak Elektrik Santrali* (Kalbin İletim İstasyonu Hafıza Sarayı) — anatomik iletim yolu ve aksiyon potansiyeli fazlarıyla doğrudan eşleşen mekânsal ağ.
   - **İsim Kökleri vs. Fonetik Çağrışım:** Gerçek WHO/INN farmakolojik kökler ile Türkçe fonetik çağrışımların kesin ayrımı.
   - **Mekanizma vs. Ezber Ayrımı:** Mekanizmadan türetilebilen etkiler ile saf ezber gerektiren istisnaların ayrılması.
   - **Karşılaştırmalı Çiftler:** Karıştırılma riski yüksek ilaçların ayırt edici haritaları.
   - **Eleştirel Kalite Denetimi:** Her çağrışımın "ipucu → ilaç adı → grup → mekanizma → yan etki" yönünde test edilmesi.
3. Uygulamadan bağımsız okunabilir `docs/ANTIARITMIK_OGRENME_REHBERI.md` dosyasının oluşturulması ve ara commit + push.

### Aşama 2 — Web Uygulaması (React + Vite + TypeScript + Tailwind CSS)
1. Node 18 uyumlu hafif proje iskeleti (`React 18 + Vite 5 + TypeScript + Tailwind CSS 3`).
2. Gelecekte yeni konuların eklenebilmesine uygun modüler JSON içerik paketi (`src/data/packs/antiarrhythmics.json` + şema tipleri).
3. İnteraktif Görsel Hafıza Sahneleri (4 adet tıklanabilir hotspot'lu, Hatırlama Modu destekli özel SVG sahnesi):
   - Kardiyak Elektrik Santrali Genel Haritası
   - Aksiyon Potansiyeli & EKG Etki Sahnesi
   - Sınıf I (IA / IB / IC) Sodyum Kapısı Odası
   - Sınıf III & Sınıflandırma Dışı Ajanlar Odası
4. Uygulama Özellikleri:
   - Deterministik yerel arama (ilaç, grup, hece/kök, mekanizma, yan etki).
   - Öğrenme kartları (grup kuralları → ilaç istisnaları, mekanizma vs. ezber, alternatif yöntemler).
   - Gruplar arası ve ilaçlar arası karşılaştırma ekranı.
   - Aşamalı ipucu kaldırmalı Aktif Hatırlama (3 seviye: Tam İpucu → Az İpucu → İpucusuz Serbest Hatırlama) + çoklu doğru cevap destekli Yan Etki → İlaç çalışması.
   - Grup / Mekanizma / Yan Etki için ayrı ustalık takibi + basit Aralıklı Tekrar (SRS) + Yanlışlar Kuyruğu (`localStorage`).
   - Kişisel ezber notları ve hafıza tekniği oylaması (Faydalı / Kafa Karıştırıcı).

### Aşama 3 — Doğrulama ve Teslimat
1. TypeScript derleme, production build ve içerik bütünlüğü testleri.
2. Temel öğrenme, arama, hatırlama, ilerleme kaydı ve mobil görünüm doğrulaması.
3. Tıbbi doğruluk ve çağrışım kalitesi son denetimi, `PROGRESS.md` güncellemesi, final commit + push.
