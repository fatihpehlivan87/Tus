import React, { useMemo, useState } from 'react';
import {
  Brain,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Eye,
  AlertTriangle,
  Sparkles,
  Layers,
} from 'lucide-react';
import {
  Drug,
  DrugGroup,
  MasteryDimension,
  SideEffectChallenge,
  UserState,
} from '../types/pharmacology';
import { getDrugProgress } from '../utils/storage';

interface RecallStudioViewProps {
  drugs: Drug[];
  groups: DrugGroup[];
  sideEffectChallenges: SideEffectChallenge[];
  userState: UserState;
  onRecordReview: (
    drugId: string,
    dimension: MasteryDimension,
    remembered: boolean,
    cueLevel: 'none' | 'minimal' | 'full'
  ) => void;
  onOpenDrug: (drugId: string) => void;
}

type StudioMode = 'progressive' | 'side-effect-quiz';
type QueueMode = 'all' | 'due' | 'mistakes';
type CueLevel = 'full' | 'minimal' | 'none';

const DIMENSION_LABELS: Record<MasteryDimension, string> = {
  group: 'Grup & Sınıflandırma',
  mechanism: 'Etki Mekanizması & EKG',
  sideEffect: 'Önemli Yan Etkiler & Tuzak',
};

export const RecallStudioView: React.FC<RecallStudioViewProps> = ({
  drugs,
  groups,
  sideEffectChallenges,
  userState,
  onRecordReview,
  onOpenDrug,
}) => {
  const [studioMode, setStudioMode] = useState<StudioMode>('progressive');
  const [queueMode, setQueueMode] = useState<QueueMode>('all');
  const [dimension, setDimension] = useState<MasteryDimension>('group');
  const [cueLevel, setCueLevel] = useState<CueLevel>('minimal');
  const [cardIndex, setCardIndex] = useState(0);
  const [userAttempt, setUserAttempt] = useState('');
  const [showAnswer, setShowAnswer] = useState(false);

  // Side-effect multi-answer quiz state
  const [seIndex, setSeIndex] = useState(0);
  const [selectedSeDrugs, setSelectedSeDrugs] = useState<string[]>([]);
  const [seChecked, setSeChecked] = useState(false);

  const groupMap = useMemo(() => new Map(groups.map((g) => [g.id, g])), [groups]);
  const drugMap = useMemo(() => new Map(drugs.map((d) => [d.id, d])), [drugs]);

  const queue = useMemo(() => {
    const now = Date.now();
    if (queueMode === 'mistakes') {
      const mistakeIds = Array.from(
        new Set(
          userState.mistakes
            .filter((m) => m.dimension === dimension)
            .map((m) => m.drugId)
        )
      );
      return mistakeIds.map((id) => drugMap.get(id)).filter((d): d is Drug => Boolean(d));
    }
    if (queueMode === 'due') {
      return drugs.filter((d) => {
        const p = getDrugProgress(userState, d.id)[dimension];
        return p.lastReviewedAt !== null && p.nextReviewAt <= now;
      });
    }
    // Sort by lowest mastery level first so weak items surface naturally
    return [...drugs].sort((a, b) => {
      const pa = getDrugProgress(userState, a.id)[dimension].level;
      const pb = getDrugProgress(userState, b.id)[dimension].level;
      return pa - pb;
    });
  }, [drugs, drugMap, queueMode, dimension, userState]);

  const currentDrug = queue.length > 0 ? queue[cardIndex % queue.length] : null;
  const currentGroup = currentDrug ? groupMap.get(currentDrug.groupId) : undefined;
  const currentDimProgress = currentDrug
    ? getDrugProgress(userState, currentDrug.id)[dimension]
    : null;

  const handleGrade = (remembered: boolean) => {
    if (!currentDrug) return;
    onRecordReview(currentDrug.id, dimension, remembered, cueLevel);
    setShowAnswer(false);
    setUserAttempt('');
    setCardIndex((prev) => prev + 1);
  };

  // Multi-answer side effect quiz helpers
  const activeChallenge = sideEffectChallenges[seIndex % sideEffectChallenges.length];
  const toggleSeDrug = (id: string) => {
    if (seChecked) return;
    setSelectedSeDrugs((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const seEvaluation = useMemo(() => {
    if (!seChecked || !activeChallenge) return null;
    const expected = new Set(activeChallenge.acceptedDrugIds);
    const chosen = new Set(selectedSeDrugs);
    const correctSelected = selectedSeDrugs.filter((id) => expected.has(id));
    const wrongSelected = selectedSeDrugs.filter((id) => !expected.has(id));
    const missed = activeChallenge.acceptedDrugIds.filter((id) => !chosen.has(id));
    const isExact = wrongSelected.length === 0 && missed.length === 0;
    return { correctSelected, wrongSelected, missed, isExact };
  }, [seChecked, activeChallenge, selectedSeDrugs]);

  const handleNextChallenge = () => {
    setSeIndex((prev) => (prev + 1) % sideEffectChallenges.length);
    setSelectedSeDrugs([]);
    setSeChecked(false);
  };

  return (
    <div className="space-y-4">
      {/* Mode switcher */}
      <div className="bg-white border border-slate-200 rounded-xl p-2 flex flex-col sm:flex-row gap-2">
        <button
          type="button"
          onClick={() => setStudioMode('progressive')}
          className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
            studioMode === 'progressive'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Brain className="w-4 h-4" />
          Aşamalı Aktif Hatırlama & SRS
        </button>
        <button
          type="button"
          onClick={() => setStudioMode('side-effect-quiz')}
          className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
            studioMode === 'side-effect-quiz'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Layers className="w-4 h-4" />
          Yan Etkiden İlaç Bulma (Çoklu Cevaplı)
        </button>
      </div>

      {studioMode === 'progressive' ? (
        <div className="space-y-4">
          {/* Controls */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Queue filter */}
              <div>
                <div className="text-[11px] font-bold uppercase text-slate-500 mb-1.5">
                  Çalışma Kuyruğu
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['all', 'Tümü (Zayıftan Başla)'],
                      ['due', 'Tekrar Zamanı (SRS)'],
                      ['mistakes', `Yanlışlar (${userState.mistakes.filter((m) => m.dimension === dimension).length})`],
                    ] as [QueueMode, string][]
                  ).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        setQueueMode(mode);
                        setCardIndex(0);
                        setShowAnswer(false);
                        setUserAttempt('');
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        queueMode === mode
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dimension selector */}
              <div>
                <div className="text-[11px] font-bold uppercase text-slate-500 mb-1.5">
                  Ölçülen Boyut (Ayrı Takip)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(['group', 'mechanism', 'sideEffect'] as MasteryDimension[]).map((dim) => (
                    <button
                      key={dim}
                      type="button"
                      onClick={() => {
                        setDimension(dim);
                        setCardIndex(0);
                        setShowAnswer(false);
                        setUserAttempt('');
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        dimension === dim
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {dim === 'group' ? 'Grup' : dim === 'mechanism' ? 'Mekanizma' : 'Yan Etki'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Progressive Cue Fading */}
              <div>
                <div className="text-[11px] font-bold uppercase text-slate-500 mb-1.5">
                  İpucu Seviyesi (Aşamalı Kaldırma)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['full', '1. Tam İpucu'],
                      ['minimal', '2. Az İpucu'],
                      ['none', '3. İpucusuz (Ustalık)'],
                    ] as [CueLevel, string][]
                  ).map(([level, label]) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setCueLevel(level)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        cueLevel === level
                          ? level === 'none'
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-amber-600 text-white border-amber-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {cueLevel !== 'none' && (
              <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                <strong>Not:</strong> Gerçek öğrenme ölçütü ipucu olmadan hatırlamaktır. İpuçlu tekrarlarda seviye en fazla {cueLevel === 'full' ? '2/5' : '3/5'} olur; tam ustalık (4–5/5) için <strong>İpucusuz</strong> modda hatırlamalısınız.
              </p>
            )}
          </div>

          {/* Active Card */}
          {currentDrug && currentGroup && currentDimProgress ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-800">
                  {DIMENSION_LABELS[dimension]}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  Kart {(cardIndex % queue.length) + 1} / {queue.length} • Mevcut Ustalık:{' '}
                  <strong className="text-slate-800">{currentDimProgress.level}/5</strong>
                </span>
              </div>

              <div className="text-center py-2 space-y-2">
                <div className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                  Bu ilacın {DIMENSION_LABELS[dimension].toLowerCase()} bilgisini hatırla:
                </div>
                <h3 className="text-3xl font-extrabold text-slate-900">{currentDrug.name}</h3>
                <div className="text-xs text-slate-500">{currentDrug.englishName}</div>
              </div>

              {/* Cue Display */}
              {cueLevel === 'full' && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-sm text-amber-950 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-amber-800">
                    <Sparkles className="w-3.5 h-3.5" />
                    Tam İpucu (Hafıza Sarayı + Fonetik Kod)
                  </div>
                  <p className="font-semibold">{currentDrug.phoneticHook.cue}</p>
                  <p className="text-xs text-amber-900">Konum: {currentDrug.palaceLocation}</p>
                </div>
              )}

              {cueLevel === 'minimal' && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-700">
                  <span className="text-xs font-bold uppercase text-slate-500 block mb-0.5">
                    Minimal İpucu
                  </span>
                  {dimension === 'group' && currentDrug.recallPrompts.groupCue}
                  {dimension === 'mechanism' && `İstasyon: ${currentGroup.stationName}`}
                  {dimension === 'sideEffect' && `Sınıf: ${currentDrug.classificationBadge}`}
                </div>
              )}

              {cueLevel === 'none' && (
                <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 text-xs font-semibold text-emerald-900 text-center">
                  İpucusuz Serbest Hatırlama Modu — Zihninden veya aşağıya yazarak cevapla!
                </div>
              )}

              {/* Free recall input */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Aktif Geri Çağırma Alanı (İsteğe bağlı — yazmak hatırlamayı güçlendirir)
                </label>
                <textarea
                  value={userAttempt}
                  onChange={(e) => setUserAttempt(e.target.value)}
                  rows={2}
                  placeholder={
                    dimension === 'group'
                      ? 'Örn: Sınıf IA, K+ ve Na+ blokajı...'
                      : dimension === 'mechanism'
                      ? 'Örn: Faz 3 uzar, QT↑...'
                      : 'Örn: Çinkonizm, TdP, digoksin artışı...'
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {!showAnswer ? (
                <button
                  type="button"
                  onClick={() => setShowAnswer(true)}
                  className="w-full py-3 rounded-xl bg-slate-900 text-white font-bold text-sm hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
                >
                  <Eye className="w-4 h-4" />
                  Cevabı Göster ve Kendini Değerlendir
                </button>
              ) : (
                <div className="space-y-4 border-t border-slate-200 pt-4">
                  {/* Revealed Answer */}
                  <div className="bg-indigo-50/60 border border-indigo-200 rounded-xl p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase text-indigo-800">
                        Doğru Bilgi ({DIMENSION_LABELS[dimension]})
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenDrug(currentDrug.id)}
                        className="text-xs font-semibold text-indigo-700 hover:underline"
                      >
                        Tam Kartı Aç →
                      </button>
                    </div>

                    {dimension === 'group' && (
                      <div className="space-y-1 text-sm text-slate-900">
                        <div className="font-bold text-base">{currentDrug.classificationBadge}</div>
                        <p className="text-xs text-slate-700">{currentGroup.coreRule}</p>
                        {currentDrug.realStem && (
                          <p className="text-xs text-emerald-800 font-medium">
                            Gerçek Kök: {currentDrug.realStem.stem} — {currentDrug.realStem.meaning}
                          </p>
                        )}
                      </div>
                    )}

                    {dimension === 'mechanism' && (
                      <div className="space-y-1.5 text-sm text-slate-900">
                        <ul className="list-disc pl-4 space-y-1">
                          {currentDrug.mechanisms.map((m, i) => (
                            <li key={i}>{m}</li>
                          ))}
                        </ul>
                        <div className="text-xs font-semibold text-indigo-900 bg-white px-2.5 py-1.5 rounded border border-indigo-100">
                          EKG: {currentDrug.ekgSummary}
                        </div>
                      </div>
                    )}

                    {dimension === 'sideEffect' && (
                      <div className="space-y-2 text-sm text-slate-900">
                        <ul className="list-disc pl-4 space-y-1">
                          {currentDrug.keySideEffects.map((s, i) => (
                            <li key={i}>{s}</li>
                          ))}
                        </ul>
                        <div className="text-xs text-rose-900 bg-rose-50 border border-rose-200 rounded-lg p-2">
                          <strong>TUS Tuzağı:</strong> {currentDrug.tusTrap}
                        </div>
                      </div>
                    )}

                    <div className="text-xs text-amber-950 bg-amber-50 border border-amber-200 rounded-lg p-2.5">
                      <strong>Hafıza Bağlantısı:</strong> {currentDrug.phoneticHook.cue}
                    </div>
                  </div>

                  {/* Self-Grading Buttons */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleGrade(false)}
                      className="py-3 px-4 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 font-bold text-sm hover:bg-rose-100 transition-colors flex items-center justify-center gap-2"
                    >
                      <XCircle className="w-4 h-4" />
                      Zorlandım / Yanlış (Yanlışlara Ekle)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleGrade(true)}
                      className="py-3 px-4 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Doğru Hatırladım (SRS İlerlet)
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
              <h3 className="text-base font-bold text-slate-900">
                {queueMode === 'mistakes'
                  ? 'Bu boyutta bekleyen yanlış kartın yok!'
                  : 'Şu an tekrar zamanı gelmiş (vadesi dolmuş) kart yok!'}
              </h3>
              <p className="text-sm text-slate-600">
                "Tümü (Zayıftan Başla)" kuyruğuna geçerek yeni kartlar çalışabilir veya İpucusuz modda pekiştirme yapabilirsin.
              </p>
              <button
                type="button"
                onClick={() => setQueueMode('all')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
              >
                <RotateCcw className="w-4 h-4" />
                Tüm Kartlara Geç
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Multi-Answer Side Effect -> Drug Challenge */
        activeChallenge && (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                  activeChallenge.isMultiAnswer
                    ? 'bg-amber-100 text-amber-900'
                    : 'bg-indigo-100 text-indigo-800'
                }`}
              >
                {activeChallenge.isMultiAnswer
                  ? `Çoklu Doğru Cevap (${activeChallenge.acceptedDrugIds.length} ilaç)`
                  : 'Tekil İmza Yan Etki (1 ilaç)'}
              </span>
              <span className="text-xs text-slate-500 font-semibold">
                Soru {(seIndex % sideEffectChallenges.length) + 1} / {sideEffectChallenges.length}
              </span>
            </div>

            <div className="space-y-1">
              <div className="text-xs font-bold uppercase text-rose-600">
                Klinik Yan Etki / Toksisite Tablosu
              </div>
              <h3 className="text-xl font-extrabold text-slate-900">
                {activeChallenge.sideEffect}
              </h3>
              <p className="text-sm text-slate-600">{activeChallenge.prompt}</p>
            </div>

            {/* Selectable Drug Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {drugs.map((drug) => {
                const isSelected = selectedSeDrugs.includes(drug.id);
                const isExpected = activeChallenge.acceptedDrugIds.includes(drug.id);

                let style =
                  'bg-slate-50 text-slate-800 border-slate-200 hover:border-indigo-300';
                if (!seChecked && isSelected) {
                  style = 'bg-indigo-600 text-white border-indigo-600 font-bold';
                } else if (seChecked) {
                  if (isSelected && isExpected) {
                    style = 'bg-emerald-600 text-white border-emerald-600 font-bold';
                  } else if (isSelected && !isExpected) {
                    style = 'bg-rose-600 text-white border-rose-600 font-bold';
                  } else if (!isSelected && isExpected) {
                    style = 'bg-amber-100 text-amber-950 border-amber-400 font-bold';
                  } else {
                    style = 'bg-slate-50 text-slate-400 border-slate-100';
                  }
                }

                return (
                  <button
                    key={drug.id}
                    type="button"
                    onClick={() => toggleSeDrug(drug.id)}
                    className={`px-3 py-2 rounded-lg text-xs sm:text-sm border text-left transition-colors ${style}`}
                  >
                    {drug.name}
                  </button>
                );
              })}
            </div>

            {!seChecked ? (
              <button
                type="button"
                disabled={selectedSeDrugs.length === 0}
                onClick={() => setSeChecked(true)}
                className="w-full py-3 rounded-xl bg-slate-900 text-white font-bold text-sm hover:bg-slate-800 disabled:opacity-40 transition-colors"
              >
                Seçimleri Kontrol Et ({selectedSeDrugs.length} seçili)
              </button>
            ) : (
              seEvaluation && (
                <div className="space-y-3 border-t border-slate-200 pt-4">
                  <div
                    className={`rounded-xl p-4 border ${
                      seEvaluation.isExact
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                        : 'bg-amber-50 border-amber-200 text-amber-950'
                    }`}
                  >
                    <div className="font-bold text-sm flex items-center gap-2">
                      {seEvaluation.isExact ? (
                        <>
                          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                          Tam İsabet! Tüm doğru ilaçları eksiksiz buldun.
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="w-5 h-5 text-amber-600" />
                          Doğru: {seEvaluation.correctSelected.length} • Eksik:{' '}
                          {seEvaluation.missed.length} • Fazla/Yanlış:{' '}
                          {seEvaluation.wrongSelected.length}
                        </>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm mt-2 leading-relaxed">
                      <strong>Farmakolojik Nüans:</strong> {activeChallenge.nuanceNote}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
                      <span className="font-semibold">Doğru Liste:</span>
                      {activeChallenge.acceptedDrugIds.map((id) => {
                        const d = drugMap.get(id);
                        return d ? (
                          <button
                            key={id}
                            type="button"
                            onClick={() => onOpenDrug(id)}
                            className="underline font-bold hover:text-indigo-700"
                          >
                            {d.name}
                          </button>
                        ) : null;
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleNextChallenge}
                    className="w-full py-3 rounded-xl bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-700 transition-colors"
                  >
                    Sonraki Yan Etki Sorusuna Geç →
                  </button>
                </div>
              )
            )}
          </div>
        )
      )}
    </div>
  );
};
