# FarmakoHafıza – TUS | İlerleme Kaydı (PROGRESS)

**Son Güncelleme:** 2026-12-19  
**Aktif Dal:** `main`  
**Canlı Adres:** https://pehlivancaai.space/tus/  
**Durum:** V1.1.1 Tamamlandı — Son Kalite Kontrolü (Dronedaron ILD Nüansı & SRS Seviye 5/5 Düzeltmesi) Yayında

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
