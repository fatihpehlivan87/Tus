# FarmakoHafıza – TUS | V1.0 — Antiaritmikler

TUS'a hazırlanan öğrenciler için farmakolojik ilaçları, gruplarını, etki mekanizmalarını ve kritik yan etkilerini **anlamlı hafıza bağlantıları**, **mekânsal hafıza sarayı**, **gerçek kök/fonetik kod ayrımı**, **aşama aşama ipucu kaldırmalı aktif hatırlama** ve **aralıklı tekrar (SRS)** ile uzun süreli öğrenmeye yönelik yerel web uygulaması ve bağımsız öğrenme rehberi.

> **Uyarı:** Bu proje yalnızca tıp eğitimi ve TUS hazırlığı amaçlıdır; klinik karar destek sistemi değildir.

## Kapsanan İlaçlar (21 Ajan)
- **Sınıf IA:** Kinidin, Prokainamid, Disopiramid
- **Sınıf IB:** Lidokain, Meksiletin
- **Sınıf IC:** Flekainid, Propafenon
- **Sınıf II:** Propranolol, Metoprolol, Esmolol
- **Sınıf III:** Amiodaron *(I+II+III+IV)*, Dronedaron *(iyotsuz I–IV)*, Sotalol *(II+III)*, İbutilid, Dofetilid
- **Sınıf IV:** Verapamil, Diltiazem
- **Sınıflandırma Dışı / Ritim Yönetim Ajanları:** Adenozin, Digoksin, Magnezyum Sülfat, Atropin

## Bağımsız Öğrenme Rehberi
Uygulamayı açmadan da okunabilecek tam eğitim rehberi: [docs/ANTIARITMIK_OGRENME_REHBERI.md](docs/ANTIARITMIK_OGRENME_REHBERI.md)

## Kurulum ve Çalıştırma
```bash
npm install
npm run dev
```

Üretim derlemesi ve doğrulama testleri:
```bash
npm test
npm run build
```

## Mimari Özeti
- **Frontend:** React 18 + Vite 5 + TypeScript + Tailwind CSS 3 (Node 18+ uyumlu).
- **Tamamen Yerel:** Backend, giriş ekranı veya ücretli AI API gerektirmez. İlerleme, SRS takvimi, yanlışlar kuyruğu, kişisel notlar ve hafıza tekniği oylamaları `localStorage` üzerinde saklanır.
- **Modüler JSON İçerik Paketi:** Yeni farmakoloji konuları `src/data/packs/` altına yeni JSON dosyaları eklenip `src/data/packRegistry.ts` içine kaydedilerek genişletilebilir.
