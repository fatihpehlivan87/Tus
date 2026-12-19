# FarmakoHafıza – TUS | İlerleme Kaydı (PROGRESS)

**Son Güncelleme:** 2026-12-19  
**Aktif Dal:** `main`  
**Durum:** V1.0 Tamamlandı (Yerel commitler hazır; GitHub push için kimlik doğrulaması bekleniyor)

## Tamamlananlar
- [x] Repo `/home/abuz/Tus` dizinine klonlandı ve ortam doğrulandı (Node `v18.19.1`, npm `9.2.0`).
- [x] `PROJECT_PLAN.md` oluşturuldu.
- [x] **Aşama 1:** TUS antiaritmik kaynak doğrulaması (Katzung, Goodman & Gilman, NCBI StatPearls, WHO INN, CAST/ANDROMEDA/PALLAS) ve *Kardiyak Elektrik Santrali* hafıza sistemi geliştirildi.
- [x] **Aşama 1:** Bağımsız rehber `docs/ANTIARITMIK_OGRENME_REHBERI.md` oluşturuldu ve commit alındı.
- [x] **Aşama 2:** React 18 + Vite 5 + TypeScript + Tailwind CSS 3 proje iskeleti kuruldu.
- [x] **Aşama 2:** Modüler JSON içerik paketi (`src/data/packs/antiarrhythmics.json`) ve paket kayıt defteri (`src/data/packRegistry.ts`) oluşturuldu (21 ilaç, 7 grup, 8 karşılaştırma çifti, 10 çoklu/tekil yan etki sorusu, 4 görsel sahne, 17 referans).
- [x] **Aşama 2:** 4 interaktif SVG görsel hafıza sahnesi (`VisualScenesView.tsx`) tıklanabilir hotspot ve Hatırlama Modu ile tamamlandı.
- [x] **Aşama 2:** Deterministik yerel arama (`src/utils/search.ts`), ilaç detay kartı (`DrugDetailModal.tsx`), grup/ilaç/kök karşılaştırma (`CompareView.tsx`), aşamalı ipucu kaldırmalı aktif hatırlama + SRS + çoklu cevaplı yan etki çalışması (`RecallStudioView.tsx`) ve `localStorage` yönetimi (`src/utils/storage.ts`) tamamlandı.
- [x] **Aşama 3:** `npm test` (6/6 Vitest içerik & mantık testi) ve `npm run build` (`tsc && vite build`) hatasız geçti.

## Notlar
- `git push origin main` komutu sunucuda GitHub HTTPS kimlik bilgisi (`Username for 'https://github.com'`) istediği için otomatik push yapılamadı; tüm commitler `main` dalında hazırdır.
- Canlıya deploy edilmedi ve diğer projelere dokunulmadı.
