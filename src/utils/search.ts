import { Drug, DrugGroup } from '../types/pharmacology';

export interface SearchResult {
  drug: Drug;
  group: DrugGroup;
  matchedFields: string[];
  score: number;
}

export function normalizeTurkish(input: string): string {
  return input
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/İ/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/⁺/g, '+')
    .replace(/²/g, '2')
    .replace(/₁/g, '1')
    .replace(/₂/g, '2')
    .trim();
}

function normalizeSearchText(input: string): string {
  return normalizeTurkish(input)
    .replace(/β/g, 'beta')
    .replace(/α/g, 'alfa')
    .replace(/[—–,;()]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function expandIndexedText(input: string): string {
  let text = normalizeSearchText(input);
  if (text.includes('na+')) text += ' sodyum';
  if (text.includes('k+')) text += ' potasyum';
  if (text.includes('ca2+')) text += ' kalsiyum';
  return text;
}

function getTokenVariants(token: string): string[] {
  const variants = new Set<string>([token]);
  if (token.length >= 6 && (token.endsWith('leri') || token.endsWith('lari'))) {
    variants.add(token.slice(0, -4));
  } else if (token.length >= 5 && (token.endsWith('ler') || token.endsWith('lar'))) {
    variants.add(token.slice(0, -3));
  } else if (token.length >= 6 && token.endsWith('blokeri')) {
    variants.add(token.slice(0, -1));
  }
  return Array.from(variants);
}

interface ParsedGroupIntent {
  groupIds: Set<string>;
  remainingQuery: string;
}

function extractGroupIntent(normalizedQuery: string): ParsedGroupIntent {
  const groupIds = new Set<string>();
  let remaining = normalizedQuery;

  const patterns: { regex: RegExp; ids: string[] }[] = [
    { regex: /\b(?:(?:sinif|sinifi|class|grup|grubu)\s+)?(?:1\s*a|i\s*a)\b/g, ids: ['IA'] },
    { regex: /\b(?:(?:sinif|sinifi|class|grup|grubu)\s+)?(?:1\s*b|i\s*b)\b/g, ids: ['IB'] },
    { regex: /\b(?:(?:sinif|sinifi|class|grup|grubu)\s+)?(?:1\s*c|i\s*c)\b/g, ids: ['IC'] },
    { regex: /\b(?:sinif|sinifi|class|grup|grubu)\s+(?:1|i)\b/g, ids: ['IA', 'IB', 'IC'] },
    { regex: /\b(?:sinif|sinifi|class|grup|grubu)\s+(?:2|ii)\b/g, ids: ['II'] },
    { regex: /\b(?:sinif|sinifi|class|grup|grubu)\s+(?:3|iii)\b/g, ids: ['III'] },
    { regex: /\b(?:sinif|sinifi|class|grup|grubu)\s+(?:4|iv)\b/g, ids: ['IV'] },
    { regex: /\b(?:siniflandirma\s+disi|sinif\s+disi|non\s*-?\s*vw)\b/g, ids: ['NON_VW'] },
    { regex: /\biii\b/g, ids: ['III'] },
    { regex: /\bii\b/g, ids: ['II'] },
  ];

  for (const { regex, ids } of patterns) {
    if (regex.test(remaining)) {
      ids.forEach((id) => groupIds.add(id));
      remaining = remaining.replace(regex, ' ');
    }
  }

  return {
    groupIds,
    remainingQuery: remaining.replace(/\s+/g, ' ').trim(),
  };
}

export function searchDrugs(
  query: string,
  drugs: Drug[],
  groups: DrugGroup[],
  groupFilter: string = 'ALL'
): SearchResult[] {
  const groupMap = new Map(groups.map((g) => [g.id, g]));
  const normalizedQuery = normalizeSearchText(query);

  const filteredByGroup =
    groupFilter === 'ALL'
      ? drugs
      : groupFilter === 'CLASS_I'
      ? drugs.filter((d) => d.groupId === 'IA' || d.groupId === 'IB' || d.groupId === 'IC')
      : drugs.filter((d) => d.groupId === groupFilter);

  if (!normalizedQuery) {
    return filteredByGroup.map((drug) => ({
      drug,
      group: groupMap.get(drug.groupId)!,
      matchedFields: [],
      score: 1,
    }));
  }

  const { groupIds: intentGroupIds, remainingQuery } = extractGroupIntent(normalizedQuery);
  const candidateDrugs =
    intentGroupIds.size > 0
      ? filteredByGroup.filter((d) => intentGroupIds.has(d.groupId))
      : filteredByGroup;

  const tokens = remainingQuery.split(/\s+/).filter(Boolean);
  const results: SearchResult[] = [];

  for (const drug of candidateDrugs) {
    const group = groupMap.get(drug.groupId)!;
    const matchedFields = new Set<string>();
    let score = 0;

    if (intentGroupIds.size > 0) {
      matchedFields.add('Grup');
      score += 12;
    }

    const checks: { label: string; text: string; weight: number }[] = [
      { label: 'İlaç Adı', text: `${drug.name} ${drug.englishName}`, weight: 10 },
      { label: 'Hece / Kök', text: `${drug.syllables.join(' ')} ${drug.realStem?.stem ?? ''} ${drug.realStem?.meaning ?? ''}`, weight: 8 },
      {
        label: 'Grup',
        text: `${group.id} ${group.shortName} ${group.name} ${group.stationName} ${group.targetChannel} ${group.coreRule} ${drug.classificationBadge} ${group.groupMemoryScene.title} ${group.holisticMemory.shortStory} ${group.holisticMemory.groupAnchor}`,
        weight: 7,
      },
      {
        label: 'Hafıza Bağlantısı',
        text: `${drug.phoneticHook.cue} ${drug.phoneticHook.explanation} ${drug.alternativeMemory ?? ''} ${
          group.holisticMemory.wordMappings.find((w) => w.drugId === drug.id)?.storyPhrase ?? ''
        } ${
          group.holisticMemory.wordMappings.find((w) => w.drugId === drug.id)?.phoneticBridge ?? ''
        }`,
        weight: 6,
      },
      { label: 'Yan Etki', text: drug.keySideEffects[0] ?? '', weight: 6 },
      { label: 'Yan Etki', text: drug.keySideEffects.join(' '), weight: 6 },
      { label: 'Mekanizma', text: `${drug.mechanisms.join(' ')} ${drug.derivableFromMechanism.join(' ')} ${drug.ekgSummary}`, weight: 5 },
      { label: 'Endikasyon / Tuzak', text: `${drug.indications.join(' ')} ${drug.contraindications.join(' ')} ${drug.tusTrap} ${drug.mustMemorize.join(' ')}`, weight: 4 },
      { label: 'Grup', text: 'antiaritmik antiaritmikler ilac ilaclar ajan ajanlar', weight: 1 },
    ];

    const normalizedChecks = checks.map((c) => ({
      ...c,
      normalizedText: expandIndexedText(c.text),
    }));

    const allTokensMatch = tokens.every((token) => {
      const variants = getTokenVariants(token);
      let tokenFound = false;
      for (const check of normalizedChecks) {
        if (variants.some((v) => check.normalizedText.includes(v))) {
          tokenFound = true;
          matchedFields.add(check.label);
          score += check.weight;
        }
      }
      return tokenFound;
    });

    if (allTokensMatch) {
      results.push({
        drug,
        group,
        matchedFields: Array.from(matchedFields),
        score,
      });
    }
  }

  return results.sort((a, b) => b.score - a.score || a.drug.name.localeCompare(b.drug.name, 'tr'));
}
