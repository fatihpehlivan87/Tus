import React, { useState } from 'react';
import {
  Sparkles,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
  Activity,
  GitBranch,
  AlertTriangle,
  Brain,
  ListChecks,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import { Drug, DrugGroup, GroupId } from '../types/pharmacology';
import { PhysiologyDiagram } from './PhysiologyDiagram';
import { GroupVisualSvg } from './GroupVisualSvg';

interface HolisticGroupCardProps {
  group: DrugGroup;
  groupDrugs: Drug[];
  storyPreference: 'primary' | 'alternative';
  onChangeStoryPreference: (choice: 'primary' | 'alternative') => void;
  onOpenDrug: (drugId: string) => void;
  onStartGroupRecall: (groupId: GroupId) => void;
  onStartMechanismRecall: () => void;
}

export const HolisticGroupCard: React.FC<HolisticGroupCardProps> = ({
  group,
  groupDrugs,
  storyPreference,
  onChangeStoryPreference,
  onOpenDrug,
  onStartGroupRecall,
  onStartMechanismRecall,
}) => {
  const [recallMode, setRecallMode] = useState(false);
  const [revealedDrugs, setRevealedDrugs] = useState<Record<string, boolean>>({});
  const [showLayer2, setShowLayer2] = useState(true);
  const [showLayer3, setShowLayer3] = useState(false);

  const { holisticMemory, mechanismMemory } = group;
  const hasIllustration = Boolean(holisticMemory.illustrationPath);
  const illustrationUrl = holisticMemory.illustrationPath
    ? `${import.meta.env.BASE_URL}${holisticMemory.illustrationPath}`
    : null;

  const isDrugVisible = (drugId: string) => !recallMode || Boolean(revealedDrugs[drugId]);

  const toggleRecallMode = () => {
    setRecallMode((prev) => !prev);
    setRevealedDrugs({});
  };

  return (
    <section className="bg-white border-2 border-indigo-200 rounded-2xl overflow-hidden shadow-sm">
      {/* Standalone Screenshot-Friendly Group Header */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-slate-900 text-white px-4 sm:px-5 py-4 space-y-2.5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-xs font-black tracking-wide">
                {group.shortName} • {groupDrugs.length} İLAÇ
              </span>
              <span className="text-xs text-indigo-200 font-semibold">
                {group.stationName}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">
              {group.name}
            </h2>
            <p className="text-xs sm:text-sm text-indigo-100 leading-snug">
              <strong>Grup Kimliği Çapası:</strong> {holisticMemory.groupAnchor}
            </p>
          </div>

          <button
            type="button"
            onClick={toggleRecallMode}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors shrink-0 ${
              recallMode
                ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                : 'bg-white/15 text-white hover:bg-white/25 border border-white/20'
            }`}
          >
            {recallMode ? (
              <>
                <Eye className="w-3.5 h-3.5" />
                Öğrenme Moduna Dön
              </>
            ) : (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                Hatırlama Modu (İsimleri Gizle)
              </>
            )}
          </button>
        </div>

        {/* All Drugs + Core EKG Strip (Screenshot Self-Contained Summary) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/15 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-300 font-semibold">Üyeler:</span>
            {groupDrugs.map((d) =>
              isDrugVisible(d.id) ? (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onOpenDrug(d.id)}
                  className="px-2.5 py-0.5 rounded-full bg-white/15 hover:bg-white/25 text-white font-bold border border-white/20 transition-colors"
                >
                  {d.name}
                </button>
              ) : (
                <button
                  key={d.id}
                  type="button"
                  onClick={() =>
                    setRevealedDrugs((prev) => ({ ...prev, [d.id]: true }))
                  }
                  className="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-200 border border-amber-300/40 font-bold"
                  title="Tıkla ve ilacı gör"
                >
                  ? (Göster)
                </button>
              )
            )}
          </div>
          {!recallMode && (
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 border border-emerald-300/30 font-bold">
              EKG: {group.ekgEffect}
            </span>
          )}
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-5">
        {/* ================================================================= */}
        {/* KATMAN 1: TOPLU İLAÇ HİKÂYESİ + GÖRSEL SAHNE + KELİME EŞLEŞTİRME  */}
        {/* ================================================================= */}
        <div className="space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-extrabold uppercase tracking-wider text-indigo-700 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Katman 1 • Grup Kimliği ve Toplu İlaç Ezberi
            </div>

            {holisticMemory.alternativeStory && (
              <div className="flex items-center gap-1 text-[11px]">
                <button
                  type="button"
                  onClick={() => onChangeStoryPreference('primary')}
                  className={`px-2.5 py-1 rounded-md font-bold border transition-colors ${
                    storyPreference === 'primary'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  Ana Fonetik Hikâye
                </button>
                <button
                  type="button"
                  onClick={() => onChangeStoryPreference('alternative')}
                  className={`px-2.5 py-1 rounded-md font-bold border transition-colors ${
                    storyPreference === 'alternative'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  Alternatif Yöntem
                </button>
              </div>
            )}
          </div>

          {/* Short Collective Story Callout */}
          <div className="rounded-xl border-2 border-amber-300 bg-amber-50 p-4 space-y-1.5">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
              {storyPreference === 'primary'
                ? 'Kısa Toplu Hafıza Hikâyesi (Tüm Üyeler Tek Cümlede)'
                : 'Alternatif Öğrenme Kodu'}
            </div>
            <p className="text-base sm:text-lg font-extrabold text-amber-950 leading-snug">
              {storyPreference === 'alternative' && holisticMemory.alternativeStory
                ? holisticMemory.alternativeStory
                : holisticMemory.shortStory}
            </p>
            {recallMode && (
              <p className="text-xs text-amber-800 font-semibold">
                Hatırlama Modu aktif: Hikâyedeki her ifadeden ve aşağıdaki sembollerden gerçek ilaç isimlerini zihninde kur, sonra kartlara tıklayarak kontrol et!
              </p>
            )}
          </div>

          {/* Visual Memory Scene (Raster WebP for IA/III/NON_VW or Crisp SVG for IB/IC/II/IV) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-7 space-y-2">
              <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-slate-800 bg-slate-950 shadow-inner">
                {hasIllustration && illustrationUrl ? (
                  <img
                    src={illustrationUrl}
                    alt={holisticMemory.illustrationAlt ?? `${group.shortName} görsel hafıza sahnesi`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <GroupVisualSvg groupId={group.id} recallMode={recallMode} />
                )}
                {recallMode && (
                  <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black shadow">
                    Etiketler Gizli — Sembolden Hatırla
                  </span>
                )}
              </div>

              {/* UI-Layer Symbol Legend for Text-Free Raster Illustrations */}
              {hasIllustration && holisticMemory.illustrationSymbols && (
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1.5">
                  <div className="text-[11px] font-bold uppercase text-slate-500">
                    Görseldeki Somut Sembollerin Açıklaması
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                    {holisticMemory.illustrationSymbols.map((item, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg bg-white border border-slate-200 px-2.5 py-1.5"
                      >
                        <div className="font-bold text-slate-900">{item.symbol}</div>
                        <div className="text-slate-600 text-[11px]">
                          {recallMode
                            ? 'Hatırlama Modu: Bu sembol hangi ilacı çağrıştırıyor?'
                            : item.meaning}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Word-by-Word Phonetic Reconstruction Mapping */}
            <div className="lg:col-span-5 space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                Hikâyeden Gerçek İlaç İsmine Ulaşma ({holisticMemory.wordMappings.length} Üye)
              </div>
              <div className="space-y-2">
                {holisticMemory.wordMappings.map((m) => {
                  const revealed = isDrugVisible(m.drugId);
                  return (
                    <div
                      key={m.drugId}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1 hover:border-indigo-300 transition-colors"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="text-xs font-extrabold text-amber-900 bg-amber-100 border border-amber-200 px-2 py-0.5 rounded-md">
                          {m.storyPhrase}
                        </span>
                        {revealed ? (
                          <button
                            type="button"
                            onClick={() => onOpenDrug(m.drugId)}
                            className="inline-flex items-center gap-1 text-sm font-black text-indigo-700 hover:underline"
                          >
                            → {m.drugName}
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedDrugs((prev) => ({ ...prev, [m.drugId]: true }))
                            }
                            className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-indigo-600 text-white hover:bg-indigo-700"
                          >
                            İlacı Göster
                          </button>
                        )}
                      </div>
                      {revealed ? (
                        <div className="text-[11px] text-slate-600">
                          <strong className="text-slate-800">Fonetik Köprü:</strong>{' '}
                          {m.phoneticBridge}
                        </div>
                      ) : (
                        <div className="text-[11px] text-slate-500 italic">
                          Bu ifadeden gerçek ilaç adını zihninde oluştur...
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* ================================================================= */}
        {/* KATMAN 2: ORTAK MEKANİZMA (METAFOR ≠ BİLİMSEL FİZYOLOJİ!)         */}
        {/* ================================================================= */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setShowLayer2((prev) => !prev)}
            className="w-full px-4 py-3 bg-indigo-50 hover:bg-indigo-100/80 transition-colors flex items-center justify-between gap-2 text-left"
            aria-expanded={showLayer2}
          >
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-indigo-800 flex items-center gap-1.5">
                <GitBranch className="w-4 h-4" />
                {group.id === 'NON_VW'
                  ? 'Katman 2 • 4 Bağımsız Mekanizma (Ortak Farmakolojik Mekanizma Yok!)'
                  : 'Katman 2 • Ortak Mekanizma (Hafıza Metaforu + Ayrı Bilimsel Fizyoloji)'}
              </div>
              <div className="text-[11px] text-indigo-900/80 mt-0.5">
                {mechanismMemory.templateLabel} • {group.apEffect} • {group.ekgEffect}
              </div>
            </div>
            {showLayer2 ? (
              <ChevronUp className="w-5 h-5 text-indigo-700 shrink-0" />
            ) : (
              <ChevronDown className="w-5 h-5 text-indigo-700 shrink-0" />
            )}
          </button>

          {showLayer2 && (
            <div className="p-4 space-y-4 bg-white border-t border-indigo-200">
              {/* Explicit separation: Creative Metaphor vs Real Physiology */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase text-amber-800">
                    <Sparkles className="w-3.5 h-3.5" />
                    Yaratıcı Hafıza Metaforu (Akılda Tutma Yöntemi)
                  </div>
                  <div className="text-sm font-extrabold text-amber-950">
                    {mechanismMemory.metaphorTitle}
                  </div>
                  <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
                    {recallMode
                      ? 'Hatırlama Modu: Bu grubun kanalını, iyon yönünü ve AP/EKG etkisini metafor üzerinden geri çağır.'
                      : mechanismMemory.metaphorStory}
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase text-emerald-800">
                    <Activity className="w-3.5 h-3.5" />
                    Bilimsel Fizyoloji Zinciri (Gerçek Mekanizma)
                  </div>
                  {recallMode ? (
                    <p className="text-xs text-emerald-900">
                      Hatırlama Modunda fizyoloji etiketleri gizlenir — aşağıdaki eğriye bakıp hangi fazın ve hangi EKG aralığının değiştiğini söyle!
                    </p>
                  ) : (
                    <dl className="text-xs text-emerald-950 space-y-1">
                      <div>
                        <dt className="inline font-bold">Hedef Kanal / Reseptör: </dt>
                        <dd className="inline">{mechanismMemory.channelOrReceptor}</dd>
                      </div>
                      <div>
                        <dt className="inline font-bold">İyon Akımı: </dt>
                        <dd className="inline">{mechanismMemory.ionFlux}</dd>
                      </div>
                      <div>
                        <dt className="inline font-bold">Hücre Tipi: </dt>
                        <dd className="inline">{mechanismMemory.cellType}</dd>
                      </div>
                      <div>
                        <dt className="inline font-bold">AP Fazı &amp; İletim/ERP: </dt>
                        <dd className="inline">
                          {mechanismMemory.apPhaseDetail} {mechanismMemory.conductionAndRefractoriness}
                        </dd>
                      </div>
                      <div>
                        <dt className="inline font-bold">Yüzey EKG Yansıması: </dt>
                        <dd className="inline font-semibold">{mechanismMemory.ecgRelationship}</dd>
                      </div>
                    </dl>
                  )}
                </div>
              </div>

              {/* Physiological Action Potential Template (Fast vs Slow vs Mixed) + Separate ECG */}
              <div className="space-y-1.5">
                <div className="w-full rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
                  <PhysiologyDiagram mode={group.id} recallMode={recallMode} />
                </div>
                <p className="text-[11px] text-slate-500">
                  <strong>Bilimsel Doğruluk Notu:</strong> {mechanismMemory.nonEcgDisclaimer}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* ================================================================= */}
        {/* KATMAN 3: İLACA ÖZGÜ MEKANİZMALAR, YAN ETKİLER & KARIŞTIRMA ÖNLEME */}
        {/* ================================================================= */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setShowLayer3((prev) => !prev)}
            className="w-full px-4 py-3 bg-slate-50 hover:bg-slate-100 transition-colors flex items-center justify-between gap-2 text-left"
            aria-expanded={showLayer3}
          >
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                Katman 3 • İlaca Özgü Mekanizmalar, İstisnalar, Yan Etkiler &amp; Karıştırma Koruması
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Ortak kuralı tekrar etme — her ilacın gruptan ayrılan ek mekanizması ve imza sınav farkı ({holisticMemory.wordMappings.length} ilaç)
              </div>
            </div>
            {showLayer3 ? (
              <ChevronUp className="w-5 h-5 text-slate-600 shrink-0" />
            ) : (
              <ChevronDown className="w-5 h-5 text-slate-600 shrink-0" />
            )}
          </button>

          {showLayer3 && (
            <div className="p-4 space-y-3 bg-white border-t border-slate-200">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {holisticMemory.wordMappings.map((m) => (
                  <div
                    key={m.drugId}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenDrug(m.drugId)}
                        className="text-sm font-black text-indigo-700 hover:underline"
                      >
                        {m.drugName} →
                      </button>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900">
                        {m.storyPhrase}
                      </span>
                    </div>
                    <div className="text-xs text-slate-800">
                      <strong className="text-indigo-800">İlaca Özgü Mekanizma / Fark:</strong>{' '}
                      {m.uniqueMechanismCue}
                    </div>
                    <div className="text-xs text-rose-900 bg-rose-50 border border-rose-200 rounded-lg p-2">
                      <strong>İmza Yan Etki / Klinik:</strong> {m.signatureSideEffect}
                    </div>
                  </div>
                ))}
              </div>

              {/* Confusion Guard */}
              <div className="rounded-xl border border-violet-200 bg-violet-50 p-3.5 flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-violet-700 shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm text-violet-950">
                  <strong>Benzer Gruplarla Karıştırma Koruması:</strong> {holisticMemory.confusionGuard}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Direct Active Recall Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
          <span className="text-xs text-slate-500 font-medium">
            Hikâyeyi zihninde canlandırdın mı? Hemen ipucusuz test et:
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onStartGroupRecall(group.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition-colors"
            >
              <ListChecks className="w-3.5 h-3.5" />
              {group.shortName} Üyelerini Yazarak Test Et
            </button>
            <button
              type="button"
              onClick={onStartMechanismRecall}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors"
            >
              <Brain className="w-3.5 h-3.5" />
              Mekanizma &amp; Farkları Test Et
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
