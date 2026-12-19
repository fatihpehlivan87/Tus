import React, { useState } from 'react';
import {
  Sparkles,
  Eye,
  EyeOff,
  Zap,
  ArrowRight,
  ListChecks,
  GitBranch,
} from 'lucide-react';
import { ClassISuperMap, Drug, DrugGroup, GroupId } from '../types/pharmacology';

interface ClassISuperMapCardProps {
  superMap: ClassISuperMap;
  subGroups: DrugGroup[]; // [IA, IB, IC]
  drugs: Drug[]; // All 7 Class I drugs
  onSelectSubGroup: (gid: GroupId) => void;
  onOpenDrug: (drugId: string) => void;
  onStartClassIRecall: () => void;
}

export const ClassISuperMapCard: React.FC<ClassISuperMapCardProps> = ({
  superMap,
  subGroups,
  drugs,
  onSelectSubGroup,
  onOpenDrug,
  onStartClassIRecall,
}) => {
  const [recallMode, setRecallMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const isVisible = (id: string) => !recallMode || Boolean(revealedIds[id]);

  return (
    <section className="bg-white border-2 border-indigo-300 rounded-2xl overflow-hidden shadow-sm">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-950 via-violet-950 to-slate-900 text-white px-4 sm:px-5 py-4 space-y-2.5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-amber-300">
              <Zap className="w-3.5 h-3.5" />
              Üst Grup Haritası • Sınıf IA + IB + IC (7 İlaç Tek Haritada)
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">
              {superMap.title}
            </h2>
            <p className="text-xs sm:text-sm text-indigo-100 leading-relaxed">
              {superMap.sharedMechanism}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setRecallMode((prev) => !prev);
              setRevealedIds({});
            }}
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
                Hatırlama Modu (7 İlacı Gizle)
              </>
            )}
          </button>
        </div>

        {/* Kinetics Spectrum Banner */}
        <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5 text-xs text-amber-100 space-y-1">
          <div>
            <strong className="text-white">Ayrışma Hızı Spektrumu:</strong>{' '}
            {superMap.kineticsSpectrum}
          </div>
          <div>
            <strong className="text-white">APD &amp; QT Farkı:</strong>{' '}
            {superMap.subGroupOrderNote}
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-5">
        {/* Umbrella Memory Story */}
        <div className="rounded-xl border-2 border-amber-300 bg-amber-50 p-3.5 space-y-1">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Sınıf I Bütünsel Çatı Hikâyesi (IA + IB + IC)
          </div>
          <p className="text-xs sm:text-sm font-bold text-amber-950 leading-relaxed">
            {superMap.umbrellaStory}
          </p>
        </div>

        {/* Unified Fast-Response AP Comparison SVG (IA vs IB vs IC on ONE scientifically accurate Ventricular template!) */}
        <div className="space-y-1.5">
          <div className="text-xs font-extrabold uppercase tracking-wider text-indigo-800 flex items-center gap-1.5">
            <GitBranch className="w-4 h-4" />
            Hızlı Yanıtlı Hücrede (Ventrikül / Purkinje) IA vs. IB vs. IC Karşılaştırması
          </div>
          <div className="w-full rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
            <svg
              viewBox="0 0 760 250"
              className="w-full h-full"
              role="img"
              aria-label="Sınıf IA, IB ve IC hızlı yanıtlı ventriküler aksiyon potansiyeli ve ayrışma hızı karşılaştırması"
            >
              <rect width="760" height="250" fill="#020617" />
              {/* Left: Overlaid Fast-Response Ventricular AP */}
              <rect x="12" y="12" width="446" height="226" rx="12" fill="#0f172a" stroke="#334155" strokeWidth="1.2" />
              <line x1="52" y1="52" x2="52" y2="206" stroke="#475569" strokeWidth="1.5" />
              <line x1="52" y1="206" x2="442" y2="206" stroke="#475569" strokeWidth="1.5" />

              {/* Baseline */}
              <path
                d="M 68 192 L 106 192 L 116 66 L 146 94 C 190 88, 240 94, 276 116 C 304 140, 322 168, 340 192 L 434 192"
                fill="none"
                stroke="#64748b"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              {/* IB: Shortened Phase 3 (sky) */}
              <path
                d="M 244 104 C 272 136, 286 168, 300 192"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="3.6"
                strokeDasharray="5 4"
                strokeLinecap="round"
              />
              {/* IA: Moderate Phase 0 + Prolonged Phase 3 (indigo) */}
              <path
                d="M 106 192 L 128 70 L 158 94 C 216 88, 280 96, 324 118 C 356 142, 376 168, 398 192"
                fill="none"
                stroke="#818cf8"
                strokeWidth="3.6"
                strokeDasharray="7 4"
                strokeLinecap="round"
              />
              {/* IC: Markedly Slowed Phase 0, APD unchanged (violet) */}
              <path
                d="M 106 192 L 154 78 L 178 96 C 212 90, 250 96, 280 116 C 306 140, 324 168, 340 192"
                fill="none"
                stroke="#c084fc"
                strokeWidth="4"
                strokeDasharray="6 4"
                strokeLinecap="round"
              />

              {/* Right: Dissociation Kinetics & ECG Ladder */}
              <rect x="470" y="12" width="278" height="226" rx="12" fill="#091124" stroke="#1e3a5f" strokeWidth="1.2" />
              {/* 3 horizontal kinetic speed bars */}
              <rect x="492" y="68" width="234" height="36" rx="8" fill="#082f49" stroke="#38bdf8" strokeWidth="1.5" />
              <rect x="492" y="116" width="234" height="36" rx="8" fill="#1e1b4b" stroke="#818cf8" strokeWidth="1.5" />
              <rect x="492" y="164" width="234" height="36" rx="8" fill="#2e1065" stroke="#c084fc" strokeWidth="1.5" />

              {!recallMode && (
                <>
                  <text x="235" y="34" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="800">
                    HIZLI YANITLI VENTRİKÜL AP (Temsili / Ölçeksiz)
                  </text>
                  <text x="46" y="70" textAnchor="end" fill="#94a3b8" fontSize="9.5">+20</text>
                  <text x="46" y="196" textAnchor="end" fill="#94a3b8" fontSize="9.5">-90</text>
                  <text x="172" y="64" fill="#c084fc" fontSize="11" fontWeight="800">IC: Faz 0↓↓↓ (QRS↑↑↑)</text>
                  <text x="278" y="176" textAnchor="middle" fill="#38bdf8" fontSize="11" fontWeight="800">IB: APD↓</text>
                  <text x="394" y="142" textAnchor="middle" fill="#a5b4fc" fontSize="11" fontWeight="800">IA: APD↑ (QT↑)</text>
                  <text x="235" y="226" textAnchor="middle" fill="#94a3b8" fontSize="10">
                    Gri: Bazal • Üçü de hızlı Na⁺ kanalını bloke eder (AP ≠ Yüzey EKG)
                  </text>

                  <text x="609" y="34" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="800">
                    AYRIŞMA HIZI &amp; EKG ÖZETİ
                  </text>
                  <text x="609" y="50" textAnchor="middle" fill="#94a3b8" fontSize="9.5">
                    Hızlı ayrılan = QRS az değişir • Yavaş ayrılan = QRS↑↑↑
                  </text>
                  <text x="609" y="84" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="800">
                    IB • En Hızlı Ayrışma → QRS Sabit, APD↓
                  </text>
                  <text x="609" y="97" textAnchor="middle" fill="#cbd5e1" fontSize="9.5">
                    İskemik ventrikül seçici (Atriyum etkisiz)
                  </text>
                  <text x="609" y="132" textAnchor="middle" fill="#a5b4fc" fontSize="11" fontWeight="800">
                    IA • Orta Ayrışma + K⁺ → QRS↑, QT↑
                  </text>
                  <text x="609" y="145" textAnchor="middle" fill="#cbd5e1" fontSize="9.5">
                    APD &amp; ERP uzar → Torsades (TdP) riski!
                  </text>
                  <text x="609" y="180" textAnchor="middle" fill="#d8b4fe" fontSize="11" fontWeight="800">
                    IC • En Yavaş Ayrışma → QRS↑↑↑, APD Sabit
                  </text>
                  <text x="609" y="193" textAnchor="middle" fill="#fecdd3" fontSize="9.5">
                    MI / Yapısal kalp (CAST) &amp; Brugada YASAK!
                  </text>
                  <text x="609" y="224" textAnchor="middle" fill="#94a3b8" fontSize="9.5">
                    Sıra: IB &gt; IA &gt; IC (Ayrışma) | IC &gt; IA &gt; IB (QRS)
                  </text>
                </>
              )}
            </svg>
          </div>
        </div>

        {/* Side-by-side IA, IB, IC Sub-group Cards with ALL 7 Drugs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {subGroups.map((sg) => {
            const members = drugs.filter((d) => d.groupId === sg.id);
            const borderColor =
              sg.id === 'IA'
                ? 'border-indigo-200 bg-indigo-50/40'
                : sg.id === 'IB'
                ? 'border-sky-200 bg-sky-50/40'
                : 'border-violet-200 bg-violet-50/40';
            return (
              <div
                key={sg.id}
                className={`rounded-xl border p-3.5 flex flex-col justify-between gap-3 ${borderColor}`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-black text-slate-900">
                      {sg.shortName} ({members.length} İlaç)
                    </span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-800">
                      {sg.apEffect}
                    </span>
                  </div>

                  <p className="text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg p-2.5 leading-snug">
                    {sg.holisticMemory.shortStory}
                  </p>

                  <div className="space-y-1.5">
                    {sg.holisticMemory.wordMappings.map((m) => (
                      <div
                        key={m.drugId}
                        className="flex flex-wrap items-center justify-between gap-1 text-xs bg-white/80 border border-slate-200 rounded-lg px-2.5 py-1.5"
                      >
                        <span className="text-[11px] font-bold text-amber-900">
                          {m.storyPhrase}
                        </span>
                        {isVisible(m.drugId) ? (
                          <button
                            type="button"
                            onClick={() => onOpenDrug(m.drugId)}
                            className="font-black text-indigo-700 hover:underline"
                          >
                            → {m.drugName}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedIds((prev) => ({ ...prev, [m.drugId]: true }))
                            }
                            className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-600 text-white"
                          >
                            Göster
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between gap-2 text-xs">
                  <span className="text-[11px] text-slate-600 font-semibold">
                    {recallMode ? 'EKG: ?' : sg.ekgEffect}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectSubGroup(sg.id)}
                    className="inline-flex items-center gap-1 font-bold text-indigo-700 hover:underline shrink-0"
                  >
                    Alt Grubu Aç
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Action bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <span className="text-xs text-slate-500 font-medium">
            Sınıf I&apos;in 7 ilacını (IA + IB + IC) tek seferde ipucusuz hatırlamayı dene:
          </span>
          <button
            type="button"
            onClick={onStartClassIRecall}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition-colors"
          >
            <ListChecks className="w-4 h-4" />
            Sınıf I (7 İlaç) Toplu Yazma Testini Başlat
          </button>
        </div>
      </div>
    </section>
  );
};
