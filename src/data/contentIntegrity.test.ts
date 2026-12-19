import { describe, expect, it } from 'vitest';
import { getActivePack } from './packRegistry';
import { searchDrugs } from '../utils/search';
import {
  createDefaultUserState,
  getDrugProgress,
  recordReviewResult,
  updateMemoryRating,
  updatePersonalNote,
} from '../utils/storage';

describe('FarmakoHafıza – Antiaritmikler V1.0 İçerik ve Mantık Doğrulaması', () => {
  const pack = getActivePack();

  it('kapsanan tüm Vaughan Williams sınıflarını ve sınıflandırma dışı ajanları içerir', () => {
    const groupIds = pack.groups.map((g) => g.id);
    expect(groupIds).toEqual(['IA', 'IB', 'IC', 'II', 'III', 'IV', 'NON_VW']);
    expect(pack.drugs.length).toBe(21);

    const nonVwIds = pack.drugs
      .filter((d) => d.groupId === 'NON_VW')
      .map((d) => d.id)
      .sort();
    expect(nonVwIds).toEqual(['adenosine', 'atropine', 'digoxin', 'magnesium-sulfate']);

    for (const d of pack.drugs.filter((x) => x.groupId === 'NON_VW')) {
      expect(d.classificationBadge).toContain('Sınıflandırma Dışı');
    }
  });

  it('her ilacın geçerli grup, kaynak referansı, mekanizma/ezber ayrımı ve hafıza bağlantısı vardır', () => {
    const validGroups = new Set(pack.groups.map((g) => g.id));
    const validRefs = new Set(pack.references.map((r) => r.id));

    for (const drug of pack.drugs) {
      expect(validGroups.has(drug.groupId)).toBe(true);
      expect(drug.referenceIds.length).toBeGreaterThan(0);
      for (const refId of drug.referenceIds) {
        expect(validRefs.has(refId)).toBe(true);
      }
      expect(drug.mechanisms.length).toBeGreaterThan(0);
      expect(drug.derivableFromMechanism.length).toBeGreaterThan(0);
      expect(drug.mustMemorize.length).toBeGreaterThan(0);
      expect(drug.keySideEffects.length).toBeGreaterThan(0);
      expect(drug.phoneticHook.cue.length).toBeGreaterThan(5);
      expect(drug.tusTrap.length).toBeGreaterThan(10);
    }
  });

  it('çoklu mekanizmalı ilaçlar (Amiodaron, Sotalol) tek mekanizmaya indirgenmemiştir', () => {
    const amio = pack.drugs.find((d) => d.id === 'amiodarone')!;
    const sotalol = pack.drugs.find((d) => d.id === 'sotalol')!;

    expect(amio.classificationBadge).toContain('I + II + III + IV');
    expect(sotalol.classificationBadge).toContain('Sınıf III + Sınıf II');
    expect(sotalol.realStem?.isException).toBe(true);
  });

  it('çoklu doğru cevaplı yan etki soruları tutarlıdır ve Amiodaron TdP istisnasını korur', () => {
    const drugIds = new Set(pack.drugs.map((d) => d.id));
    for (const challenge of pack.sideEffectChallenges) {
      expect(challenge.acceptedDrugIds.length).toBeGreaterThan(0);
      for (const id of challenge.acceptedDrugIds) {
        expect(drugIds.has(id)).toBe(true);
      }
    }
    const tdp = pack.sideEffectChallenges.find((c) => c.id === 'se-tdp')!;
    expect(tdp.isMultiAnswer).toBe(true);
    expect(tdp.acceptedDrugIds).toContain('sotalol');
    expect(tdp.acceptedDrugIds).toContain('quinidine');
    expect(tdp.acceptedDrugIds).not.toContain('amiodarone');

    const wpw = pack.sideEffectChallenges.find((c) => c.id === 'se-wpw-forbidden')!;
    expect(wpw.isMultiAnswer).toBe(true);
    expect(wpw.acceptedDrugIds).toEqual(
      expect.arrayContaining(['verapamil', 'diltiazem', 'digoxin', 'adenosine'])
    );

    // Sınıf II & IV görsel sahne ve karşılaştırma kapsamı
    expect(pack.visualScenes.some((s) => s.sceneKey === 'class-ii-iv-room')).toBe(true);
    expect(pack.comparisons.some((c) => c.id === 'comp-ii-trio')).toBe(true);
    expect(pack.comparisons.some((c) => c.id === 'comp-ii-vs-iv')).toBe(true);
  });

  it('deterministik yerel arama ilaç, hece, kök, mekanizma ve yan etkide doğru çalışır', () => {
    expect(searchDrugs('cinkonizm', pack.drugs, pack.groups)[0]?.drug.id).toBe('quinidine');
    expect(searchDrugs('lupus', pack.drugs, pack.groups)[0]?.drug.id).toBe('procainamide');
    expect(searchDrugs('propa', pack.drugs, pack.groups).map((r) => r.drug.id)).toContain('propafenone');
    expect(searchDrugs('ksantopsi', pack.drugs, pack.groups)[0]?.drug.id).toBe('digoxin');
    expect(searchDrugs('kabızlık', pack.drugs, pack.groups)[0]?.drug.id).toBe('verapamil');
    // Desteklenmeyen konu için boş sonuç döner (uydurma yanıt yok)
    expect(searchDrugs('penisilin', pack.drugs, pack.groups)).toHaveLength(0);
  });

  it('SRS ve aşamalı ipucu kaldırma grup/mekanizma/yan etkiyi ayrı takip eder', () => {
    let state = createDefaultUserState();

    // Tam ipucu ile en fazla seviye 2'ye çıkabilir
    state = recordReviewResult(state, 'quinidine', 'group', true, 'full', 1000);
    state = recordReviewResult(state, 'quinidine', 'group', true, 'full', 2000);
    state = recordReviewResult(state, 'quinidine', 'group', true, 'full', 3000);
    expect(getDrugProgress(state, 'quinidine').group.level).toBe(2);
    expect(getDrugProgress(state, 'quinidine').mechanism.level).toBe(0);

    // İpucusuz hatırlama ile seviye 3+ (ustalık) açılır
    state = recordReviewResult(state, 'quinidine', 'group', true, 'none', 4000);
    expect(getDrugProgress(state, 'quinidine').group.level).toBe(3);

    // Yanlış yapıldığında yanlışlar kuyruğuna eklenir
    state = recordReviewResult(state, 'quinidine', 'sideEffect', false, 'none', 5000);
    expect(state.mistakes).toHaveLength(1);
    expect(state.mistakes[0].dimension).toBe('sideEffect');

    // Kişisel not ve oylama kaydedilir
    state = updatePersonalNote(state, 'quinidine', 'TUS denemesinde çıktı!');
    state = updateMemoryRating(state, 'quinidine', 'helpful');
    expect(state.notes['quinidine']).toBe('TUS denemesinde çıktı!');
    expect(state.ratings['quinidine']).toBe('helpful');
  });
});
