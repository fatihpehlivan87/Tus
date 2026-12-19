import {
  DimensionProgress,
  DrugProgress,
  GroupId,
  MasteryDimension,
  MemoryChoice,
  MemoryRating,
  UserState,
} from '../types/pharmacology';

export const STORAGE_KEY = 'farmakohafiza_tus_v1_state';
export const CURRENT_SCHEMA_VERSION = 3;

// Spaced repetition intervals in milliseconds for mastery levels 0..5
export const INTERVALS_MS = [
  0,
  4 * 60 * 60 * 1000, // Level 1: 4 hours
  24 * 60 * 60 * 1000, // Level 2: 1 day
  3 * 24 * 60 * 60 * 1000, // Level 3: 3 days (Verified Mastery threshold)
  7 * 24 * 60 * 60 * 1000, // Level 4: 7 days
  14 * 24 * 60 * 60 * 1000, // Level 5: 14 days
];

export function getLocalDayKey(timestamp: number): string {
  const d = new Date(timestamp);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createEmptyDimension(): DimensionProgress {
  return {
    level: 0,
    correctCount: 0,
    wrongCount: 0,
    nextReviewAt: 0,
    lastReviewedAt: null,
    lastLevelUpDay: null,
    uncuedSuccessDays: [],
    uncuedMasteryVerified: false,
    legacyLevel: null,
  };
}

export function createEmptyDrugProgress(): DrugProgress {
  return {
    group: createEmptyDimension(),
    mechanism: createEmptyDimension(),
    sideEffect: createEmptyDimension(),
  };
}

export function createDefaultUserState(): UserState {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    progress: {},
    notes: {},
    ratings: {},
    customMnemonics: {},
    memoryPreference: {},
    groupMemoryPreference: {},
    groupRecall: {},
    mechanismRecall: {},
    mistakes: [],
  };
}

export function isDimensionMastered(dim: DimensionProgress): boolean {
  return dim.level >= 3 && Boolean(dim.uncuedMasteryVerified);
}

export function isDimensionLegacyPending(dim: DimensionProgress): boolean {
  return Boolean(dim.legacyLevel && dim.legacyLevel >= 3 && !dim.uncuedMasteryVerified);
}

function migrateDimension(
  rawDim: Partial<DimensionProgress> | undefined,
  isLegacySchema: boolean,
  now: number
): DimensionProgress {
  const base = createEmptyDimension();
  if (!rawDim || typeof rawDim !== 'object') return base;

  const rawLevel =
    typeof rawDim.level === 'number' && Number.isFinite(rawDim.level)
      ? Math.max(0, Math.min(5, Math.floor(rawDim.level)))
      : 0;
  const correctCount =
    typeof rawDim.correctCount === 'number' && rawDim.correctCount >= 0
      ? Math.floor(rawDim.correctCount)
      : 0;
  const wrongCount =
    typeof rawDim.wrongCount === 'number' && rawDim.wrongCount >= 0
      ? Math.floor(rawDim.wrongCount)
      : 0;
  const lastReviewedAt =
    typeof rawDim.lastReviewedAt === 'number' ? rawDim.lastReviewedAt : null;
  const rawNextReviewAt =
    typeof rawDim.nextReviewAt === 'number' ? rawDim.nextReviewAt : 0;

  if (isLegacySchema) {
    // V1.0 -> V1.1 honest migration:
    // Preserve user's past effort, but do NOT claim unverified level 3+ as uncued verified mastery.
    // Place legacy level 3+ at level 2 with legacyLevel preserved, ready for 1 uncued verification pass.
    const wasHighLegacy = rawLevel >= 3;
    return {
      level: wasHighLegacy ? 2 : rawLevel,
      correctCount,
      wrongCount,
      nextReviewAt: wasHighLegacy ? Math.min(rawNextReviewAt || now, now) : rawNextReviewAt,
      lastReviewedAt,
      lastLevelUpDay: lastReviewedAt ? getLocalDayKey(lastReviewedAt) : null,
      uncuedSuccessDays: [],
      uncuedMasteryVerified: false,
      legacyLevel: wasHighLegacy ? rawLevel : null,
    };
  }

  const uncuedDays = Array.isArray(rawDim.uncuedSuccessDays)
    ? rawDim.uncuedSuccessDays.filter((x): x is string => typeof x === 'string')
    : [];

  return {
    level: rawLevel,
    correctCount,
    wrongCount,
    nextReviewAt: rawNextReviewAt,
    lastReviewedAt,
    lastLevelUpDay:
      typeof rawDim.lastLevelUpDay === 'string'
        ? rawDim.lastLevelUpDay
        : lastReviewedAt
        ? getLocalDayKey(lastReviewedAt)
        : null,
    uncuedSuccessDays: uncuedDays,
    uncuedMasteryVerified: Boolean(rawDim.uncuedMasteryVerified) && rawLevel >= 3,
    legacyLevel:
      typeof rawDim.legacyLevel === 'number' ? rawDim.legacyLevel : null,
  };
}

export function migrateUserState(
  raw: unknown,
  now: number = Date.now()
): UserState {
  if (!raw || typeof raw !== 'object') {
    return createDefaultUserState();
  }
  const parsed = raw as Partial<UserState>;
  // IMPORTANT: Only V1.0 records (missing schemaVersion or < 2) need legacy uncued-mastery migration!
  // V1.1 / V1.1.1 (schemaVersion === 2) verified progress MUST be preserved 100% intact into V1.2 (schemaVersion === 3).
  const isLegacyV1Schema =
    typeof parsed.schemaVersion !== 'number' || parsed.schemaVersion < 2;

  const migratedProgress: Record<string, DrugProgress> = {};
  if (parsed.progress && typeof parsed.progress === 'object') {
    for (const [drugId, drugProg] of Object.entries(parsed.progress)) {
      if (!drugProg || typeof drugProg !== 'object') continue;
      migratedProgress[drugId] = {
        group: migrateDimension(drugProg.group, isLegacyV1Schema, now),
        mechanism: migrateDimension(drugProg.mechanism, isLegacyV1Schema, now),
        sideEffect: migrateDimension(drugProg.sideEffect, isLegacyV1Schema, now),
      };
    }
  }

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    progress: migratedProgress,
    notes: parsed.notes && typeof parsed.notes === 'object' ? { ...parsed.notes } : {},
    ratings:
      parsed.ratings && typeof parsed.ratings === 'object'
        ? { ...parsed.ratings }
        : {},
    customMnemonics:
      parsed.customMnemonics && typeof parsed.customMnemonics === 'object'
        ? { ...parsed.customMnemonics }
        : {},
    memoryPreference:
      parsed.memoryPreference && typeof parsed.memoryPreference === 'object'
        ? { ...parsed.memoryPreference }
        : {},
    groupMemoryPreference:
      parsed.groupMemoryPreference && typeof parsed.groupMemoryPreference === 'object'
        ? { ...parsed.groupMemoryPreference }
        : {},
    groupRecall:
      parsed.groupRecall && typeof parsed.groupRecall === 'object'
        ? { ...parsed.groupRecall }
        : {},
    mechanismRecall:
      parsed.mechanismRecall && typeof parsed.mechanismRecall === 'object'
        ? { ...parsed.mechanismRecall }
        : {},
    mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
  };
}

export function loadUserState(now: number = Date.now()): UserState {
  if (typeof window === 'undefined') return createDefaultUserState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultUserState();
    const parsed = JSON.parse(raw);
    return migrateUserState(parsed, now);
  } catch {
    return createDefaultUserState();
  }
}

export function saveUserState(state: UserState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...state, schemaVersion: CURRENT_SCHEMA_VERSION })
    );
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getDrugProgress(state: UserState, drugId: string): DrugProgress {
  return state.progress[drugId] ?? createEmptyDrugProgress();
}

export interface ReviewOutcomeMeta {
  advanced: boolean;
  maintainedMaxMastery: boolean;
  blockedBySameDayOrEarly: boolean;
  cappedByCue: boolean;
  verifiedFromLegacy: boolean;
}

export function evaluateReviewResult(
  state: UserState,
  drugId: string,
  dimension: MasteryDimension,
  remembered: boolean,
  cueLevel: 'none' | 'minimal' | 'full',
  now: number = Date.now()
): { nextState: UserState; meta: ReviewOutcomeMeta } {
  const currentDrug = getDrugProgress(state, drugId);
  const dim = currentDrug[dimension];
  const today = getLocalDayKey(now);

  // Cue ceiling:
  // - full cue: max level 1
  // - minimal cue: max level 2
  // - none (uncued): max level 5 (ONLY uncued can reach verified mastery level 3+)
  const maxLevelForCue = cueLevel === 'none' ? 5 : cueLevel === 'minimal' ? 2 : 1;

  const prevUncuedDays = dim.uncuedSuccessDays ?? [];
  const nextUncuedDays =
    remembered && cueLevel === 'none' && !prevUncuedDays.includes(today)
      ? [...prevUncuedDays, today]
      : prevUncuedDays;

  let nextLevel = dim.level;
  let nextReviewAt = dim.nextReviewAt;
  let lastLevelUpDay = dim.lastLevelUpDay ?? null;
  let uncuedMasteryVerified = Boolean(dim.uncuedMasteryVerified);
  let legacyLevel = dim.legacyLevel ?? null;

  const meta: ReviewOutcomeMeta = {
    advanced: false,
    maintainedMaxMastery: false,
    blockedBySameDayOrEarly: false,
    cappedByCue: false,
    verifiedFromLegacy: false,
  };

  if (remembered) {
    const isDue = dim.nextReviewAt === 0 || now >= dim.nextReviewAt;

    if (dim.level >= maxLevelForCue) {
      // NEVER demote a higher-level card just because the student practiced with cues!
      nextLevel = dim.level;

      if (dim.level === 5 && cueLevel === 'none') {
        // Max mastery (5/5) uncued review:
        // When due, reschedule 14 days forward so mastered cards leave the due queue!
        // When reviewed early before due, count as extra practice without prematurely pushing nextReviewAt.
        if (isDue) {
          nextReviewAt = now + INTERVALS_MS[5];
          meta.maintainedMaxMastery = true;
        } else {
          meta.blockedBySameDayOrEarly = true;
        }
      } else {
        if (dim.level < 5 && cueLevel !== 'none') {
          meta.cappedByCue = true;
        }
        // If at the cue cap itself (e.g. level 1 with full cue, or level 2 with minimal cue) and due,
        // reschedule for that level's interval so the due queue doesn't stall;
        // if strictly above the cue cap (e.g. level 4 practiced with full cue), do NOT postpone a due uncued test!
        if (nextReviewAt === 0 || (dim.level === maxLevelForCue && isDue)) {
          nextReviewAt = now + INTERVALS_MS[nextLevel];
        }
      }
    } else if (dim.level === 0) {
      // First successful recall moves 0 -> 1
      nextLevel = 1;
      lastLevelUpDay = today;
      nextReviewAt = now + INTERVALS_MS[1];
      meta.advanced = true;
    } else if (
      isDimensionLegacyPending(dim) &&
      dim.level === 2 &&
      cueLevel === 'none'
    ) {
      // One uncued verification pass honors migrated V1.0 effort and verifies Level 3 mastery!
      nextLevel = 3;
      lastLevelUpDay = today;
      uncuedMasteryVerified = true;
      legacyLevel = null;
      nextReviewAt = now + INTERVALS_MS[3];
      meta.advanced = true;
      meta.verifiedFromLegacy = true;
    } else {
      const isDifferentDay = lastLevelUpDay !== today;

      // Level 1 -> 2 requires either due interval (>= 4h) OR a different calendar day.
      // Level 2 -> 3+ (Mastery!) strictly requires BOTH due interval AND a different calendar day (AND cueLevel === 'none').
      const canLevelUp =
        dim.level === 1 ? isDue || isDifferentDay : isDue && isDifferentDay;

      if (canLevelUp) {
        nextLevel = Math.min(maxLevelForCue, dim.level + 1);
        lastLevelUpDay = today;
        nextReviewAt = now + INTERVALS_MS[nextLevel];
        meta.advanced = true;
        if (nextLevel >= 3 && cueLevel === 'none') {
          uncuedMasteryVerified = true;
          legacyLevel = null;
        }
      } else {
        // Extra practice within the same session/before due: counts as practice, no level inflation!
        nextLevel = dim.level;
        meta.blockedBySameDayOrEarly = true;
      }
    }
  } else {
    nextLevel = Math.max(0, dim.level - 1);
    if (nextLevel < 3) {
      uncuedMasteryVerified = false;
    }
    nextReviewAt = now + 10 * 60 * 1000; // Review mistakes again in 10 minutes
  }

  const updatedDim: DimensionProgress = {
    level: nextLevel,
    correctCount: dim.correctCount + (remembered ? 1 : 0),
    wrongCount: dim.wrongCount + (remembered ? 0 : 1),
    nextReviewAt,
    lastReviewedAt: now,
    lastLevelUpDay,
    uncuedSuccessDays: nextUncuedDays,
    uncuedMasteryVerified,
    legacyLevel,
  };

  let updatedMistakes = state.mistakes.filter(
    (m) => !(m.drugId === drugId && m.dimension === dimension)
  );
  if (!remembered) {
    updatedMistakes = [{ drugId, dimension, timestamp: now }, ...updatedMistakes];
  }

  return {
    nextState: {
      ...state,
      schemaVersion: CURRENT_SCHEMA_VERSION,
      progress: {
        ...state.progress,
        [drugId]: {
          ...currentDrug,
          [dimension]: updatedDim,
        },
      },
      mistakes: updatedMistakes,
    },
    meta,
  };
}

export function recordReviewResult(
  state: UserState,
  drugId: string,
  dimension: MasteryDimension,
  remembered: boolean,
  cueLevel: 'none' | 'minimal' | 'full',
  now: number = Date.now()
): UserState {
  return evaluateReviewResult(state, drugId, dimension, remembered, cueLevel, now)
    .nextState;
}

export function updatePersonalNote(
  state: UserState,
  drugId: string,
  note: string
): UserState {
  return {
    ...state,
    notes: {
      ...state.notes,
      [drugId]: note,
    },
  };
}

export function updateMemoryRating(
  state: UserState,
  drugId: string,
  rating: MemoryRating
): UserState {
  return {
    ...state,
    ratings: {
      ...state.ratings,
      [drugId]: rating,
    },
  };
}

export function updateCustomMnemonic(
  state: UserState,
  drugId: string,
  mnemonic: string
): UserState {
  return {
    ...state,
    customMnemonics: {
      ...(state.customMnemonics ?? {}),
      [drugId]: mnemonic,
    },
  };
}

export function updateMemoryPreference(
  state: UserState,
  drugId: string,
  choice: MemoryChoice
): UserState {
  return {
    ...state,
    memoryPreference: {
      ...(state.memoryPreference ?? {}),
      [drugId]: choice,
    },
  };
}

export function updateGroupMemoryPreference(
  state: UserState,
  groupId: GroupId,
  choice: 'primary' | 'alternative'
): UserState {
  return {
    ...state,
    groupMemoryPreference: {
      ...(state.groupMemoryPreference ?? {}),
      [groupId]: choice,
    },
  };
}

export function recordMechanismRecallResult(
  state: UserState,
  challengeId: string,
  isCorrect: boolean,
  now: number = Date.now()
): UserState {
  const prev = state.mechanismRecall?.[challengeId];
  return {
    ...state,
    mechanismRecall: {
      ...(state.mechanismRecall ?? {}),
      [challengeId]: {
        attempts: (prev?.attempts ?? 0) + 1,
        correctCount: (prev?.correctCount ?? 0) + (isCorrect ? 1 : 0),
        lastAttemptAt: now,
      },
    },
  };
}

export function recordGroupRecallResult(
  state: UserState,
  groupId: GroupId | 'CLASS_I',
  scorePct: number,
  isPerfect: boolean,
  now: number = Date.now()
): UserState {
  const prev = state.groupRecall?.[groupId];
  return {
    ...state,
    groupRecall: {
      ...(state.groupRecall ?? {}),
      [groupId]: {
        attempts: (prev?.attempts ?? 0) + 1,
        perfectCount: (prev?.perfectCount ?? 0) + (isPerfect ? 1 : 0),
        lastScorePct: scorePct,
        lastAttemptAt: now,
      },
    },
  };
}

export function getDueReviewCount(
  state: UserState,
  drugIds: string[],
  now: number = Date.now()
): number {
  let due = 0;
  for (const id of drugIds) {
    const p = state.progress[id];
    if (!p) continue;
    for (const dim of ['group', 'mechanism', 'sideEffect'] as MasteryDimension[]) {
      if (p[dim].lastReviewedAt !== null && p[dim].nextReviewAt <= now) {
        due += 1;
      }
    }
  }
  return due;
}

export function getMasteryStats(
  state: UserState,
  drugIds: string[],
  now: number = Date.now()
) {
  let groupMastered = 0;
  let mechMastered = 0;
  let seMastered = 0;
  let legacyPendingCount = 0;

  for (const id of drugIds) {
    const p = getDrugProgress(state, id);
    if (isDimensionMastered(p.group)) groupMastered += 1;
    if (isDimensionMastered(p.mechanism)) mechMastered += 1;
    if (isDimensionMastered(p.sideEffect)) seMastered += 1;
    if (isDimensionLegacyPending(p.group)) legacyPendingCount += 1;
    if (isDimensionLegacyPending(p.mechanism)) legacyPendingCount += 1;
    if (isDimensionLegacyPending(p.sideEffect)) legacyPendingCount += 1;
  }

  return {
    total: drugIds.length,
    groupMastered,
    mechMastered,
    seMastered,
    legacyPendingCount,
    dueCount: getDueReviewCount(state, drugIds, now),
    mistakeCount: state.mistakes.length,
  };
}
