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

export function searchDrugs(
  query: string,
  drugs: Drug[],
  groups: DrugGroup[],
  groupFilter: string = 'ALL'
): SearchResult[] {
  const groupMap = new Map(groups.map((g) => [g.id, g]));
  const normalizedQuery = normalizeTurkish(query);

  const filteredByGroup =
    groupFilter === 'ALL'
      ? drugs
      : drugs.filter((d) => d.groupId === groupFilter);

  if (!normalizedQuery) {
    return filteredByGroup.map((drug) => ({
      drug,
      group: groupMap.get(drug.groupId)!,
      matchedFields: [],
      score: 1,
    }));
  }

  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
  const results: SearchResult[] = [];

  for (const drug of filteredByGroup) {
    const group = groupMap.get(drug.groupId)!;
    const matchedFields = new Set<string>();
    let score = 0;

    const checks: { label: string; text: string; weight: number }[] = [
      { label: 'İlaç Adı', text: `${drug.name} ${drug.englishName}`, weight: 10 },
      { label: 'Hece / Kök', text: `${drug.syllables.join(' ')} ${drug.realStem?.stem ?? ''} ${drug.realStem?.meaning ?? ''}`, weight: 8 },
      { label: 'Grup', text: `${group.id} ${group.shortName} ${group.name} ${drug.classificationBadge} ${group.groupMemoryScene.title}`, weight: 7 },
      { label: 'Hafıza Bağlantısı', text: `${drug.phoneticHook.cue} ${drug.phoneticHook.explanation} ${drug.alternativeMemory ?? ''}`, weight: 6 },
      { label: 'Yan Etki', text: drug.keySideEffects[0] ?? '', weight: 6 },
      { label: 'Yan Etki', text: drug.keySideEffects.join(' '), weight: 6 },
      { label: 'Mekanizma', text: `${drug.mechanisms.join(' ')} ${drug.derivableFromMechanism.join(' ')} ${drug.ekgSummary}`, weight: 5 },
      { label: 'Endikasyon / Tuzak', text: `${drug.indications.join(' ')} ${drug.contraindications.join(' ')} ${drug.tusTrap} ${drug.mustMemorize.join(' ')}`, weight: 4 },
    ];

    const allTokensMatch = tokens.every((token) => {
      let tokenFound = false;
      for (const check of checks) {
        if (normalizeTurkish(check.text).includes(token)) {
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
