import {
  DimensionProgress,
  DrugProgress,
  MasteryDimension,
  MemoryRating,
  UserState,
} from '../types/pharmacology';

const STORAGE_KEY = 'farmakohafiza_tus_v1_state';

// Spaced repetition intervals in milliseconds for mastery levels 0..5
const INTERVALS_MS = [
  0,
  4 * 60 * 60 * 1000, // Level 1: 4 hours
  24 * 60 * 60 * 1000, // Level 2: 1 day
  3 * 24 * 60 * 60 * 1000, // Level 3: 3 days
  7 * 24 * 60 * 60 * 1000, // Level 4: 7 days
  14 * 24 * 60 * 60 * 1000, // Level 5: 14 days
];

export function createEmptyDimension(): DimensionProgress {
  return {
    level: 0,
    correctCount: 0,
    wrongCount: 0,
    nextReviewAt: 0,
    lastReviewedAt: null,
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
    progress: {},
    notes: {},
    ratings: {},
    mistakes: [],
  };
}

export function loadUserState(): UserState {
  if (typeof window === 'undefined') return createDefaultUserState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultUserState();
    const parsed = JSON.parse(raw) as Partial<UserState>;
    return {
      progress: parsed.progress ?? {},
      notes: parsed.notes ?? {},
      ratings: parsed.ratings ?? {},
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
    };
  } catch {
    return createDefaultUserState();
  }
}

export function saveUserState(state: UserState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getDrugProgress(state: UserState, drugId: string): DrugProgress {
  return state.progress[drugId] ?? createEmptyDrugProgress();
}

export function recordReviewResult(
  state: UserState,
  drugId: string,
  dimension: MasteryDimension,
  remembered: boolean,
  cueLevel: 'none' | 'minimal' | 'full',
  now: number = Date.now()
): UserState {
  const currentDrug = getDrugProgress(state, drugId);
  const dim = currentDrug[dimension];

  let nextLevel = dim.level;
  if (remembered) {
    // Only allow advancing to mastery (level 3+) when recalled without full cues
    const maxLevelForCue = cueLevel === 'none' ? 5 : cueLevel === 'minimal' ? 3 : 2;
    nextLevel = Math.min(maxLevelForCue, dim.level + 1);
  } else {
    nextLevel = Math.max(0, dim.level - 1);
  }

  const nextReviewAt = remembered
    ? now + INTERVALS_MS[nextLevel]
    : now + 10 * 60 * 1000; // Review mistakes again in 10 minutes

  const updatedDim: DimensionProgress = {
    level: nextLevel,
    correctCount: dim.correctCount + (remembered ? 1 : 0),
    wrongCount: dim.wrongCount + (remembered ? 0 : 1),
    nextReviewAt,
    lastReviewedAt: now,
  };

  let updatedMistakes = state.mistakes.filter(
    (m) => !(m.drugId === drugId && m.dimension === dimension)
  );
  if (!remembered) {
    updatedMistakes = [{ drugId, dimension, timestamp: now }, ...updatedMistakes];
  }

  return {
    ...state,
    progress: {
      ...state.progress,
      [drugId]: {
        ...currentDrug,
        [dimension]: updatedDim,
      },
    },
    mistakes: updatedMistakes,
  };
}

export function updatePersonalNote(state: UserState, drugId: string, note: string): UserState {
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

export function getDueReviewCount(state: UserState, drugIds: string[], now: number = Date.now()): number {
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
