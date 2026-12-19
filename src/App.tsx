import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  BookOpen,
  Map as MapIcon,
  Scale,
  Brain,
  Sparkles,
  StickyNote,
  ThumbsUp,
  ThumbsDown,
  Info,
  X,
  Sun,
  Moon,
} from 'lucide-react';
import { getActivePack, TOPIC_PACKS } from './data/packRegistry';
import {
  GroupId,
  MasteryDimension,
  MemoryRating,
  UserState,
} from './types/pharmacology';
import { searchDrugs } from './utils/search';
import {
  getDrugProgress,
  getDueReviewCount,
  loadUserState,
  recordReviewResult,
  saveUserState,
  updateMemoryRating,
  updatePersonalNote,
} from './utils/storage';
import { VisualScenesView } from './components/VisualScenesView';
import { CompareView } from './components/CompareView';
import { RecallStudioView } from './components/RecallStudioView';
import { DrugDetailModal } from './components/DrugDetailModal';

type TabId = 'learn' | 'visuals' | 'compare' | 'recall';

const ACCENT_BADGE: Record<string, string> = {
  indigo: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  sky: 'bg-sky-100 text-sky-800 border-sky-200',
  violet: 'bg-violet-100 text-violet-800 border-violet-200',
  emerald: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  amber: 'bg-amber-100 text-amber-900 border-amber-200',
  rose: 'bg-rose-100 text-rose-800 border-rose-200',
  slate: 'bg-slate-200 text-slate-800 border-slate-300',
};

export function App() {
  const [packId, setPackId] = useState(TOPIC_PACKS[0].id);
  const pack = useMemo(() => getActivePack(packId), [packId]);

  const [activeTab, setActiveTab] = useState<TabId>('learn');
  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<GroupId | 'ALL'>('ALL');
  const [selectedDrugId, setSelectedDrugId] = useState<string | null>(null);
  const [userState, setUserState] = useState<UserState>(() => loadUserState());
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem('farmakohafiza_theme') === 'dark';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    window.localStorage.setItem('farmakohafiza_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    saveUserState(userState);
  }, [userState]);

  const groupMap = useMemo(
    () => new Map(pack.groups.map((g) => [g.id, g])),
    [pack.groups]
  );

  const searchResults = useMemo(
    () => searchDrugs(query, pack.drugs, pack.groups, groupFilter),
    [query, pack.drugs, pack.groups, groupFilter]
  );

  const selectedDrug = useMemo(
    () => pack.drugs.find((d) => d.id === selectedDrugId) ?? null,
    [pack.drugs, selectedDrugId]
  );

  const stats = useMemo(() => {
    const total = pack.drugs.length;
    let groupMastered = 0;
    let mechMastered = 0;
    let seMastered = 0;
    for (const d of pack.drugs) {
      const p = getDrugProgress(userState, d.id);
      if (p.group.level >= 3) groupMastered += 1;
      if (p.mechanism.level >= 3) mechMastered += 1;
      if (p.sideEffect.level >= 3) seMastered += 1;
    }
    const dueCount = getDueReviewCount(
      userState,
      pack.drugs.map((d) => d.id)
    );
    return {
      total,
      groupMastered,
      mechMastered,
      seMastered,
      dueCount,
      mistakeCount: userState.mistakes.length,
    };
  }, [pack.drugs, userState]);

  const handleRecordReview = (
    drugId: string,
    dimension: MasteryDimension,
    remembered: boolean,
    cueLevel: 'none' | 'minimal' | 'full'
  ) => {
    setUserState((prev) =>
      recordReviewResult(prev, drugId, dimension, remembered, cueLevel)
    );
  };

  const handleNoteChange = (drugId: string, note: string) => {
    setUserState((prev) => updatePersonalNote(prev, drugId, note));
  };

  const handleRatingChange = (drugId: string, rating: MemoryRating) => {
    setUserState((prev) => updateMemoryRating(prev, drugId, rating));
  };

  const selectedGroupObj =
    groupFilter !== 'ALL' ? groupMap.get(groupFilter) ?? null : null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-600 text-white font-black text-sm">
                  FH
                </span>
                <div>
                  <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 leading-tight">
                    FarmakoHafıza – TUS
                  </h1>
                  <p className="text-[11px] sm:text-xs text-slate-500">
                    {pack.title} • V{pack.version} • {pack.drugs.length} İlaç
                  </p>
                </div>
              </div>
            </div>

            {/* Compact Progress Pills */}
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
              <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                Grup: {stats.groupMastered}/{stats.total}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                Mek: {stats.mechMastered}/{stats.total}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                Yan Etki: {stats.seMastered}/{stats.total}
              </span>
              {stats.mistakeCount > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveTab('recall')}
                  className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 border border-rose-200 hover:bg-rose-200 transition-colors"
                >
                  Yanlış: {stats.mistakeCount}
                </button>
              )}
              <button
                type="button"
                onClick={() => setDarkMode((prev) => !prev)}
                className="p-1.5 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 transition-colors"
                aria-label={darkMode ? 'Açık temaya geç' : 'Koyu temaya geç'}
                title={darkMode ? 'Açık tema' : 'Koyu tema'}
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              </button>
              {TOPIC_PACKS.length > 1 && (
                <select
                  value={packId}
                  onChange={(e) => setPackId(e.target.value)}
                  className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs"
                  aria-label="Konu paketi seç"
                >
                  {TOPIC_PACKS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Primary Navigation */}
          <nav className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {(
              [
                ['learn', 'Öğren & Ara', BookOpen],
                ['visuals', 'Görsel Sahneler', MapIcon],
                ['compare', 'Karşılaştır & Kökler', Scale],
                ['recall', 'Aktif Hatırlama', Brain],
              ] as [TabId, string, React.FC<{ className?: string }>][]
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
                  activeTab === id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
                {id === 'recall' && stats.dueCount > 0 && (
                  <span className="ml-1 px-1.5 py-0.2 rounded-full bg-amber-400 text-slate-950 text-[10px]">
                    {stats.dueCount}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-5 space-y-5">
        {activeTab === 'learn' && (
          <div className="space-y-4">
            {/* Memory Framework Intro Banner */}
            <div className="bg-gradient-to-r from-indigo-950 to-slate-900 text-white rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  {pack.memoryFramework.title}
                </div>
                <p className="text-sm text-slate-200 max-w-2xl leading-relaxed">
                  {pack.memoryFramework.summary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('visuals')}
                className="px-4 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm hover:bg-amber-300 transition-colors shrink-0"
              >
                Santral Haritasını Aç →
              </button>
            </div>

            {/* Search & Group Filter */}
            <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="İlaç, grup, hece (-olol, propa), mekanizma veya yan etki (lupus, tdp, kabızlık, ksantopsi) ara..."
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-300 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    aria-label="Aramayı temizle"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                <button
                  type="button"
                  onClick={() => setGroupFilter('ALL')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap border transition-colors ${
                    groupFilter === 'ALL'
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Tümü ({pack.drugs.length})
                </button>
                {pack.groups.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGroupFilter(g.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap border transition-colors ${
                      groupFilter === g.id
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {g.shortName}
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Group Rule Card (Group first, then drug exceptions!) */}
            {selectedGroupObj && (
              <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold text-indigo-950">
                    {selectedGroupObj.name}
                  </h2>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white text-indigo-800 border border-indigo-200">
                    {selectedGroupObj.ekgEffect}
                  </span>
                </div>
                <p className="text-sm text-indigo-900">{selectedGroupObj.coreRule}</p>
                <div className="text-xs bg-white/80 border border-indigo-200 rounded-lg p-2.5 text-indigo-950">
                  <strong>Hafıza Çapası:</strong> {selectedGroupObj.memoryAnchor}
                </div>
              </div>
            )}

            {/* Drug Cards Grid */}
            {searchResults.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {searchResults.map(({ drug, group, matchedFields }) => {
                  const prog = getDrugProgress(userState, drug.id);
                  const hasNote = Boolean(userState.notes[drug.id]?.trim());
                  const rating = userState.ratings[drug.id];

                  return (
                    <article
                      key={drug.id}
                      onClick={() => setSelectedDrugId(drug.id)}
                      className="bg-white border border-slate-200 rounded-xl p-4 hover:border-indigo-400 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span
                              className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-bold border ${
                                ACCENT_BADGE[group.accent] ?? ACCENT_BADGE.slate
                              }`}
                            >
                              {group.shortName}
                            </span>
                            <h3 className="text-lg font-extrabold text-slate-900 mt-1">
                              {drug.name}
                            </h3>
                          </div>
                          <div className="flex items-center gap-1 text-slate-400">
                            {hasNote && (
                              <span title="Kişisel not var">
                                <StickyNote className="w-4 h-4 text-indigo-500" />
                              </span>
                            )}
                            {rating === 'helpful' && (
                              <ThumbsUp className="w-3.5 h-3.5 text-emerald-600" />
                            )}
                            {rating === 'confusing' && (
                              <ThumbsDown className="w-3.5 h-3.5 text-rose-600" />
                            )}
                          </div>
                        </div>

                        {drug.realStem && (
                          <div className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md px-2 py-1">
                            Kök: <span className="font-mono">{drug.realStem.stem}</span>
                            {drug.realStem.isException && ' (İstisna!)'}
                          </div>
                        )}

                        <div className="bg-amber-50/80 border border-amber-200 rounded-lg p-2.5">
                          <div className="text-[10px] font-bold uppercase text-amber-800 mb-0.5">
                            Hafıza Bağlantısı
                          </div>
                          <p className="text-xs font-semibold text-amber-950 leading-snug">
                            {drug.phoneticHook.cue}
                          </p>
                        </div>

                        <div className="text-xs text-slate-600 space-y-1">
                          <div>
                            <strong className="text-slate-800">EKG:</strong> {drug.ekgSummary}
                          </div>
                          <div className="line-clamp-2">
                            <strong className="text-slate-800">Yan Etki:</strong>{' '}
                            {drug.keySideEffects.slice(0, 2).join(' • ')}
                          </div>
                        </div>

                        {matchedFields.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {matchedFields.map((f) => (
                              <span
                                key={f}
                                className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700"
                              >
                                Eşleşme: {f}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* 3-Dimension Mastery Footer */}
                      <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
                        <div className="flex items-center gap-2 text-slate-500">
                          <span title="Grup ustalığı">
                            G: <strong className="text-slate-800">{prog.group.level}/5</strong>
                          </span>
                          <span title="Mekanizma ustalığı">
                            M: <strong className="text-slate-800">{prog.mechanism.level}/5</strong>
                          </span>
                          <span title="Yan etki ustalığı">
                            Y: <strong className="text-slate-800">{prog.sideEffect.level}/5</strong>
                          </span>
                        </div>
                        <span className="font-bold text-indigo-600">İncele →</span>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-2">
                <p className="text-sm font-bold text-slate-800">
                  "{query}" için kayıtlı antiaritmik içeriğinde eşleşme bulunamadı.
                </p>
                <p className="text-xs text-slate-500">
                  Bu sürüm yalnızca doğrulanmış TUS Antiaritmikler (V1.0) paketini içerir; desteklenmeyen konular için uydurma yanıt üretilmez.
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'visuals' && (
          <VisualScenesView
            scenes={pack.visualScenes}
            onOpenDrug={(id) => setSelectedDrugId(id)}
          />
        )}

        {activeTab === 'compare' && (
          <CompareView
            groups={pack.groups}
            drugs={pack.drugs}
            comparisons={pack.comparisons}
            stems={pack.stems}
            onOpenDrug={(id) => setSelectedDrugId(id)}
          />
        )}

        {activeTab === 'recall' && (
          <RecallStudioView
            drugs={pack.drugs}
            groups={pack.groups}
            sideEffectChallenges={pack.sideEffectChallenges}
            userState={userState}
            onRecordReview={handleRecordReview}
            onOpenDrug={(id) => setSelectedDrugId(id)}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-start sm:items-center gap-1.5">
            <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5 sm:mt-0" />
            <span>{pack.disclaimer}</span>
          </div>
          <div className="text-[11px] text-slate-400 shrink-0">
            %100 Yerel & Çevrimdışı Hazır • JSON Paket Mimarisi
          </div>
        </div>
      </footer>

      {/* Drug Detail Modal */}
      {selectedDrug && (
        <DrugDetailModal
          drug={selectedDrug}
          group={groupMap.get(selectedDrug.groupId)!}
          progress={getDrugProgress(userState, selectedDrug.id)}
          note={userState.notes[selectedDrug.id] ?? ''}
          rating={userState.ratings[selectedDrug.id] ?? null}
          references={pack.references}
          onClose={() => setSelectedDrugId(null)}
          onChangeNote={(note) => handleNoteChange(selectedDrug.id, note)}
          onChangeRating={(rating) => handleRatingChange(selectedDrug.id, rating)}
        />
      )}
    </div>
  );
}

export default App;
