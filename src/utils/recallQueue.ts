import {
  Drug,
  MasteryDimension,
  UserState,
} from '../types/pharmacology';
import { getDrugProgress, isDimensionLegacyPending } from './storage';

export type QueueMode = 'all' | 'due' | 'mistakes' | 'interleaved';

export interface SessionCard {
  drugId: string;
  dimension: MasteryDimension;
}

const ALL_DIMENSIONS: MasteryDimension[] = ['group', 'mechanism', 'sideEffect'];

/**
 * Builds a stable, non-skipping snapshot of cards for an active recall session.
 * In 'interleaved' mode, mixes different drug groups and all 3 dimensions
 * while prioritizing weak, due, mistake, and legacy-pending items.
 */
export function buildSessionDeck(
  drugs: Drug[],
  userState: UserState,
  queueMode: QueueMode,
  dimension: MasteryDimension,
  now: number = Date.now(),
  maxInterleavedCards: number = 15
): SessionCard[] {
  const drugMap = new Map(drugs.map((d) => [d.id, d]));

  if (queueMode === 'mistakes') {
    const mistakeIds = Array.from(
      new Set(
        userState.mistakes
          .filter((m) => m.dimension === dimension)
          .map((m) => m.drugId)
      )
    );
    return mistakeIds
      .filter((id) => drugMap.has(id))
      .map((drugId) => ({ drugId, dimension }));
  }

  if (queueMode === 'due') {
    return drugs
      .filter((d) => {
        const p = getDrugProgress(userState, d.id)[dimension];
        return (
          (p.lastReviewedAt !== null && p.nextReviewAt <= now) ||
          isDimensionLegacyPending(p)
        );
      })
      .sort((a, b) => {
        const pa = getDrugProgress(userState, a.id)[dimension];
        const pb = getDrugProgress(userState, b.id)[dimension];
        return pa.level - pb.level || pa.nextReviewAt - pb.nextReviewAt;
      })
      .map((d) => ({ drugId: d.id, dimension }));
  }

  if (queueMode === 'interleaved') {
    // Score every (drug, dimension) candidate by urgency
    const mistakeSet = new Set(
      userState.mistakes.map((m) => `${m.drugId}::${m.dimension}`)
    );

    interface Candidate {
      drugId: string;
      groupId: string;
      dimension: MasteryDimension;
      priority: number;
    }

    const candidates: Candidate[] = [];
    for (const d of drugs) {
      const prog = getDrugProgress(userState, d.id);
      for (const dim of ALL_DIMENSIONS) {
        const dp = prog[dim];
        let priority = (5 - dp.level) * 10;
        if (mistakeSet.has(`${d.id}::${dim}`)) priority += 40;
        if (dp.lastReviewedAt !== null && dp.nextReviewAt <= now) priority += 30;
        if (isDimensionLegacyPending(dp)) priority += 25;
        if (dp.lastReviewedAt === null) priority += 12;
        candidates.push({
          drugId: d.id,
          groupId: d.groupId,
          dimension: dim,
          priority,
        });
      }
    }

    // Sort highest priority first, tie-breaking deterministically across dimensions & groups
    candidates.sort((a, b) => {
      if (b.priority !== a.priority) return b.priority - a.priority;
      if (a.dimension !== b.dimension) return a.dimension.localeCompare(b.dimension);
      return a.drugId.localeCompare(b.drugId);
    });

    // Greedily pick cards maximizing group + dimension alternation (true interleaving!)
    const selected: SessionCard[] = [];
    const usedDrugs = new Set<string>();
    const remaining = [...candidates];
    let lastGroup: string | null = null;
    let lastDim: MasteryDimension | null = null;

    while (selected.length < maxInterleavedCards && remaining.length > 0) {
      const targetDim = ALL_DIMENSIONS[selected.length % ALL_DIMENSIONS.length];
      // Prefer balanced 3-dimension cycle + different group + unused drug in this session
      let pickIdx = remaining.findIndex(
        (c) =>
          !usedDrugs.has(c.drugId) &&
          c.groupId !== lastGroup &&
          c.dimension === targetDim
      );
      if (pickIdx === -1) {
        pickIdx = remaining.findIndex(
          (c) =>
            !usedDrugs.has(c.drugId) &&
            c.groupId !== lastGroup &&
            c.dimension !== lastDim
        );
      }
      if (pickIdx === -1) {
        pickIdx = remaining.findIndex(
          (c) => !usedDrugs.has(c.drugId) && c.groupId !== lastGroup
        );
      }
      if (pickIdx === -1) {
        pickIdx = remaining.findIndex((c) => !usedDrugs.has(c.drugId));
      }
      if (pickIdx === -1) {
        pickIdx = remaining.findIndex(
          (c) => c.groupId !== lastGroup && c.dimension !== lastDim
        );
      }
      if (pickIdx === -1) pickIdx = 0;

      const [picked] = remaining.splice(pickIdx, 1);
      selected.push({ drugId: picked.drugId, dimension: picked.dimension });
      usedDrugs.add(picked.drugId);
      lastGroup = picked.groupId;
      lastDim = picked.dimension;
    }

    return selected;
  }

  // Default 'all': weakest mastery first, stable snapshot
  return [...drugs]
    .sort((a, b) => {
      const pa = getDrugProgress(userState, a.id)[dimension];
      const pb = getDrugProgress(userState, b.id)[dimension];
      return pa.level - pb.level || a.name.localeCompare(b.name, 'tr');
    })
    .map((d) => ({ drugId: d.id, dimension }));
}
