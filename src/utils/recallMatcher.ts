import { Drug, GroupId } from '../types/pharmacology';
import { normalizeTurkish } from './search';

export interface MatchedDrugEntry {
  drug: Drug;
  inputToken: string;
  matchType: 'exact' | 'typo';
}

export interface WrongKnownDrugEntry {
  drug: Drug;
  inputToken: string;
  actualGroupId: GroupId;
}

export interface FreeRecallEvaluation {
  matchedExpected: MatchedDrugEntry[];
  missingExpected: Drug[];
  wrongKnownDrugs: WrongKnownDrugEntry[];
  unrecognizedTokens: string[];
  scorePct: number;
  isPerfect: boolean;
}

const EXTRA_ALIASES: Record<string, string[]> = {
  'magnesium-sulfate': [
    'mgso4',
    'mg',
    'magnezyum',
    'magnesium',
    'magnezyum sulfat',
    'magnesium sulfate',
  ],
  quinidine: ['kinidin', 'quinidine', 'kininidin'],
  procainamide: ['prokainamid', 'procainamide', 'prokainamide'],
  disopyramide: ['disopiramid', 'disopyramide', 'dizopiramid'],
  lidocaine: ['lidokain', 'lidocaine', 'lignokain', 'lignocaine'],
  mexiletine: ['meksiletin', 'mexiletine'],
  flecainide: ['flekainid', 'flecainide', 'flekainide'],
  propafenone: ['propafenon', 'propafenone'],
  propranolol: ['propranolol'],
  metoprolol: ['metoprolol'],
  esmolol: ['esmolol'],
  amiodarone: ['amiodaron', 'amiodarone', 'amiyodaron'],
  dronedarone: ['dronedaron', 'dronedarone'],
  sotalol: ['sotalol'],
  ibutilide: ['ibutilid', 'ibutilide'],
  dofetilide: ['dofetilid', 'dofetilide'],
  verapamil: ['verapamil'],
  diltiazem: ['diltiazem'],
  adenosine: ['adenozin', 'adenosine'],
  digoxin: ['digoksin', 'digoxin'],
  atropine: ['atropin', 'atropine'],
};

function cleanToken(raw: string): string {
  return normalizeTurkish(raw)
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const prev = new Array<number>(b.length + 1);
  const curr = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j += 1) prev[j] = j;

  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + cost
      );
    }
    for (let j = 0; j <= b.length; j += 1) prev[j] = curr[j];
  }
  return prev[b.length];
}

function getDrugAliases(drug: Drug): string[] {
  const set = new Set<string>();
  set.add(cleanToken(drug.name));
  set.add(cleanToken(drug.englishName));
  // Strip parenthetical content e.g. "Magnesium Sulfate (MgSO4)" -> "magnesium sulfate"
  const strippedEn = cleanToken(drug.englishName.replace(/\(.*?\)/g, ' '));
  if (strippedEn) set.add(strippedEn);

  for (const alias of EXTRA_ALIASES[drug.id] ?? []) {
    set.add(cleanToken(alias));
  }
  return Array.from(set).filter(Boolean);
}

/**
 * Splits a free-text student answer into individual drug tokens,
 * preserving multi-word names like "magnezyum sulfat" or "magnesium sulfate".
 */
export function parseDrugAnswerTokens(rawInput: string): string[] {
  if (!rawInput.trim()) return [];

  // Normalize separators first (commas, newlines, semicolons, slashes, bullets, +, &, " ve ")
  let normalized = normalizeTurkish(rawInput)
    .replace(/mg\s*so\s*4/g, 'mgso4')
    .replace(/magnezyum\s+sulfat/g, 'magnezyum_sulfat')
    .replace(/magnesium\s+sulfate/g, 'magnesium_sulfate')
    .replace(/\bve\b/g, ',')
    .replace(/[;\n\r/•|&+]+/g, ',');

  const rawSegments = normalized
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const tokens: string[] = [];
  for (const seg of rawSegments) {
    // If user typed space-separated drug names without commas, split on whitespace too
    const parts = seg
      .split(/\s+/)
      .map((p) => p.replace(/_/g, ' '))
      .map(cleanToken)
      .filter((p) => p.length >= 2);
    tokens.push(...parts);
  }

  // Deduplicate while preserving order
  return Array.from(new Set(tokens));
}

function matchSingleToken(
  token: string,
  allDrugs: Drug[]
): { drug: Drug; matchType: 'exact' | 'typo' } | null {
  if (!token) return null;

  // Pass 1: Exact normalized alias match
  for (const drug of allDrugs) {
    const aliases = getDrugAliases(drug);
    if (aliases.includes(token)) {
      return { drug, matchType: 'exact' };
    }
  }

  // Pass 2: Bounded typo match with strict ambiguity guard
  if (token.length < 4) return null;

  const maxDist = token.length >= 8 ? 2 : 1;
  const scored: { drug: Drug; dist: number; aliasLen: number }[] = [];

  for (const drug of allDrugs) {
    const aliases = getDrugAliases(drug);
    let bestDist = Infinity;
    let bestLen = 0;
    for (const alias of aliases) {
      if (alias.length < 4) continue;
      // Guard against short prefix mismatches on very different lengths
      if (Math.abs(alias.length - token.length) > maxDist) continue;
      const dist = levenshtein(token, alias);
      if (dist < bestDist) {
        bestDist = dist;
        bestLen = alias.length;
      }
    }
    if (bestDist <= maxDist) {
      scored.push({ drug, dist: bestDist, aliasLen: bestLen });
    }
  }

  if (scored.length === 0) return null;
  scored.sort((a, b) => a.dist - b.dist || Math.abs(a.aliasLen - token.length) - Math.abs(b.aliasLen - token.length));

  // If two different drugs tie at the same edit distance, refuse ambiguous guess!
  if (scored.length > 1 && scored[0].dist === scored[1].dist) {
    return null;
  }

  return { drug: scored[0].drug, matchType: 'typo' };
}

export function evaluateFreeRecallAnswer(
  rawInput: string,
  expectedDrugIds: string[],
  allDrugs: Drug[]
): FreeRecallEvaluation {
  const expectedSet = new Set(expectedDrugIds);
  const tokens = parseDrugAnswerTokens(rawInput);

  const matchedById = new Map<string, MatchedDrugEntry>();
  const wrongById = new Map<string, WrongKnownDrugEntry>();
  const unrecognizedTokens: string[] = [];

  for (const token of tokens) {
    const match = matchSingleToken(token, allDrugs);
    if (!match) {
      unrecognizedTokens.push(token);
      continue;
    }
    if (expectedSet.has(match.drug.id)) {
      if (!matchedById.has(match.drug.id)) {
        matchedById.set(match.drug.id, {
          drug: match.drug,
          inputToken: token,
          matchType: match.matchType,
        });
      }
    } else if (!wrongById.has(match.drug.id)) {
      wrongById.set(match.drug.id, {
        drug: match.drug,
        inputToken: token,
        actualGroupId: match.drug.groupId,
      });
    }
  }

  const matchedExpected = Array.from(matchedById.values());
  const missingExpected = allDrugs.filter(
    (d) => expectedSet.has(d.id) && !matchedById.has(d.id)
  );
  const wrongKnownDrugs = Array.from(wrongById.values());

  const totalExpected = expectedDrugIds.length;
  const rawPct =
    totalExpected > 0
      ? Math.round((matchedExpected.length / totalExpected) * 100)
      : 0;
  const isPerfect =
    missingExpected.length === 0 &&
    wrongKnownDrugs.length === 0 &&
    unrecognizedTokens.length === 0 &&
    totalExpected > 0;

  return {
    matchedExpected,
    missingExpected,
    wrongKnownDrugs,
    unrecognizedTokens,
    scorePct: rawPct,
    isPerfect,
  };
}
