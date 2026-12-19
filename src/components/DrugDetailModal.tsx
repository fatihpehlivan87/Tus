import React from 'react';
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
} from 'lucide-react';
import {
  Drug,
  DrugGroup,
  DrugProgress,
  MemoryRating,
  ReferenceItem,
} from '../types/pharmacology';

interface DrugDetailModalProps {
  drug: Drug;
  group: DrugGroup;
  progress: DrugProgress;
  note: string;
  rating: MemoryRating;
  references: ReferenceItem[];
  onClose: () => void;
  onChangeNote: (note: string) => void;
  onChangeRating: (rating: MemoryRating) => void;
}

const MasteryBar: React.FC<{ label: string; level: number; correct: number; wrong: number }> = ({
  label,
  level,
  correct,
  wrong,
}) => {
  const pct = Math.min(100, Math.round((level / 5) * 100));
  return (
    <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="font-semibold text-slate-700">{label}</span>
        <span className="text-slate-500">
          Seviye {level}/5 ({correct}D / {wrong}Y)
        </span>
      </div>
      <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${
            level >= 4 ? 'bg-emerald-500' : level >= 2 ? 'bg-indigo-500' : 'bg-amber-500'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

export const DrugDetailModal: React.FC<DrugDetailModalProps> = ({
  drug,
  group,
  progress,
  note,
  rating,
  references,
  onClose,
  onChangeNote,
  onChangeRating,
}) => {
  const drugRefs = references.filter((r) => drug.referenceIds.includes(r.id));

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
              Hafıza Sarayı Konumu: <span className="font-semibold">{drug.palaceLocation}</span>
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

        {/* Scrollable Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Separate Mastery Tracking */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <MasteryBar
              label="Grup Bilgisi"
              level={progress.group.level}
              correct={progress.group.correctCount}
              wrong={progress.group.wrongCount}
            />
            <MasteryBar
              label="Mekanizma"
              level={progress.mechanism.level}
              correct={progress.mechanism.correctCount}
              wrong={progress.mechanism.wrongCount}
            />
            <MasteryBar
              label="Yan Etkiler"
              level={progress.sideEffect.level}
              correct={progress.sideEffect.correctCount}
              wrong={progress.sideEffect.wrongCount}
            />
          </div>

          {/* Real Stem vs Phonetic Hook (Clearly Separated!) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-800">
                <BookOpen className="w-4 h-4" />
                Gerçek Farmakolojik Kök (WHO INN / Köken)
              </div>
              {drug.realStem ? (
                <div className="mt-2 space-y-1.5">
                  <div className="inline-block px-2 py-0.5 rounded bg-emerald-200/80 text-emerald-950 font-mono text-xs font-bold">
                    {drug.realStem.stem}
                  </div>
                  <p className="text-sm text-emerald-950">{drug.realStem.meaning}</p>
                  {drug.realStem.isException && drug.realStem.exceptionNote && (
                    <div className="mt-2 p-2 rounded-lg bg-rose-100 border border-rose-200 text-xs font-semibold text-rose-900">
                      ⚠️ {drug.realStem.exceptionNote}
                    </div>
                  )}
                </div>
              ) : (
                <p className="mt-2 text-sm text-emerald-900/80">
                  Bu ilacın ayırt edici bir WHO INN sınıf kökü yoktur; yandaki yaratıcı fonetik bağlantı ve istasyon konumu üzerinden kodlanmıştır.
                </p>
              )}
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-800">
                  <Sparkles className="w-4 h-4" />
                  Yaratıcı Fonetik / Görsel Kod
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onChangeRating(rating === 'helpful' ? null : 'helpful')}
                    className={`p-1.5 rounded-md border text-xs flex items-center gap-1 transition-colors ${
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
                    className={`p-1.5 rounded-md border text-xs flex items-center gap-1 transition-colors ${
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
              <p className="mt-2 text-sm font-bold text-amber-950">{drug.phoneticHook.cue}</p>
              <p className="mt-1 text-xs text-amber-900 leading-relaxed">
                {drug.phoneticHook.explanation}
              </p>
              {drug.alternativeMemory && (
                <div className="mt-2.5 pt-2 border-t border-amber-200/80 text-xs text-amber-900">
                  <span className="font-bold">Alternatif Yöntem:</span> {drug.alternativeMemory}
                </div>
              )}
            </div>
          </div>

          {/* Group Rule Reminder */}
          <div className="rounded-xl bg-slate-100 border border-slate-200 p-3.5">
            <div className="text-xs font-bold text-slate-700 uppercase">
              Ortak Grup Kuralı ({group.shortName})
            </div>
            <p className="text-sm text-slate-800 mt-1">{group.coreRule}</p>
            <div className="mt-2 flex flex-wrap gap-2 text-xs">
              <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                <strong>EKG:</strong> {drug.ekgSummary}
              </span>
              <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                <strong>Faz:</strong> {group.apPhase}
              </span>
            </div>
          </div>

          {/* Mechanism vs Rote Memorization Split */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-indigo-800 mb-2">
                <GitBranch className="w-4 h-4" />
                Mekanizmadan Çıkarılabilir (Mantık)
              </div>
              <div className="mb-2.5 pb-2 border-b border-indigo-100">
                <div className="text-[11px] font-semibold text-indigo-700 mb-1">Temel Mekanizma:</div>
                <ul className="list-disc pl-4 space-y-1 text-xs text-slate-800">
                  {drug.mechanisms.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </div>
              <ul className="list-disc pl-4 space-y-1.5 text-sm text-slate-800">
                {drug.derivableFromMechanism.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-violet-200 bg-violet-50/40 p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-violet-800 mb-2">
                <BookmarkCheck className="w-4 h-4" />
                Saf Ezber Gerektiren Kritik Bilgiler
              </div>
              <ul className="list-disc pl-4 space-y-1.5 text-sm text-slate-800">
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
              <p className="text-sm text-rose-950 font-medium mt-0.5">{drug.tusTrap}</p>
            </div>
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
              <div className="font-bold text-slate-800 mb-1.5">Kontrendikasyon & Etkileşim</div>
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

          {/* Personal Note */}
          <div className="border border-slate-200 rounded-xl p-3.5 bg-slate-50">
            <label
              htmlFor={`note-${drug.id}`}
              className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5"
            >
              <StickyNote className="w-4 h-4 text-indigo-600" />
              Kişisel Ezber Notun (Tarayıcıda Saklanır)
            </label>
            <textarea
              id={`note-${drug.id}`}
              value={note}
              onChange={(e) => onChangeNote(e.target.value)}
              rows={2}
              placeholder="Kendi kısayolunu, klinik anını veya TUS deneme notunu buraya yaz..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* References */}
          {drugRefs.length > 0 && (
            <div className="text-[11px] text-slate-500 border-t border-slate-100 pt-3">
              <div className="font-semibold text-slate-600 mb-1">Doğrulama Kaynakları:</div>
              <ul className="space-y-0.5">
                {drugRefs.map((ref) => (
                  <li key={ref.id}>• {ref.citation}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
