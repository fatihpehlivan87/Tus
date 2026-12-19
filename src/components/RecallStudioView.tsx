import React, { useEffect, useMemo, useState } from 'react';
import {
  Brain,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Eye,
  AlertTriangle,
  Sparkles,
  Layers,
  Shuffle,
  ListChecks,
  Keyboard,
  ShieldCheck,
  GitBranch,
  Image as ImageIcon,
} from 'lucide-react';
import {
  ClassISuperMap,
  Drug,
  DrugGroup,
  GroupId,
  MasteryDimension,
  MechanismRecallChallenge,
  SideEffectChallenge,
  UserState,
} from '../types/pharmacology';
import { GroupVisualSvg } from './GroupVisualSvg';
import {
  getDrugProgress,
  isDimensionLegacyPending,
  isDimensionMastered,
  ReviewOutcomeMeta,
} from '../utils/storage';
import {
  evaluateFreeRecallAnswer,
  FreeRecallEvaluation,
} from '../utils/recallMatcher';
import { buildSessionDeck, QueueMode, SessionCard } from '../utils/recallQueue';

export type RecallGroupTarget = GroupId | 'CLASS_I';

interface RecallStudioViewProps {
  drugs: Drug[];
  groups: DrugGroup[];
  classISuperMap: ClassISuperMap;
  sideEffectChallenges: SideEffectChallenge[];
  mechanismChallenges: MechanismRecallChallenge[];
  userState: UserState;
  initialMode?: StudioMode;
  initialGroupId?: RecallGroupTarget;
  onRecordReview: (
    drugId: string,
    dimension: MasteryDimension,
    remembered: boolean,
    cueLevel: 'none' | 'minimal' | 'full'
  ) => ReviewOutcomeMeta;
  onRecordGroupRecall: (
    groupId: RecallGroupTarget,
    scorePct: number,
    isPerfect: boolean
  ) => void;
  onRecordMechanismRecall: (challengeId: string, isCorrect: boolean) => void;
  onOpenDrug: (drugId: string) => void;
}

export type StudioMode =
  | 'progressive'
  | 'group-free-recall'
  | 'mechanism-recall'
  | 'side-effect-quiz';
type CueLevel = 'full' | 'minimal' | 'none';
type SideEffectInputMode = 'select' | 'type';
type GroupCueMode = 'none' | 'story' | 'visual';
type MechanismCategoryFilter = 'all' | MechanismRecallChallenge['category'];

const DIMENSION_LABELS: Record<MasteryDimension, string> = {
  group: 'Grup & Sınıflandırma',
  mechanism: 'Etki Mekanizması & EKG',
  sideEffect: 'Önemli Yan Etkiler & Tuzak',
};

function getDisplayedMemoryCue(drug: Drug, userState: UserState): string {
  const pref = userState.memoryPreference?.[drug.id] ?? 'primary';
  const custom = userState.customMnemonics?.[drug.id]?.trim();
  if (pref === 'custom' && custom) return custom;
  if (pref === 'alternative' && drug.alternativeMemory) return drug.alternativeMemory;
  return drug.phoneticHook.cue;
}

export const RecallStudioView: React.FC<RecallStudioViewProps> = ({
  drugs,
  groups,
  classISuperMap,
  sideEffectChallenges,
  mechanismChallenges,
  userState,
  initialMode,
  initialGroupId,
  onRecordReview,
  onRecordGroupRecall,
  onRecordMechanismRecall,
  onOpenDrug,
}) => {
  const [studioMode, setStudioMode] = useState<StudioMode>(
    initialMode ?? 'progressive'
  );
  const [queueMode, setQueueMode] = useState<QueueMode>('all');
  const [dimension, setDimension] = useState<MasteryDimension>('group');
  const [cueLevel, setCueLevel] = useState<CueLevel>('none');

  // Stable session deck snapshot — prevents queue-skipping bug when userState updates!
  const [sessionDeck, setSessionDeck] = useState<SessionCard[]>(() =>
    buildSessionDeck(drugs, userState, 'all', 'group')
  );
  const [cardIndex, setCardIndex] = useState(0);
  const [sessionStats, setSessionStats] = useState({ correct: 0, wrong: 0 });
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);
  const [userAttempt, setUserAttempt] = useState('');
  const [showAnswer, setShowAnswer] = useState(false);

  // Group -> All Members Free Recall state (supports 7 groups + Class I super-group!)
  const [activeGroupId, setActiveGroupId] = useState<RecallGroupTarget>(
    initialGroupId ?? groups[0]?.id ?? 'IA'
  );
  const [groupCueMode, setGroupCueMode] = useState<GroupCueMode>('none');
  const [groupInput, setGroupInput] = useState('');
  const [groupEval, setGroupEval] = useState<FreeRecallEvaluation | null>(null);

  // Mode 4: Mechanism & Comparative Recall state
  const [mechCategory, setMechCategory] = useState<MechanismCategoryFilter>('all');
  const [mechIndex, setMechIndex] = useState(0);
  const [mechCue, setMechCue] = useState<CueLevel>('none');
  const [mechAttempt, setMechAttempt] = useState('');
  const [mechChecked, setMechChecked] = useState(false);
  const [mechSelfGraded, setMechSelfGraded] = useState<boolean | null>(null);

  // Side-effect multi-answer / free-recall quiz state
  const [seIndex, setSeIndex] = useState(0);
  const [seInputMode, setSeInputMode] = useState<SideEffectInputMode>('select');
  const [selectedSeDrugs, setSelectedSeDrugs] = useState<string[]>([]);
  const [typedSeAnswer, setTypedSeAnswer] = useState('');
  const [seChecked, setSeChecked] = useState(false);

  useEffect(() => {
    if (initialMode) setStudioMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (initialGroupId) {
      setActiveGroupId(initialGroupId);
      setGroupInput('');
      setGroupEval(null);
    }
  }, [initialGroupId]);

  const groupMap = useMemo(() => new Map(groups.map((g) => [g.id, g])), [groups]);
  const drugMap = useMemo(() => new Map(drugs.map((d) => [d.id, d])), [drugs]);

  const rebuildSession = (
    nextQueueMode: QueueMode,
    nextDimension: MasteryDimension
  ) => {
    setQueueMode(nextQueueMode);
    setDimension(nextDimension);
    setSessionDeck(buildSessionDeck(drugs, userState, nextQueueMode, nextDimension));
    setCardIndex(0);
    setSessionStats({ correct: 0, wrong: 0 });
    setLastFeedback(null);
    setShowAnswer(false);
    setUserAttempt('');
  };

  const sessionDone = sessionDeck.length > 0 && cardIndex >= sessionDeck.length;
  const activeCard =
    !sessionDone && sessionDeck.length > 0 ? sessionDeck[cardIndex] : null;
  const currentDrug = activeCard ? drugMap.get(activeCard.drugId) ?? null : null;
  const activeDimension: MasteryDimension = activeCard?.dimension ?? dimension;
  const currentGroup = currentDrug ? groupMap.get(currentDrug.groupId) : undefined;
  const currentDimProgress = currentDrug
    ? getDrugProgress(userState, currentDrug.id)[activeDimension]
    : null;

  const handleGrade = (remembered: boolean) => {
    if (!currentDrug) return;
    const meta = onRecordReview(
      currentDrug.id,
      activeDimension,
      remembered,
      cueLevel
    );

    if (!remembered) {
      setLastFeedback(
        `${currentDrug.name} yanlışlar kuyruğuna eklendi (10 dk sonra tekrar).`
      );
    } else if (meta.verifiedFromLegacy) {
      setLastFeedback(
        `${currentDrug.name} ipucusuz doğrulandı → Kanıtlanmış Ustalık (Seviye 3/5)!`
      );
    } else if (meta.maintainedMaxMastery) {
      setLastFeedback(
        `${currentDrug.name} kalıcı ustalığını (5/5) korudu — sonraki tekrar 14 gün sonra!`
      );
    } else if (meta.blockedBySameDayOrEarly) {
      setLastFeedback(
        `${currentDrug.name} ek pratik olarak kaydedildi. Üst ustalık seviyesi vadesi gelmiş farklı günlerde ipucusuz hatırlamayla açılır.`
      );
    } else if (meta.cappedByCue) {
      setLastFeedback(
        `${currentDrug.name} ipuçlu tekrarlandı (mevcut seviyen korunur; 3–5/5 ustalık için İpucusuz mod gerekir).`
      );
    } else {
      setLastFeedback(`${currentDrug.name} ilerletildi!`);
    }

    setSessionStats((prev) => ({
      correct: prev.correct + (remembered ? 1 : 0),
      wrong: prev.wrong + (remembered ? 0 : 1),
    }));
    setShowAnswer(false);
    setUserAttempt('');
    setCardIndex((prev) => prev + 1);
  };

  // Group -> All Members Free Recall helpers (supports 7 groups + Class I super-group!)
  const isClassISuper = activeGroupId === 'CLASS_I';
  const selectedGroupObj = !isClassISuper
    ? groupMap.get(activeGroupId) ?? groups[0]
    : null;
  const expectedGroupDrugIds = useMemo(
    () =>
      isClassISuper
        ? drugs
            .filter((d) => d.groupId === 'IA' || d.groupId === 'IB' || d.groupId === 'IC')
            .map((d) => d.id)
        : drugs.filter((d) => d.groupId === activeGroupId).map((d) => d.id),
    [drugs, activeGroupId, isClassISuper]
  );

  const handleSelectGroupRecall = (gid: RecallGroupTarget) => {
    setActiveGroupId(gid);
    setGroupInput('');
    setGroupEval(null);
  };

  const handleCheckGroupRecall = () => {
    const result = evaluateFreeRecallAnswer(groupInput, expectedGroupDrugIds, drugs);
    setGroupEval(result);
    onRecordGroupRecall(activeGroupId, result.scorePct, result.isPerfect);
  };

  const handleNextGroupRecall = () => {
    const order: RecallGroupTarget[] = ['CLASS_I', ...groups.map((g) => g.id)];
    const idx = order.indexOf(activeGroupId);
    const next = order[(idx + 1) % order.length];
    if (next) handleSelectGroupRecall(next);
  };

  // Mode 4: Mechanism & Comparative Recall helpers
  const filteredMechanismChallenges = useMemo(
    () =>
      mechCategory === 'all'
        ? mechanismChallenges
        : mechanismChallenges.filter((c) => c.category === mechCategory),
    [mechanismChallenges, mechCategory]
  );

  const activeMechChallenge =
    filteredMechanismChallenges.length > 0
      ? filteredMechanismChallenges[mechIndex % filteredMechanismChallenges.length]
      : null;

  const isMechDeterministicDrugQuestion = Boolean(
    activeMechChallenge?.acceptedDrugIds &&
      activeMechChallenge.acceptedDrugIds.length > 0 &&
      activeMechChallenge.category === 'mechanism-to-drug'
  );

  const mechDrugEval = useMemo(() => {
    if (!mechChecked || !activeMechChallenge || !isMechDeterministicDrugQuestion) {
      return null;
    }
    return evaluateFreeRecallAnswer(
      mechAttempt,
      activeMechChallenge.acceptedDrugIds ?? [],
      drugs
    );
  }, [mechChecked, activeMechChallenge, isMechDeterministicDrugQuestion, mechAttempt, drugs]);

  const handleCheckMechanism = () => {
    if (!activeMechChallenge) return;
    setMechChecked(true);
    if (isMechDeterministicDrugQuestion) {
      const res = evaluateFreeRecallAnswer(
        mechAttempt,
        activeMechChallenge.acceptedDrugIds ?? [],
        drugs
      );
      onRecordMechanismRecall(activeMechChallenge.id, res.isPerfect);
      setMechSelfGraded(res.isPerfect);
    }
  };

  const handleSelfGradeMechanism = (isCorrect: boolean) => {
    if (!activeMechChallenge) return;
    onRecordMechanismRecall(activeMechChallenge.id, isCorrect);
    setMechSelfGraded(isCorrect);
  };

  const handleNextMechanism = () => {
    setMechIndex((prev) => prev + 1);
    setMechAttempt('');
    setMechChecked(false);
    setMechSelfGraded(null);
  };

  // Side-effect challenge helpers (supports BOTH click-select AND pure free-recall typing!)
  const activeChallenge =
    sideEffectChallenges[seIndex % sideEffectChallenges.length];

  const toggleSeDrug = (id: string) => {
    if (seChecked) return;
    setSelectedSeDrugs((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const seSelectEvaluation = useMemo(() => {
    if (!seChecked || !activeChallenge || seInputMode !== 'select') return null;
    const expected = new Set(activeChallenge.acceptedDrugIds);
    const chosen = new Set(selectedSeDrugs);
    const correctSelected = selectedSeDrugs.filter((id) => expected.has(id));
    const wrongSelected = selectedSeDrugs.filter((id) => !expected.has(id));
    const missed = activeChallenge.acceptedDrugIds.filter((id) => !chosen.has(id));
    const isExact = wrongSelected.length === 0 && missed.length === 0;
    return { correctSelected, wrongSelected, missed, isExact };
  }, [seChecked, activeChallenge, selectedSeDrugs, seInputMode]);

  const seTypedEvaluation = useMemo(() => {
    if (!seChecked || !activeChallenge || seInputMode !== 'type') return null;
    return evaluateFreeRecallAnswer(
      typedSeAnswer,
      activeChallenge.acceptedDrugIds,
      drugs
    );
  }, [seChecked, activeChallenge, typedSeAnswer, seInputMode, drugs]);

  const handleNextChallenge = () => {
    setSeIndex((prev) => (prev + 1) % sideEffectChallenges.length);
    setSelectedSeDrugs([]);
    setTypedSeAnswer('');
    setSeChecked(false);
  };

  const mistakesForDimCount = userState.mistakes.filter(
    (m) => m.dimension === dimension
  ).length;

  return (
    <div className="space-y-4">
      {/* Mode switcher (4 focused recall modes) */}
      <div className="bg-white border border-slate-200 rounded-xl p-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        <button
          type="button"
          onClick={() => setStudioMode('progressive')}
          className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
            studioMode === 'progressive'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Brain className="w-4 h-4 shrink-0" />
          Aşamalı SRS &amp; Karma
        </button>
        <button
          type="button"
          onClick={() => setStudioMode('group-free-recall')}
          className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
            studioMode === 'group-free-recall'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <ListChecks className="w-4 h-4 shrink-0" />
          Grup / Hikâye → İlaçlar
        </button>
        <button
          type="button"
          onClick={() => setStudioMode('mechanism-recall')}
          className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
            studioMode === 'mechanism-recall'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <GitBranch className="w-4 h-4 shrink-0" />
          Mekanizma &amp; Farklar
        </button>
        <button
          type="button"
          onClick={() => setStudioMode('side-effect-quiz')}
          className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
            studioMode === 'side-effect-quiz'
              ? 'bg-indigo-600 text-white'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Layers className="w-4 h-4 shrink-0" />
          Yan Etkiden İlaç Bulma
        </button>
      </div>

      {/* =================================================================== */}
      {/* MODE 1: PROGRESSIVE SRS & INTERLEAVING                              */}
      {/* =================================================================== */}
      {studioMode === 'progressive' && (
        <div className="space-y-4">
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
                      ['all', 'Tümü (Zayıftan)'],
                      ['interleaved', 'Karma (Interleaving)'],
                      ['due', 'Vadesi Gelen'],
                      ['mistakes', `Yanlışlar (${mistakesForDimCount})`],
                    ] as [QueueMode, string][]
                  ).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => rebuildSession(mode, dimension)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors inline-flex items-center gap-1 ${
                        queueMode === mode
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {mode === 'interleaved' && <Shuffle className="w-3 h-3" />}
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dimension selector */}
              <div>
                <div className="text-[11px] font-bold uppercase text-slate-500 mb-1.5">
                  Ölçülen Boyut {queueMode === 'interleaved' && '(Karma: 3 Boyut)'}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(['group', 'mechanism', 'sideEffect'] as MasteryDimension[]).map((dim) => (
                    <button
                      key={dim}
                      type="button"
                      disabled={queueMode === 'interleaved'}
                      onClick={() => rebuildSession(queueMode, dim)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors disabled:opacity-45 ${
                        queueMode !== 'interleaved' && dimension === dim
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
                  İpucu Seviyesi (Kademeli Kaldır)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['full', '1. Tam İpucu (≤1)'],
                      ['minimal', '2. Az İpucu (≤2)'],
                      ['none', '3. İpucusuz (Ustalık 3–5)'],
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

            <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
              <strong>Dürüst Ustalık Kuralı:</strong> Gerçek ustalık (3–5/5) yalnızca <strong>farklı günlerde</strong>, vadesi gelmiş aralıklı tekrarlarda ve <strong>İpucusuz</strong> hatırlamayla kazanılır. İpuçlu tekrar mevcut yüksek seviyeni asla düşürmez; aynı gün içindeki ek tekrarlar ise yapay ustalık şişirmez.
            </p>
          </div>

          {lastFeedback && (
            <div className="bg-indigo-50 border border-indigo-200 text-indigo-900 rounded-xl px-4 py-2.5 text-xs font-semibold flex items-center justify-between gap-2">
              <span>{lastFeedback}</span>
              <button
                type="button"
                onClick={() => setLastFeedback(null)}
                className="text-indigo-700 hover:underline shrink-0"
              >
                Gizle
              </button>
            </div>
          )}

          {/* Session Completed Summary */}
          {sessionDone ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
              <h3 className="text-lg font-bold text-slate-900">
                Oturum Tamamlandı! ({sessionDeck.length} Kart)
              </h3>
              <p className="text-sm text-slate-600">
                Doğru: <strong className="text-emerald-700">{sessionStats.correct}</strong> • Tekrar Gerekli:{' '}
                <strong className="text-rose-700">{sessionStats.wrong}</strong>
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => rebuildSession(queueMode, dimension)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
                >
                  <RotateCcw className="w-4 h-4" />
                  Yeni Oturum Başlat
                </button>
                <button
                  type="button"
                  onClick={() => rebuildSession('interleaved', dimension)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
                >
                  <Shuffle className="w-4 h-4" />
                  Karma (Interleaving) Başlat
                </button>
              </div>
            </div>
          ) : currentDrug && currentGroup && currentDimProgress ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-800">
                    {DIMENSION_LABELS[activeDimension]}
                  </span>
                  {queueMode === 'interleaved' && (
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-violet-100 text-violet-800">
                      Karma Oturum
                    </span>
                  )}
                  {isDimensionMastered(currentDimProgress) && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      İpucusuz Kanıtlı
                    </span>
                  )}
                  {isDimensionLegacyPending(currentDimProgress) && (
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900">
                      V1.0 Geçmişi (1 İpucusuz Doğrulama Bekliyor)
                    </span>
                  )}
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  Kart {cardIndex + 1} / {sessionDeck.length} • Seviye:{' '}
                  <strong className="text-slate-800">{currentDimProgress.level}/5</strong>
                </span>
              </div>

              <div className="text-center py-2 space-y-2">
                <div className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                  Bu ilacın {DIMENSION_LABELS[activeDimension].toLowerCase()} bilgisini hatırla:
                </div>
                <h3 className="text-3xl font-extrabold text-slate-900">{currentDrug.name}</h3>
                <div className="text-xs text-slate-500">{currentDrug.englishName}</div>
              </div>

              {/* Cue Display */}
              {cueLevel === 'full' && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-sm text-amber-950 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-amber-800">
                    <Sparkles className="w-3.5 h-3.5" />
                    Tam İpucu (Hafıza Bağlantısı + Konum)
                  </div>
                  <p className="font-semibold">
                    {getDisplayedMemoryCue(currentDrug, userState)}
                  </p>
                  <p className="text-xs text-amber-900">Konum: {currentDrug.palaceLocation}</p>
                </div>
              )}

              {cueLevel === 'minimal' && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-700">
                  <span className="text-xs font-bold uppercase text-slate-500 block mb-0.5">
                    Minimal İpucu
                  </span>
                  {activeDimension === 'group' && currentDrug.recallPrompts.groupCue}
                  {activeDimension === 'mechanism' && `İstasyon: ${currentGroup.stationName}`}
                  {activeDimension === 'sideEffect' && `Sınıf: ${currentDrug.classificationBadge}`}
                </div>
              )}

              {cueLevel === 'none' && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs font-semibold text-emerald-900 text-center">
                  İpucusuz Serbest Hatırlama Modu — Zihninden veya aşağıya yazarak cevapla!
                </div>
              )}

              {/* Free recall input */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Aktif Geri Çağırma Alanı (İsteğe bağlı — yazmak kalıcılığı artırır)
                </label>
                <textarea
                  value={userAttempt}
                  onChange={(e) => setUserAttempt(e.target.value)}
                  rows={2}
                  placeholder={
                    activeDimension === 'group'
                      ? 'Örn: Sınıf IA, K⁺ ve Na⁺ blokajı...'
                      : activeDimension === 'mechanism'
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
                  <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase text-indigo-800">
                        Doğru Bilgi ({DIMENSION_LABELS[activeDimension]})
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenDrug(currentDrug.id)}
                        className="text-xs font-semibold text-indigo-700 hover:underline"
                      >
                        Tam Kartı Aç →
                      </button>
                    </div>

                    {activeDimension === 'group' && (
                      <div className="space-y-1 text-sm text-slate-900">
                        <div className="font-bold text-base">
                          {currentDrug.classificationBadge}
                        </div>
                        <p className="text-xs text-slate-700">{currentGroup.coreRule}</p>
                        {currentDrug.realStem && (
                          <p className="text-xs text-emerald-800 font-medium">
                            Resmi Kök: {currentDrug.realStem.stem} — {currentDrug.realStem.meaning}
                          </p>
                        )}
                      </div>
                    )}

                    {activeDimension === 'mechanism' && (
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

                    {activeDimension === 'sideEffect' && (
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
                      <strong>Hafıza Bağlantısı:</strong>{' '}
                      {getDisplayedMemoryCue(currentDrug, userState)}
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
                      Doğru Hatırladım (Kaydet)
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
                  : 'Şu an vadesi dolmuş tekrar kartı yok!'}
              </h3>
              <p className="text-sm text-slate-600">
                "Karma (Interleaving)" veya "Tümü (Zayıftan)" kuyruğu ile yeni kartlar çalışabilirsin.
              </p>
              <button
                type="button"
                onClick={() => rebuildSession('interleaved', dimension)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
              >
                <Shuffle className="w-4 h-4" />
                Karma Oturum Başlat
              </button>
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* MODE 2: GROUP -> ALL MEMBERS FREE RECALL (DETERMINISTIC)            */}
      {/* =================================================================== */}
      {studioMode === 'group-free-recall' && (isClassISuper || selectedGroupObj) && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="text-xs font-bold uppercase text-slate-500">
              Test Etmek İstediğin Grubu veya Üst Grubu Seç (Sınıf I Tümü + 7 Grup • 21 İlaç)
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => handleSelectGroupRecall('CLASS_I')}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold border transition-colors ${
                  isClassISuper
                    ? 'bg-violet-700 text-white border-violet-700'
                    : 'bg-violet-50 text-violet-900 border-violet-200 hover:bg-violet-100'
                }`}
              >
                Sınıf I Tümü (7)
                {userState.groupRecall?.CLASS_I?.perfectCount ? ' ✓' : ''}
              </button>
              {groups.map((g) => {
                const rec = userState.groupRecall?.[g.id];
                const memberCount = drugs.filter((d) => d.groupId === g.id).length;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => handleSelectGroupRecall(g.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                      activeGroupId === g.id
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {g.shortName} ({memberCount})
                    {rec && rec.perfectCount > 0 && ' ✓'}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800">
                {isClassISuper ? 'Üst Grup Hatırlama (IA + IB + IC)' : 'İpucusuz Grup Hatırlama'} •{' '}
                {expectedGroupDrugIds.length} İlaç
              </span>
              <span className="text-xs font-semibold text-slate-500">
                {isClassISuper
                  ? 'İstasyon 1: Tüm Hızlı Na⁺ Şalterleri'
                  : selectedGroupObj?.stationName}
              </span>
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-extrabold text-slate-900">
                {isClassISuper ? classISuperMap.title : selectedGroupObj?.name}
              </h3>
              <p className="text-sm text-slate-600">
                Bu grupta yer alan <strong>{expectedGroupDrugIds.length} ilacın tamamını</strong> ipucu olmadan yaz (Türkçe veya İngilizce adlar, küçük yazım farkları tolere edilir; virgül, boşluk veya yeni satırla ayırabilirsin).
              </p>
            </div>

            {/* Progressive Cue Mode for Group -> All Members (Uncued vs Story vs Visual Symbols!) */}
            {!groupEval && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="font-bold text-slate-500">Hatırlama Yönü / İpucu:</span>
                  {(
                    [
                      ['none', '1. İpucusuz (Grup → İlaçlar)'],
                      ['story', '2. Hikâye → İlaçlar'],
                      ...(isClassISuper
                        ? []
                        : ([['visual', '3. Görsel Sembol → İlaçlar']] as [GroupCueMode, string][])),
                    ] as [GroupCueMode, string][]
                  ).map(([m, label]) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setGroupCueMode(m)}
                      className={`px-2.5 py-1 rounded-lg font-bold border transition-colors inline-flex items-center gap-1 ${
                        groupCueMode === m
                          ? m === 'none'
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-amber-600 text-white border-amber-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {m === 'visual' && <ImageIcon className="w-3.5 h-3.5" />}
                      {label}
                    </button>
                  ))}
                </div>

                {groupCueMode === 'story' && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs sm:text-sm text-amber-950 space-y-1.5">
                    <div className="text-[11px] font-extrabold uppercase text-amber-800 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      Hikâyeden Gerçek İlaç İsimlerini Çıkar:
                    </div>
                    {isClassISuper ? (
                      <div className="space-y-1">
                        {groups
                          .filter((g) => g.id === 'IA' || g.id === 'IB' || g.id === 'IC')
                          .map((g) => (
                            <p key={g.id} className="font-bold">
                              • {g.holisticMemory.shortStory}
                            </p>
                          ))}
                      </div>
                    ) : (
                      <p className="font-bold">{selectedGroupObj?.holisticMemory.shortStory}</p>
                    )}
                  </div>
                )}

                {groupCueMode === 'visual' && selectedGroupObj && (
                  <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 max-w-xl">
                    <div className="aspect-video w-full">
                      {selectedGroupObj.holisticMemory.illustrationPath ? (
                        <img
                          src={`${import.meta.env.BASE_URL}${selectedGroupObj.holisticMemory.illustrationPath}`}
                          alt={selectedGroupObj.holisticMemory.illustrationAlt ?? selectedGroupObj.shortName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <GroupVisualSvg groupId={selectedGroupObj.id} recallMode={true} />
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            <textarea
              value={groupInput}
              onChange={(e) => setGroupInput(e.target.value)}
              disabled={Boolean(groupEval)}
              rows={3}
              placeholder="Örn: Kinidin, Prokainamid, Disopiramid"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-70"
            />

            {!groupEval ? (
              <button
                type="button"
                disabled={!groupInput.trim()}
                onClick={handleCheckGroupRecall}
                className="w-full py-3 rounded-xl bg-slate-900 text-white font-bold text-sm hover:bg-slate-800 disabled:opacity-40 transition-colors"
              >
                Yanıtı Değerlendir (Deterministik Eşleştirme)
              </button>
            ) : (
              <div className="space-y-4 border-t border-slate-200 pt-4">
                <div
                  className={`rounded-xl p-4 border ${
                    groupEval.isPerfect
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-amber-50 border-amber-200 text-amber-950'
                  }`}
                >
                  <div className="font-bold text-sm flex items-center gap-2">
                    {groupEval.isPerfect ? (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                        Kusursuz! {isClassISuper ? 'Sınıf I (IA + IB + IC)' : selectedGroupObj?.shortName} üyelerinin tamamını (%100) eksiksiz hatırladın!
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-5 h-5 text-amber-600" />
                        Kapsama: %{groupEval.scorePct} • Doğru: {groupEval.matchedExpected.length}/{expectedGroupDrugIds.length} • Eksik: {groupEval.missingExpected.length} • Yanlış/Fazla: {groupEval.wrongKnownDrugs.length + groupEval.unrecognizedTokens.length}
                      </>
                    )}
                  </div>

                  {/* Breakdown lists */}
                  <div className="mt-3 space-y-2.5 text-xs">
                    {groupEval.matchedExpected.length > 0 && (
                      <div>
                        <div className="font-bold text-emerald-800 mb-1">
                          Doğru Hatırlananlar:
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {groupEval.matchedExpected.map((m) => (
                            <button
                              key={m.drug.id}
                              type="button"
                              onClick={() => onOpenDrug(m.drug.id)}
                              className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 font-semibold hover:bg-emerald-200"
                            >
                              ✓ {m.drug.name}
                              {m.matchType === 'typo' && ' (yazım tolere edildi)'}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {groupEval.missingExpected.length > 0 && (
                      <div>
                        <div className="font-bold text-amber-900 mb-1">
                          Eksik Kalan Üyeler:
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {groupEval.missingExpected.map((d) => (
                            <button
                              key={d.id}
                              type="button"
                              onClick={() => onOpenDrug(d.id)}
                              className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-950 border border-amber-400 font-bold hover:bg-amber-200"
                            >
                              + {d.name} (Kartı Gör)
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {groupEval.wrongKnownDrugs.length > 0 && (
                      <div>
                        <div className="font-bold text-rose-800 mb-1">
                          Başka Gruptan Yazılan İlaçlar (Karıştırma Uyarısı!):
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {groupEval.wrongKnownDrugs.map((w) => {
                            const actualG = groupMap.get(w.actualGroupId);
                            return (
                              <button
                                key={w.drug.id}
                                type="button"
                                onClick={() => onOpenDrug(w.drug.id)}
                                className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-900 border border-rose-300 font-semibold"
                              >
                                ✗ {w.drug.name} → Aslında {actualG?.shortName ?? w.actualGroupId}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {groupEval.unrecognizedTokens.length > 0 && (
                      <div className="text-rose-800">
                        <strong>Tanınmayan ifadeler:</strong>{' '}
                        {groupEval.unrecognizedTokens.join(', ')}
                      </div>
                    )}
                  </div>
                </div>

                {/* Group Memory Scene reinforcement */}
                <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase text-indigo-800">
                    <Sparkles className="w-4 h-4" />
                    {isClassISuper
                      ? 'Sınıf I Üst Grup Hafıza Haritası (IA + IB + IC)'
                      : `Grup Hafıza Ağı — ${selectedGroupObj?.groupMemoryScene.title}`}
                  </div>
                  <p className="text-xs sm:text-sm text-indigo-950 leading-relaxed">
                    {isClassISuper
                      ? classISuperMap.umbrellaStory
                      : selectedGroupObj?.groupMemoryScene.story}
                  </p>
                  {!isClassISuper && selectedGroupObj && (
                    <ul className="list-disc pl-4 space-y-1 text-xs text-indigo-900">
                      {selectedGroupObj.groupMemoryScene.memberCues.map((cue, idx) => (
                        <li key={idx}>{cue}</li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleSelectGroupRecall(activeGroupId)}
                    className="py-2.5 px-4 rounded-xl bg-slate-100 text-slate-800 border border-slate-300 font-bold text-sm hover:bg-slate-200"
                  >
                    Aynı Grubu Tekrar Dene
                  </button>
                  <button
                    type="button"
                    onClick={handleNextGroupRecall}
                    className="py-2.5 px-4 rounded-xl bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-700"
                  >
                    Sonraki Gruba Geç →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODE 4: MECHANISM, UNIQUE EXCEPTIONS & COMPARATIVE RECALL (V1.2)    */}
      {/* =================================================================== */}
      {studioMode === 'mechanism-recall' && activeMechChallenge && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold uppercase text-slate-500">
                Mekanizma &amp; Karşılaştırma Kategorisi ({filteredMechanismChallenges.length} Soru)
              </div>
              <div className="flex flex-wrap gap-1.5 text-xs">
                {(
                  [
                    ['none', 'İpucusuz'],
                    ['minimal', 'Az İpucu'],
                    ['full', 'Tam İpucu'],
                  ] as [CueLevel, string][]
                ).map(([c, label]) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setMechCue(c)}
                    className={`px-2.5 py-1 rounded-lg font-bold border transition-colors ${
                      mechCue === c
                        ? c === 'none'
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

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['all', 'Tümü'],
                  ['group-mechanism', 'Ortak Mekanizma'],
                  ['drug-unique', 'İlaca Özgü Mekanizma'],
                  ['mechanism-to-drug', 'Mekanizma → İlaçlar (Yaz)'],
                  ['comparison', 'Karıştırılan Gruplar / İlaçlar'],
                ] as [MechanismCategoryFilter, string][]
              ).map(([cat, label]) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setMechCategory(cat);
                    setMechIndex(0);
                    setMechAttempt('');
                    setMechChecked(false);
                    setMechSelfGraded(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                    mechCategory === cat
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800">
                {activeMechChallenge.category === 'group-mechanism'
                  ? 'Grup → Ortak Mekanizma'
                  : activeMechChallenge.category === 'drug-unique'
                  ? 'İlaç → Kendine Özgü Mekanizma'
                  : activeMechChallenge.category === 'mechanism-to-drug'
                  ? `Mekanizma → İlaçlar (${activeMechChallenge.acceptedDrugIds?.length ?? 1} İlaç • Deterministik)`
                  : 'Karşılaştırmalı Mekanizma Ayrımı'}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Soru {(mechIndex % filteredMechanismChallenges.length) + 1} /{' '}
                {filteredMechanismChallenges.length}
                {userState.mechanismRecall?.[activeMechChallenge.id] && (
                  <span className="ml-2 text-emerald-700">
                    ({userState.mechanismRecall[activeMechChallenge.id].correctCount}/
                    {userState.mechanismRecall[activeMechChallenge.id].attempts} doğru)
                  </span>
                )}
              </span>
            </div>

            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
              {activeMechChallenge.prompt}
            </h3>

            {mechCue === 'minimal' && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs sm:text-sm text-slate-700">
                <strong className="text-slate-900">Minimal İpucu:</strong>{' '}
                {activeMechChallenge.cueMinimal}
              </div>
            )}

            {mechCue === 'full' && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs sm:text-sm text-amber-950">
                <strong className="text-amber-800">Tam İpucu:</strong>{' '}
                {activeMechChallenge.cueFull}
              </div>
            )}

            <textarea
              value={mechAttempt}
              onChange={(e) => setMechAttempt(e.target.value)}
              disabled={mechChecked}
              rows={3}
              placeholder={
                isMechDeterministicDrugQuestion
                  ? 'İlaç adlarını virgül veya boşlukla yaz (çoklu cevap deterministik değerlendirilir)...'
                  : 'Mekanizmayı, kanal/iyon akımını ve nedenini kendi cümlelerinle yaz...'
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-75"
            />

            {!mechChecked ? (
              <button
                type="button"
                onClick={handleCheckMechanism}
                disabled={isMechDeterministicDrugQuestion && !mechAttempt.trim()}
                className="w-full py-3 rounded-xl bg-slate-900 text-white font-bold text-sm hover:bg-slate-800 disabled:opacity-40 transition-colors"
              >
                {isMechDeterministicDrugQuestion
                  ? 'Yazılan İlaçları Değerlendir'
                  : 'Doğru Mekanizma Açıklamasını Göster'}
              </button>
            ) : (
              <div className="space-y-4 border-t border-slate-200 pt-4">
                {mechDrugEval && (
                  <div
                    className={`rounded-xl p-4 border ${
                      mechDrugEval.isPerfect
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                        : 'bg-amber-50 border-amber-200 text-amber-950'
                    }`}
                  >
                    <div className="font-bold text-sm flex items-center gap-2">
                      {mechDrugEval.isPerfect ? (
                        <>
                          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                          Tam İsabet! Tüm ilgili ilaçları (%100) eksiksiz buldun!
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="w-5 h-5 text-amber-600" />
                          Kapsama: %{mechDrugEval.scorePct} • Doğru:{' '}
                          {mechDrugEval.matchedExpected.length}/
                          {activeMechChallenge.acceptedDrugIds?.length ?? 0} • Eksik:{' '}
                          {mechDrugEval.missingExpected.length} • Yanlış/Fazla:{' '}
                          {mechDrugEval.wrongKnownDrugs.length +
                            mechDrugEval.unrecognizedTokens.length}
                        </>
                      )}
                    </div>
                    {mechDrugEval.missingExpected.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
                        <span className="font-bold">Eksik:</span>
                        {mechDrugEval.missingExpected.map((d) => (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => onOpenDrug(d.id)}
                            className="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 font-bold hover:bg-amber-200"
                          >
                            + {d.name}
                          </button>
                        ))}
                      </div>
                    )}
                    {mechDrugEval.wrongKnownDrugs.length > 0 && (
                      <div className="mt-1.5 text-xs text-rose-800">
                        <strong>Yanlış eklenenler:</strong>{' '}
                        {mechDrugEval.wrongKnownDrugs.map((w) => w.drug.name).join(', ')}
                      </div>
                    )}
                  </div>
                )}

                <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 space-y-2">
                  <div className="text-xs font-extrabold uppercase text-indigo-800">
                    Doğru Bilimsel Yanıt
                  </div>
                  <p className="text-sm font-semibold text-indigo-950 leading-relaxed">
                    {activeMechChallenge.modelAnswer}
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed bg-white border border-indigo-100 rounded-lg p-2.5">
                    <strong>Neden Böyle?</strong> {activeMechChallenge.whyExplanation}
                  </p>
                </div>

                {!isMechDeterministicDrugQuestion && mechSelfGraded === null ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleSelfGradeMechanism(false)}
                      className="py-3 px-4 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 font-bold text-sm hover:bg-rose-100 flex items-center justify-center gap-2"
                    >
                      <XCircle className="w-4 h-4" />
                      Eksik / Tekrar Gerekli
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelfGradeMechanism(true)}
                      className="py-3 px-4 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Mekanizmayı Doğru Açıkladım
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleNextMechanism}
                    className="w-full py-3 rounded-xl bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-700 transition-colors"
                  >
                    Sonraki Mekanizma Sorusuna Geç →
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODE 3: SIDE EFFECT -> DRUG (BOTH SELECT AND FREE-RECALL TYPING!)   */}
      {/* =================================================================== */}
      {studioMode === 'side-effect-quiz' && activeChallenge && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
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
              <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setSeInputMode('select');
                    setSeChecked(false);
                  }}
                  className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                    seInputMode === 'select'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Seçeneklerden Seç
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSeInputMode('type');
                    setSeChecked(false);
                  }}
                  className={`px-2.5 py-1 rounded-md font-semibold inline-flex items-center gap-1 transition-colors ${
                    seInputMode === 'type'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Keyboard className="w-3.5 h-3.5" />
                  Seçeneksiz Yaz
                </button>
              </div>
            </div>
            <span className="text-xs text-slate-500 font-semibold">
              Soru {(seIndex % sideEffectChallenges.length) + 1} / {sideEffectChallenges.length}
            </span>
          </div>

          <div className="space-y-1">
            <div className="text-xs font-bold uppercase text-rose-600">
              Klinik Yan Etki / Kontrendikasyon Tablosu
            </div>
            <h3 className="text-xl font-extrabold text-slate-900">
              {activeChallenge.sideEffect}
            </h3>
            <p className="text-sm text-slate-600">{activeChallenge.prompt}</p>
          </div>

          {seInputMode === 'select' ? (
            <>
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

              {!seChecked && (
                <button
                  type="button"
                  disabled={selectedSeDrugs.length === 0}
                  onClick={() => setSeChecked(true)}
                  className="w-full py-3 rounded-xl bg-slate-900 text-white font-bold text-sm hover:bg-slate-800 disabled:opacity-40 transition-colors"
                >
                  Seçimleri Kontrol Et ({selectedSeDrugs.length} seçili)
                </button>
              )}
            </>
          ) : (
            <div className="space-y-3">
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 text-xs text-emerald-900 font-medium">
                Seçenekler gizli! İlaç adını (veya çoklu soruda tüm ilaç adlarını) doğrudan hafızandan yaz.
              </div>
              <textarea
                value={typedSeAnswer}
                onChange={(e) => setTypedSeAnswer(e.target.value)}
                disabled={seChecked}
                rows={3}
                placeholder="İlaç adlarını virgül veya boşlukla ayırarak yaz..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-70"
              />
              {!seChecked && (
                <button
                  type="button"
                  disabled={!typedSeAnswer.trim()}
                  onClick={() => setSeChecked(true)}
                  className="w-full py-3 rounded-xl bg-slate-900 text-white font-bold text-sm hover:bg-slate-800 disabled:opacity-40 transition-colors"
                >
                  Yazılı Cevabı Değerlendir
                </button>
              )}
            </div>
          )}

          {/* Evaluation Feedback */}
          {seChecked && (seSelectEvaluation || seTypedEvaluation) && (
            <div className="space-y-3 border-t border-slate-200 pt-4">
              {seSelectEvaluation && (
                <div
                  className={`rounded-xl p-4 border ${
                    seSelectEvaluation.isExact
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-amber-50 border-amber-200 text-amber-950'
                  }`}
                >
                  <div className="font-bold text-sm flex items-center gap-2">
                    {seSelectEvaluation.isExact ? (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                        Tam İsabet! Tüm doğru ilaçları eksiksiz buldun.
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-5 h-5 text-amber-600" />
                        Doğru: {seSelectEvaluation.correctSelected.length} • Eksik:{' '}
                        {seSelectEvaluation.missed.length} • Fazla/Yanlış:{' '}
                        {seSelectEvaluation.wrongSelected.length}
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
              )}

              {seTypedEvaluation && (
                <div
                  className={`rounded-xl p-4 border ${
                    seTypedEvaluation.isPerfect
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-amber-50 border-amber-200 text-amber-950'
                  }`}
                >
                  <div className="font-bold text-sm flex items-center gap-2">
                    {seTypedEvaluation.isPerfect ? (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                        Seçeneksiz Tam İsabet! Tüm doğru ilaçları hafızandan yazdın.
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-5 h-5 text-amber-600" />
                        Doğru: {seTypedEvaluation.matchedExpected.length}/{activeChallenge.acceptedDrugIds.length} • Eksik:{' '}
                        {seTypedEvaluation.missingExpected.length} • Yanlış/Fazla:{' '}
                        {seTypedEvaluation.wrongKnownDrugs.length + seTypedEvaluation.unrecognizedTokens.length}
                      </>
                    )}
                  </div>
                  {seTypedEvaluation.wrongKnownDrugs.length > 0 && (
                    <div className="mt-2 text-xs text-rose-800">
                      <strong>Yanlış eklenenler:</strong>{' '}
                      {seTypedEvaluation.wrongKnownDrugs.map((w) => w.drug.name).join(', ')}
                    </div>
                  )}
                  {seTypedEvaluation.unrecognizedTokens.length > 0 && (
                    <div className="mt-1 text-xs text-rose-800">
                      <strong>Tanınmayanlar:</strong>{' '}
                      {seTypedEvaluation.unrecognizedTokens.join(', ')}
                    </div>
                  )}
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
              )}

              <button
                type="button"
                onClick={handleNextChallenge}
                className="w-full py-3 rounded-xl bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-700 transition-colors"
              >
                Sonraki Yan Etki Sorusuna Geç →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
