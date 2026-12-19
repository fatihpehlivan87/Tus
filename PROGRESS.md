# FarmakoHafıza – TUS | İlerleme Kaydı (PROGRESS)

**Son Güncelleme:** 2026-12-19  
**Aktif Dal:** `main`  
**Canlı Adres:** https://pehlivancaai.space/tus/  
**Durum:** V1.2 Tamamlandı — Bütünsel İlaç & Mekanizma Hafızası, Çift Fizyoloji Şablonu ve 3 Grup İllüstrasyonu Yayına Hazır

## V1.2 — Bütünsel İlaç ve Mekanizma Hafızası (Tamamlandı)
- [x] **Aşama 1 — Eğitim İçeriği (`antiarrhythmics.json`, `pharmacology.ts`, `docs/ANTIARITMIK_OGRENME_REHBERI.md`):**
  - 7 grubun tamamı (IA, IB, IC, II, III, IV, Sınıflandırma Dışı) için kısa (10–20 kelime), grup kimliği belirgin ve kelimeden gerçek ilaç isimlerini fonetik olarak geri çağıran toplu hafıza hikâyeleri, alternatif yöntemler ve kelime→ilaç eşleştirme haritaları oluşturuldu.
  - Ortak mekanizmalar için yaratıcı hafıza metaforları ile bilimsel fizyoloji açıklamaları (Hızlı Yanıtlı Ventrikül/Purkinje vs. Yavaş Yanıtlı SA/AV Nodal şablonları + AP ≠ Yüzey EKG uyarısı) ayrıştırıldı.
  - 21 ilacın tamamına ait ilaca özgü mekanizma farklılıkları (Amiodaron, Sotalol, Propafenon, Prokainamid/NAPA, İbutilid vs. Dofetilid, Adenozin, Digoksin, MgSO₄, Atropin vb.), 5 karşılaştırmalı mekanizma haritası ve 14 mekanizma hatırlama sorusu eklendi.
  - Dürüst kapsam notu (7 grup, 21 çekirdek TUS ajanı) eklendi; V1.1.1 tıbbi doğrulamaları korundu.
- [x] **Aşama 2 — Görsel Hafıza (`public/illustrations/*.webp`, `PhysiologyDiagram.tsx`, `GroupVisualSvg.tsx`, `VisualScenesView.tsx`):**
  - En zor 3 grup (Sınıf IA, Sınıf III, Sınıflandırma Dışı) için tutarlı stilde, metinsiz, optimize edilmiş WebP illüstrasyonlar üretildi (toplam ~142 KB; Türkçe sembol açıklamaları arayüz katmanında ve Hatırlama Modunda gizlenebilir).
  - IB, IC, II ve IV grupları için metinsiz Hatırlama Modu destekli tek başına kullanılabilir bütünsel SVG grup kartları oluşturuldu.
  - Aksiyon potansiyeli şeması iki ayrı bilimsel şablona (Hızlı Yanıtlı Ventrikül/Purkinje vs. Yavaş Yanıtlı SA/AV Nodal) ve ayrı Yüzey EKG bandına ayrıldı (temsili/ölçeksiz uyarısıyla).
- [x] **Aşama 3 — Uygulama Entegrasyonu (`HolisticGroupCard.tsx`, `App.tsx`, `CompareView.tsx`, `RecallStudioView.tsx`, `storage.ts`, `search.ts`):**
  - Öğren sekmesine 7 Bütünsel Grup Özeti ve grup seçildiğinde açılan 3 katmanlı Bütünsel Grup Kartı (Katman 1: Toplu Hikâye + Görsel + Kelime Eşleştirme; Katman 2: Metafor ≠ Fizyoloji + AP Şablonu; Katman 3: İlaca Özgü Farklar & Karıştırma Koruması) entegre edildi.
  - Karşılaştır sekmesine 5 "Neden Farklılar?" karşılaştırmalı mekanizma haritası eklendi.
  - Aktif Hatırlama stüdyosuna **Hikâye/Görsel → Tüm İlaç İsimleri** yönü ve **Mekanizma & Farklar (14 soru, çoklu deterministik + aşamalı ipucu)** modu eklendi.
  - `storage.ts` V1.0 → V1.2 ve V1.1.1 (`schemaVersion: 2`) → V1.2 (`schemaVersion: 3`) geriye dönük uyumlu migration ile korundu; mevcut kanıtlanmış ustalıklar sıfırlanmaz.
- [x] **Ek Bütünsel Sistem Haritaları (Üst Grup & Genel Sistem):**
  - `MasterSystemMap.tsx`: Vaughan Williams I–II–III–IV sınıflarını 2 fizyolojik kanatla (Hızlı Yanıtlı Ventrikül: I Giriş / III Çıkış; Yavaş Yanıtlı Nodal: II Gaz Freni / IV Kalsiyum Kilidi) tek zihin modelinde birleştiren ve Sınıflandırma Dışı 4 ajanı yapay ortak mekanizma olmadan ayrı acil masasında tutan sistem haritası (+ Hatırlama Modu).
  - `ClassISuperMapCard.tsx`: Sınıf I (Tümü: IA + IB + IC — 7 ilaç) üst grup filtresi, ortak hızlı Na⁺ mekanizması, ayrışma hızı spektrumu (`IB > IA > IC`), karşılaştırmalı ventriküler AP SVG'si ve 7 ilacı birden yazarak test etme modu (`RecallStudioView.tsx`).
  - Sınıf IV (`VERANDA'daki 'VERMEM!' -pamil kilidi`) ve Sınıf Dışı (`DİJİTAL OK SİNYALLİ pompa`, `MAGNEZYUM SÜLFAT`, `ATROPA'nın 'AT!' PİMLEYEN makası`) fonetik çağrışımları ilk gruplarla aynı kalite düzeyine yükseltildi.
- [x] **Aşama 4 — Doğrulama & Güvenli Canlıya Alma:** 25/25 Vitest regresyon testi, `tsc && vite build` (`/tus/`), GitHub `main` push ve yedekli `/var/www/tus` yayını.

## V1.1.1 Son Kalite Kontrolü
- [x] **Tıbbi Doğruluk (Dronedaron & 21 İlaç Son Taraması):** FDA & EMA Multaq monografları doğrulandı; Dronedaron'un iyotsuz yapısıyla tiroid/akciğer toksisitesinin Amiodaron'a kıyasla belirgin düşük olduğu korunurken, pazarlama sonrası nadir **interstisyel akciğer hastalığı / pnömonit / pulmoner fibrozis** bildirimleri JSON, rehber, karşılaştırma ve görsel sahneye eklendi. Lidokain ve Esmolol alternatif açıklamalarındaki iki küçük kesinlik ifadesi de yumuşatıldı.
- [x] **SRS Seviye 5/5 & Tekrar Senaryoları (`storage.ts`):** En yüksek ustalık seviyesindeki (5/5) kartların vadesi gelip ipucusuz doğru cevaplandığında `nextReviewAt` tarihinin güncellenmemesi hatası giderildi (14 gün ileri taşınıp vadesi gelenlerden düşer). Erken tekrar, ipuçlu tekrar (seviye düşürmeden ve vadesi gelmiş ipucusuz tekrarı ertelemeden), ipucu tavanında vadesi gelen tekrar ve yanlış cevap senaryoları tutarlı hâle getirildi.
- [x] **Regresyon Testleri & Canlıya Alma:** `npm test` (19/19), `npm run build`, GitHub `main` push ve geri dönüş yedeğiyle `/var/www/tus` güncellemesi (Caddy yapılandırmasına dokunulmadan) doğrulandı.

## V1.1 Tamamlananlar
- [x] **Tıbbi Doğruluk ve Birincil Kaynak Denetimi:**
  - **Digoksin rehber hatası düzeltildi:** `"Dışarı K⁺ atılamaz"` ifadesi kaldırıldı; Na⁺/K⁺-ATPaz (3 Na⁺ dışarı, 2 K⁺ içeri) blokajıyla K⁺'nın hücre içine girememesi (akutta hiperkalemi) ve K⁺ ile bağlanma yeri yarışması (kronikte hipokalemi) rehber ve JSON'da senkronize edildi.
  - **İbutilid vs. Dofetilid düzeltildi:** İbutilid için yanlış `"saf IKr blokeri"` ifadesi kaldırıldı; FDA Corvert monografındaki yavaş içe (ağırlıklı Na⁺) akım aktivasyonu + modern literatürdeki IKr blokajı işlendi; `"saf IKr"` yalnızca Dofetilid için korundu.
  - **WPW / Pre-eksitasyonlu AF güncellendi:** 2023 ACC/AHA AF ve 2019 ESC SVT kılavuzlarına göre `se-wpw-forbidden` sorusuna ve ilgili kartlara **β-blokerler** (Propranolol, Metoprolol, Esmolol) ile **IV Amiodaron** kontrendikasyonu (Class III: Harm) ve akut IV vs. kronik/oral nüansı eklendi.
  - **WHO INN kökleri resmi tanıma kavuşturuldu (`WHO/EMP/RHT/TSN/2018.1`):** `-olol`, `-caine` vs. `-cain-` (Flekainid dahil!), `-arone`, `-tilide`/`-ilide` (sematilid türevi Sınıf III), `-pamil` resmi tanımları güncellendi ve yaratıcı Türkçe çağrışımlardan kesin ayrıldı.
  - **Bağlamsal eşikler ve çoklu etkileşim mekanizmaları:** Sotalol `Betapace AF` (CrCl < 40 mutlak kontrendike) vs. `Betapace` VA (doz aralığı uzatımı), Metoprolol yüksek doz β₁ selektivite kaybı ve stabil HFrEF vs. akut dekompanse KKY, Dofetilid etkileşim mekanizmaları (Verapamil Cmax +%42, Simetidin/Trimetoprim OCT2, Ketokonazol CYP3A4+renal, HCTZ), Flekainid Brugada kontrendikasyonu eklendi.
- [x] **Yaratıcı Hafıza Ağı ve 7 Grup Mikro-Sahnesi:**
  - 7 grubun tamamına (IA, IB, IC, II, III, IV, Sınıflandırma Dışı) tüm üyeleri eksiksiz geri çağıracak somut mikro-sahneler kuruldu.
  - 7 zayıf çağrışım (*Flekainid, Metoprolol, Diltiazem, Dofetilid, Prokainamid, İbutilid, Sotalol*) baştan tasarlandı; 5 "D" ilacındaki (*Disopiramid, Dronedaron, Dofetilid, Diltiazem, Digoksin*) baş harf çakışmaları tamamen kaldırıldı.
  - Alternatif yöntemler arasında seçim ve kullanıcının kendi hafıza kodunu (`customMnemonics`) kaydetmesi eklendi.
- [x] **6 Etkileşimli SVG Görsel Hafıza Sahnesi (21/21 İlaç):**
  - Sahne 3 (Sınıf I), 4 (Sınıf II & IV), 5 (Sınıf III: 5 nöbetçi + İyotlu Vücut Haritası) ve 6 (Sınıf Dışı: 4 acil ajan) boş kutulardan metinsiz Hatırlama Modunda dahi doğrudan ilacı çağrıştıran özgün SVG sembollerine dönüştürüldü.
- [x] **Aktif Hatırlama, Dürüst Ustalık SRS, V1.0 → V1.1 Migration ve Serbest Hatırlama:**
  - Aynı oturumda/günde üst ustalığa çıkma bug'ı ve ipuçlu tekrarda seviye düşme bug'ı düzeltildi.
  - Sabit oturum destesiyle (`buildSessionDeck`) kuyruk atlama bug'ı giderildi; **Karma Tekrar (Interleaving)** eklendi.
  - `App.tsx`, `RecallStudioView.tsx` ve `DrugDetailModal.tsx` tek doğruluk kaynağı (`getMasteryStats`, `isDimensionMastered`) ile hizalandı.
  - Geriye dönük uyumlu V1.0 → V1.1 migration (`schemaVersion: 2`) yazıldı; notlar/puanlamalar korunarak kanıtlanmamış V1.0 seviye 3+ kayıtları 1 ipucusuz doğrulamaya hazır biçimde dürüstçe taşındı.
  - Deterministik **Grup → Tüm Üyeler serbest hatırlama** ve **Yan Etkiden İlaç Bulma (Seçeneksiz Yazma)** modları eklendi.
- [x] **3 Katmanlı Kart Hiyerarşisi & Koyu Tema Kontrastı:** `DrugDetailModal.tsx` 3 katmana (Hızlı Hatırlama, TUS Kritik Bilgi, Açılır Ayrıntı & Kaynaklar) bölündü; `src/index.css` koyu tema renkli bilgi kutusu kontrastları güçlendirildi.
- [x] **Doğrulama & Canlıya Alma:** `npm test` (17/17), `npm run build` (`base: '/tus/'`), geri dönüş yedeği alınarak `/var/www/tus` güncellemesi (Caddy yapılandırmasına dokunulmadan), canlı URL/asset/manifest HTTP 200 kontrolü tamamlandı.

## V1.0 Geçmişi
- [x] V1.0 temel uygulama, 21 ilaçlık JSON paketi, 5 görsel sahne, koyu tema, PWA desteği ve `/var/www/tus` ilk canlıya alma (`70a944b`).
