import React, { useState } from 'react';
import {
  X,
  AlertTriangle,
  Sparkles,
  BookOpen,
  ThumbsUp,
  ThumbsDown,
  StickyNote,
  Activity,
  GitBranch,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import {
  DimensionProgress,
  Drug,
  DrugGroup,
  DrugProgress,
  MemoryChoice,
  MemoryRating,
  ReferenceItem,
} from '../types/pharmacology';
import { isDimensionLegacyPending, isDimensionMastered } from '../utils/storage';

interface DrugDetailModalProps {
  drug: Drug;
  group: DrugGroup;
  progress: DrugProgress;
  note: string;
  rating: MemoryRating;
  customMnemonic: string;
  memoryChoice: MemoryChoice;
  references: ReferenceItem[];
  onClose: () => void;
  onChangeNote: (note: string) => void;
  onChangeRating: (rating: MemoryRating) => void;
  onChangeCustomMnemonic: (mnemonic: string) => void;
  onChangeMemoryChoice: (choice: MemoryChoice) => void;
}

const MasteryBar: React.FC<{ label: string; dim: DimensionProgress }> = ({
  label,
  dim,
}) => {
  const pct = Math.min(100, Math.round((dim.level / 5) * 100));
  const mastered = isDimensionMastered(dim);
  const legacyPending = isDimensionLegacyPending(dim);

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
      <div className="flex items-center justify-between text-xs mb-1 gap-1">
        <span className="font-semibold text-slate-700 inline-flex items-center gap-1">
          {label}
          {mastered && (
            <span title="İpucusuz kanıtlanmış ustalık">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            </span>
          )}
        </span>
        <span className="text-slate-500">
          {dim.level}/5 ({dim.correctCount}D/{dim.wrongCount}Y)
        </span>
      </div>
      <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${
            mastered ? 'bg-emerald-500' : dim.level >= 2 ? 'bg-indigo-500' : 'bg-amber-500'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {legacyPending && (
        <div className="text-[10px] text-amber-700 font-semibold mt-1">
          V1.0 geçmişi: 1 ipucusuz doğrulama bekliyor
        </div>
      )}
    </div>
  );
};

export const DrugDetailModal: React.FC<DrugDetailModalProps> = ({
  drug,
  group,
  progress,
  note,
  rating,
  customMnemonic,
  memoryChoice,
  references,
  onClose,
  onChangeNote,
  onChangeRating,
  onChangeCustomMnemonic,
  onChangeMemoryChoice,
}) => {
  const [showLayer3, setShowLayer3] = useState(false);
  const drugRefs = references.filter((r) => drug.referenceIds.includes(r.id));

  const effectiveChoice: MemoryChoice =
    memoryChoice === 'alternative' && !drug.alternativeMemory
      ? 'primary'
      : memoryChoice;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full sm:max-w-3xl max-h-[92vh] rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-3 bg-slate-50">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800">
                {drug.classificationBadge}
              </span>
              <span className="text-xs text-slate-500 font-medium">
                {drug.englishName}
              </span>
              <span className="text-xs text-slate-400">
                • Hece: {drug.syllables.join('-')}
              </span>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 mt-1">{drug.name}</h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Hafıza Sarayı: <span className="font-semibold">{drug.palaceLocation}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-200 hover:text-slate-900 transition-colors"
            aria-label="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body — Clear 3-Layer Learning Hierarchy */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Separate Mastery Tracking */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <MasteryBar label="Grup Bilgisi" dim={progress.group} />
            <MasteryBar label="Mekanizma" dim={progress.mechanism} />
            <MasteryBar label="Yan Etkiler" dim={progress.sideEffect} />
          </div>

          {/* =============================================================== */}
          {/* KATMAN 1: HIZLI HATIRLAMA (Hafıza Bağlantısı + Kök + EKG)       */}
          {/* =============================================================== */}
          <section className="space-y-3">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-700">
              Katman 1 • Hızlı Hatırlama (Hafıza Bağlantısı, Kök & EKG)
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Creative Memory Hook with Primary / Alternative / Custom selector */}
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-800">
                    <Sparkles className="w-4 h-4" />
                    Yaratıcı Hafıza Bağlantısı
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onChangeRating(rating === 'helpful' ? null : 'helpful')}
                      className={`p-1.5 rounded-md border text-xs transition-colors ${
                        rating === 'helpful'
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                      title="Bu hafıza yöntemi faydalı"
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeRating(rating === 'confusing' ? null : 'confusing')}
                      className={`p-1.5 rounded-md border text-xs transition-colors ${
                        rating === 'confusing'
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                      title="Kafa karıştırıcı"
                    >
                      <ThumbsDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Method Preference Tabs */}
                <div className="flex flex-wrap gap-1 text-[11px]">
                  <button
                    type="button"
                    onClick={() => onChangeMemoryChoice('primary')}
                    className={`px-2 py-0.5 rounded-md font-semibold border transition-colors ${
                      effectiveChoice === 'primary'
                        ? 'bg-amber-700 text-white border-amber-700'
                        : 'bg-white text-amber-900 border-amber-300'
                    }`}
                  >
                    Ana Yöntem
                  </button>
                  {drug.alternativeMemory && (
                    <button
                      type="button"
                      onClick={() => onChangeMemoryChoice('alternative')}
                      className={`px-2 py-0.5 rounded-md font-semibold border transition-colors ${
                        effectiveChoice === 'alternative'
                          ? 'bg-amber-700 text-white border-amber-700'
                          : 'bg-white text-amber-900 border-amber-300'
                      }`}
                    >
                      Alternatif
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onChangeMemoryChoice('custom')}
                    className={`px-2 py-0.5 rounded-md font-semibold border transition-colors ${
                      effectiveChoice === 'custom'
                        ? 'bg-amber-700 text-white border-amber-700'
                        : 'bg-white text-amber-900 border-amber-300'
                    }`}
                  >
                    Kendi Kodum
                  </button>
                </div>

                {effectiveChoice === 'primary' && (
                  <>
                    <p className="text-sm font-bold text-amber-950 leading-snug">
                      {drug.phoneticHook.cue}
                    </p>
                    <p className="text-xs text-amber-900 leading-relaxed">
                      {drug.phoneticHook.explanation}
                    </p>
                  </>
                )}

                {effectiveChoice === 'alternative' && drug.alternativeMemory && (
                  <p className="text-sm font-semibold text-amber-950 leading-relaxed">
                    {drug.alternativeMemory}
                  </p>
                )}

                {effectiveChoice === 'custom' && (
                  <div className="space-y-1.5">
                    <textarea
                      value={customMnemonic}
                      onChange={(e) => onChangeCustomMnemonic(e.target.value)}
                      rows={2}
                      placeholder="Kendi akılda kalıcı hikâyeni veya çağrışımını buraya yaz (kartlarda ve aktif hatırlamada görünür)..."
                      className="w-full rounded-lg border border-amber-300 bg-white px-2.5 py-2 text-base sm:text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                    <p className="text-[11px] text-amber-900">
                      Seçili olduğunda bu metin ilaç kartında ve Tam İpucu modunda gösterilir.
                    </p>
                  </div>
                )}
              </div>

              {/* Official WHO INN Stem & Quick EKG */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-800">
                    <BookOpen className="w-4 h-4" />
                    Resmi Farmakolojik Kök (WHO INN / Köken)
                  </div>
                  {drug.realStem ? (
                    <div className="mt-2 space-y-1.5">
                      <div className="inline-block px-2 py-0.5 rounded bg-emerald-200 text-emerald-950 font-mono text-xs font-bold">
                        {drug.realStem.stem}
                      </div>
                      <p className="text-xs sm:text-sm text-emerald-950 leading-relaxed">
                        {drug.realStem.meaning}
                      </p>
                      {drug.realStem.isException && drug.realStem.exceptionNote && (
                        <div className="mt-2 p-2 rounded-lg bg-rose-100 border border-rose-200 text-xs font-semibold text-rose-900">
                          ⚠️ {drug.realStem.exceptionNote}
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="mt-2 text-xs sm:text-sm text-emerald-900">
                      Resmi WHO INN sınıf eki yoktur; yandaki somut çağrışım ve grup mikro-sahnesi üzerinden kodlanmıştır.
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-emerald-200 flex flex-wrap gap-1.5 text-xs">
                  <span className="px-2 py-1 rounded bg-white border border-emerald-200 text-slate-800">
                    <strong>EKG:</strong> {drug.ekgSummary}
                  </span>
                  <span className="px-2 py-1 rounded bg-white border border-emerald-200 text-slate-800">
                    <strong>Faz:</strong> {group.apPhase}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* =============================================================== */}
          {/* KATMAN 2: TUS ODAKLI KRİTİK BİLGİ                               */}
          {/* =============================================================== */}
          <section className="space-y-3">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-700">
              Katman 2 • TUS Odaklı Kritik Bilgi (Mekanizma, İstisnalar & Sınav Tuzağı)
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-indigo-800 mb-2">
                  <GitBranch className="w-4 h-4" />
                  Ayırt Edici Mekanizma
                </div>
                <ul className="list-disc pl-4 space-y-1.5 text-xs sm:text-sm text-slate-800">
                  {drug.mechanisms.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-violet-200 bg-violet-50 p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-violet-800 mb-2">
                  <BookmarkCheck className="w-4 h-4" />
                  Saf Ezber Gerektiren İstisnalar
                </div>
                <ul className="list-disc pl-4 space-y-1.5 text-xs sm:text-sm text-slate-800">
                  {drug.mustMemorize.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* TUS Trap */}
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 flex gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold uppercase text-rose-800">TUS Sınav Tuzağı</div>
                <p className="text-sm text-rose-950 font-medium mt-0.5 leading-relaxed">
                  {drug.tusTrap}
                </p>
              </div>
            </div>
          </section>

          {/* =============================================================== */}
          {/* KATMAN 3: AYRINTILI AÇIKLAMA & KAYNAKLAR (AÇILIR/KAPANIR)       */}
          {/* =============================================================== */}
          <section className="border border-slate-200 rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowLayer3((prev) => !prev)}
              className="w-full px-4 py-3 bg-slate-50 hover:bg-slate-100 transition-colors flex items-center justify-between gap-2 text-left"
              aria-expanded={showLayer3}
            >
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                  Katman 3 • Ayrıntılı Açıklama, Klinik Nüanslar & Kaynaklar
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Mekanizmadan çıkarım, yan etki/endikasyon/kontrendikasyon bağlamı, grup sahnesi ve birincil kaynaklar ({drugRefs.length})
                </div>
              </div>
              {showLayer3 ? (
                <ChevronUp className="w-5 h-5 text-slate-500 shrink-0" />
              ) : (
                <ChevronDown className="w-5 h-5 text-slate-500 shrink-0" />
              )}
            </button>

            {showLayer3 && (
              <div className="p-4 space-y-4 border-t border-slate-200 bg-white">
                {/* Group Memory Scene context */}
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-1">
                  <div className="text-xs font-bold text-slate-700">
                    Grup Mikro-Sahnesi ({group.shortName}): {group.groupMemoryScene.title}
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {group.groupMemoryScene.story}
                  </p>
                </div>

                {/* Derivable from mechanism */}
                <div className="rounded-lg bg-indigo-50 border border-indigo-200 p-3">
                  <div className="text-xs font-bold text-indigo-800 mb-1.5">
                    Neden-Sonuç (Mekanizmadan Mantıkla Çıkarılabilir):
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-xs sm:text-sm text-slate-800">
                    {drug.derivableFromMechanism.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>

                {/* Clinical Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="border border-slate-200 rounded-xl p-3">
                    <div className="font-bold text-slate-800 mb-1.5 flex items-center gap-1">
                      <Activity className="w-3.5 h-3.5 text-rose-600" />
                      Önemli Yan Etkiler
                    </div>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700">
                      {drug.keySideEffects.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="border border-slate-200 rounded-xl p-3">
                    <div className="font-bold text-slate-800 mb-1.5">Başlıca Endikasyonlar</div>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700">
                      {drug.indications.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="border border-slate-200 rounded-xl p-3">
                    <div className="font-bold text-slate-800 mb-1.5">
                      Bağlamsal Kontrendikasyon & Etkileşim
                    </div>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700">
                      {drug.contraindications.map((s, i) => (
                        <li key={`c-${i}`}>{s}</li>
                      ))}
                      {drug.interactions.map((s, i) => (
                        <li key={`i-${i}`} className="text-amber-800">
                          <strong>Etkileşim:</strong> {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Primary References with URLs */}
                {drugRefs.length > 0 && (
                  <div className="text-[11px] text-slate-500 border-t border-slate-200 pt-3">
                    <div className="font-semibold text-slate-700 mb-1.5">
                      Birincil Doğrulama Kaynakları:
                    </div>
                    <ul className="space-y-1">
                      {drugRefs.map((ref) => (
                        <li key={ref.id} className="leading-snug">
                          • {ref.citation}{' '}
                          {ref.url && (
                            <a
                              href={ref.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-0.5 text-indigo-600 hover:underline font-medium"
                            >
                              Kaynak <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Personal Study Note */}
          <div className="border border-slate-200 rounded-xl p-3.5 bg-slate-50">
            <label
              htmlFor={`note-${drug.id}`}
              className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5"
            >
              <StickyNote className="w-4 h-4 text-indigo-600" />
              Kişisel Çalışma Notun (Tarayıcıda Saklanır)
            </label>
            <textarea
              id={`note-${drug.id}`}
              value={note}
              onChange={(e) => onChangeNote(e.target.value)}
              rows={2}
              placeholder="TUS deneme notunu, klinik ipucunu veya kendi kısayolunu buraya yaz..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
