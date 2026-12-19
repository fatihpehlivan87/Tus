import { describe, expect, it } from 'vitest';
import guideMd from '../../docs/ANTIARITMIK_OGRENME_REHBERI.md?raw';
import { getActivePack } from './packRegistry';
import { searchDrugs } from '../utils/search';
import {
  createDefaultUserState,
  CURRENT_SCHEMA_VERSION,
  evaluateReviewResult,
  getDrugProgress,
  getMasteryStats,
  INTERVALS_MS,
  isDimensionLegacyPending,
  isDimensionMastered,
  migrateUserState,
  recordMechanismRecallResult,
  recordReviewResult,
  updateCustomMnemonic,
  updateGroupMemoryPreference,
  updateMemoryPreference,
  updateMemoryRating,
  updatePersonalNote,
} from '../utils/storage';
import { evaluateFreeRecallAnswer } from '../utils/recallMatcher';
import { buildSessionDeck } from '../utils/recallQueue';

describe('FarmakoHafıza – Antiaritmikler V1.1 Tıbbi Doğruluk & İçerik Regresyon Testleri', () => {
  const pack = getActivePack();

  it('tüm Vaughan Williams sınıflarını, 21 ilacı ve 7 grup mikro-sahnesini eksiksiz içerir', () => {
    const groupIds = pack.groups.map((g) => g.id);
    expect(groupIds).toEqual(['IA', 'IB', 'IC', 'II', 'III', 'IV', 'NON_VW']);
    expect(pack.drugs.length).toBe(21);

    for (const group of pack.groups) {
      expect(group.groupMemoryScene.title.length).toBeGreaterThan(5);
      expect(group.groupMemoryScene.story.length).toBeGreaterThan(30);
      const memberCount = pack.drugs.filter((d) => d.groupId === group.id).length;
      expect(group.groupMemoryScene.memberCues.length).toBe(memberCount);
    }

    const nonVwIds = pack.drugs
      .filter((d) => d.groupId === 'NON_VW')
      .map((d) => d.id)
      .sort();
    expect(nonVwIds).toEqual(['adenosine', 'atropine', 'digoxin', 'magnesium-sulfate']);
  });

  it('her ilacın geçerli kaynak referansı, mekanizma/ezber ayrımı ve 21/21 görsel sahne kapsamı vardır', () => {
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

    // All 21 drugs appear as interactive hotspots in the 6 visual scenes
    expect(pack.visualScenes.length).toBe(6);
    const visualDrugIds = new Set(
      pack.visualScenes.flatMap((s) => s.hotspots.map((h) => h.drugId).filter(Boolean))
    );
    for (const drug of pack.drugs) {
      expect(visualDrugIds.has(drug.id)).toBe(true);
    }
  });

  it('Digoksin rehber hatasını (Dışarı K+ atılamaz) düzeltir ve doğru Na+/K+-ATPaz fizyolojisini korur', () => {
    expect(guideMd).not.toContain('Dışarı K⁺ atılamaz');
    expect(guideMd).not.toContain('Dışarı K+ atılamaz');
    expect(guideMd).toContain('K⁺ hücre içine giremez');

    const digoxin = pack.drugs.find((d) => d.id === 'digoxin')!;
    expect(digoxin.phoneticHook.cue).toContain('K⁺ içeri giremez');
    expect(digoxin.derivableFromMechanism.join(' ')).toContain('HİPERKALEMİ');
    expect(digoxin.derivableFromMechanism.join(' ')).toContain('HİPOKALEMİ');
  });

  it('İbutilid için yanlış "saf IKr" ifadesini kaldırır; Dofetilid tek saf IKr blokeridir', () => {
    const ibutilide = pack.drugs.find((d) => d.id === 'ibutilide')!;
    const dofetilide = pack.drugs.find((d) => d.id === 'dofetilide')!;

    expect(ibutilide.classificationBadge.toLowerCase()).not.toContain('saf');
    expect(ibutilide.mechanisms.join(' ')).toContain('yavaş içe');
    expect(ibutilide.mechanisms.join(' ')).toContain('IKr');
    expect(dofetilide.classificationBadge).toContain('Saf IKr');

    const tilideStem = pack.stems.find((s) => s.stem.includes('-tilide'))!;
    expect(tilideStem.meaning.toLowerCase()).not.toContain('saf ikr');
    expect(tilideStem.meaning.toLowerCase()).toContain('sematilid');
  });

  it('WHO INN resmi kökleri (Flekainid -cain- dahil) doğru tanımlanmıştır', () => {
    const flecainide = pack.drugs.find((d) => d.id === 'flecainide')!;
    expect(flecainide.realStem?.stem).toContain('-cain-');

    const caineStem = pack.stems.find((s) => s.stem.includes('-cain-'))!;
    expect(caineStem.examples.join(' ')).toContain('Flekainid');
    expect(caineStem.examples.join(' ')).toContain('Prokainamid');
    expect(caineStem.examples.join(' ')).toContain('Lidokain');
  });

  it('WPW / Pre-eksitasyonlu AF sorusu beta-blokerler ve IV Amiodaronu da içerir', () => {
    const wpw = pack.sideEffectChallenges.find((c) => c.id === 'se-wpw-forbidden')!;
    expect(wpw.isMultiAnswer).toBe(true);
    expect(wpw.acceptedDrugIds).toEqual(
      expect.arrayContaining([
        'verapamil',
        'diltiazem',
        'digoxin',
        'adenosine',
        'propranolol',
        'metoprolol',
        'esmolol',
        'amiodarone',
      ])
    );
    expect(wpw.nuanceNote).toContain('IV Amiodaron');
    expect(wpw.nuanceNote).toContain('Prokainamid');
  });

  it('bağlamsal kontrendikasyon ve etkileşim nüanslarını korur (Sotalol CrCl, Metoprolol, Dofetilid, Dronedaron ILD)', () => {
    const sotalol = pack.drugs.find((d) => d.id === 'sotalol')!;
    expect(sotalol.mustMemorize.join(' ')).toContain('Betapace AF');
    expect(sotalol.mustMemorize.join(' ')).toContain('40 mL/dk');
    expect(sotalol.mustMemorize.join(' ')).toContain('36–48');

    const metoprolol = pack.drugs.find((d) => d.id === 'metoprolol')!;
    expect(metoprolol.mechanisms.join(' ')).toContain('yüksek');
    expect(metoprolol.mustMemorize.join(' ')).toContain('Stabil HFrEF');
    expect(metoprolol.mustMemorize.join(' ')).toContain('AKUT dekompanse');

    const dofetilide = pack.drugs.find((d) => d.id === 'dofetilide')!;
    expect(dofetilide.interactions.join(' ')).toContain('Cmax');
    expect(dofetilide.interactions.join(' ')).toContain('OCT2');
    expect(dofetilide.interactions.join(' ')).toContain('CYP3A4');

    const dronedarone = pack.drugs.find((d) => d.id === 'dronedarone')!;
    expect(dronedarone.phoneticHook.cue).not.toContain('yük bindirmez');
    expect(dronedarone.keySideEffects.join(' ')).toContain('interstisyel akciğer');
    expect(dronedarone.mustMemorize.join(' ')).toContain('pulmoner fibrozis');
    expect(guideMd).toContain('interstisyel akciğer hastalığı');
  });

  it('deterministik yerel arama ilaç, hece, kök, mekanizma ve yan etkide doğru çalışır', () => {
    expect(searchDrugs('cinkonizm', pack.drugs, pack.groups)[0]?.drug.id).toBe('quinidine');
    expect(searchDrugs('lupus', pack.drugs, pack.groups)[0]?.drug.id).toBe('procainamide');
    expect(searchDrugs('propa', pack.drugs, pack.groups).map((r) => r.drug.id)).toContain('propafenone');
    expect(searchDrugs('ksantopsi', pack.drugs, pack.groups)[0]?.drug.id).toBe('digoxin');
    expect(searchDrugs('kabızlık', pack.drugs, pack.groups)[0]?.drug.id).toBe('verapamil');
    expect(searchDrugs('brugada', pack.drugs, pack.groups).map((r) => r.drug.id)).toEqual(
      expect.arrayContaining(['flecainide', 'quinidine'])
    );
    expect(searchDrugs('penisilin', pack.drugs, pack.groups)).toHaveLength(0);
  });

  it('yerel arama Arap/Roma rakamlı sınıf ifadelerini, boşluklu yazımları ve Türkçe çoğul eklerini doğru çözer', () => {
    const iaIds = ['disopyramide', 'procainamide', 'quinidine'];
    const ibIds = ['lidocaine', 'mexiletine'];
    const icIds = ['flecainide', 'propafenone'];
    const classIIIds = ['esmolol', 'metoprolol', 'propranolol'];
    const classIVIds = ['diltiazem', 'verapamil'];

    expect(
      searchDrugs('Sinif 1 a antiaritmikler', pack.drugs, pack.groups).map((r) => r.drug.id).sort()
    ).toEqual(iaIds);
    expect(
      searchDrugs('Sınıf 1a', pack.drugs, pack.groups).map((r) => r.drug.id).sort()
    ).toEqual(iaIds);
    expect(
      searchDrugs('class 1 a', pack.drugs, pack.groups).map((r) => r.drug.id).sort()
    ).toEqual(iaIds);
    expect(
      searchDrugs('Sinif 1 b', pack.drugs, pack.groups).map((r) => r.drug.id).sort()
    ).toEqual(ibIds);
    expect(
      searchDrugs('Sınıf 1c', pack.drugs, pack.groups).map((r) => r.drug.id).sort()
    ).toEqual(icIds);
    expect(
      searchDrugs('Sınıf 1', pack.drugs, pack.groups).map((r) => r.drug.id).sort()
    ).toEqual([...iaIds, ...ibIds, ...icIds].sort());
    expect(
      searchDrugs('Sınıf 2', pack.drugs, pack.groups).map((r) => r.drug.id).sort()
    ).toEqual(classIIIds);
    expect(
      searchDrugs('Sınıf 4', pack.drugs, pack.groups).map((r) => r.drug.id).sort()
    ).toEqual(classIVIds);
    expect(
      searchDrugs('sınıf dışı', pack.drugs, pack.groups).map((r) => r.drug.id).sort()
    ).toEqual(['adenosine', 'atropine', 'digoxin', 'magnesium-sulfate']);
    expect(
      searchDrugs('Sinif 1 a lupus', pack.drugs, pack.groups).map((r) => r.drug.id)
    ).toEqual(['procainamide']);
    expect(searchDrugs('antiaritmikler', pack.drugs, pack.groups)).toHaveLength(21);
    expect(
      searchDrugs('kalsiyum kanal blokerleri', pack.drugs, pack.groups)
        .slice(0, 2)
        .map((r) => r.drug.id)
        .sort()
    ).toEqual(classIVIds);
    expect(
      searchDrugs('sodyum kanal blokerleri', pack.drugs, pack.groups).map((r) => r.drug.id)
    ).toEqual(expect.arrayContaining([...iaIds, ...ibIds, ...icIds]));
    expect(
      searchDrugs('iv', pack.drugs, pack.groups).map((r) => r.drug.id)
    ).toContain('lidocaine');
    expect(searchDrugs('Sinif 1 a penisilin', pack.drugs, pack.groups)).toHaveLength(0);
  });
});

describe('FarmakoHafıza – SRS, Dürüst Ustalık, Migration ve Kuyruk Regresyon Testleri', () => {
  const pack = getActivePack();
  const DAY = 24 * 60 * 60 * 1000;
  const DAY1 = new Date('2026-12-10T10:00:00Z').getTime();

  it('aynı oturumda/günde arka arkaya doğru işaretleyerek ustalığa (seviye 3+) çıkılamaz', () => {
    let state = createDefaultUserState();

    // Spam 6 uncued clicks within 60 seconds on Day 1
    for (let i = 0; i < 6; i += 1) {
      state = recordReviewResult(state, 'quinidine', 'group', true, 'none', DAY1 + i * 10_000);
    }

    const dim = getDrugProgress(state, 'quinidine').group;
    expect(dim.level).toBe(1);
    expect(dim.correctCount).toBe(6);
    expect(isDimensionMastered(dim)).toBe(false);

    const stats = getMasteryStats(state, pack.drugs.map((d) => d.id), DAY1 + 60_000);
    expect(stats.groupMastered).toBe(0);
  });

  it('farklı günlerde vadesi gelmiş ipucusuz tekrarlarla gerçek ustalık (Seviye 3+) kazanılır', () => {
    let state = createDefaultUserState();

    // Day 1: 0 -> 1
    state = recordReviewResult(state, 'quinidine', 'group', true, 'none', DAY1);
    expect(getDrugProgress(state, 'quinidine').group.level).toBe(1);

    // Day 2 (24h later, past 4h due): 1 -> 2
    const day2 = DAY1 + DAY;
    state = recordReviewResult(state, 'quinidine', 'group', true, 'none', day2);
    expect(getDrugProgress(state, 'quinidine').group.level).toBe(2);
    expect(isDimensionMastered(getDrugProgress(state, 'quinidine').group)).toBe(false);

    // Same Day 2 again (not due): stays at 2
    const sameDayRes = evaluateReviewResult(
      state,
      'quinidine',
      'group',
      true,
      'none',
      day2 + 5 * 60 * 1000
    );
    expect(sameDayRes.meta.blockedBySameDayOrEarly).toBe(true);
    expect(getDrugProgress(sameDayRes.nextState, 'quinidine').group.level).toBe(2);

    // Day 3 (past 24h interval, different day, uncued): 2 -> 3 (Verified Mastery!)
    const day3 = day2 + DAY + 1000;
    state = recordReviewResult(state, 'quinidine', 'group', true, 'none', day3);
    const masteredDim = getDrugProgress(state, 'quinidine').group;
    expect(masteredDim.level).toBe(3);
    expect(isDimensionMastered(masteredDim)).toBe(true);

    const stats = getMasteryStats(state, pack.drugs.map((d) => d.id), day3);
    expect(stats.groupMastered).toBe(1);
  });

  it('önceden yüksek seviyeye ulaşmış bir kart ipuçlu tekrar edildiğinde asla aşağı çekilmez', () => {
    let state = createDefaultUserState();

    // Earn verified Level 4 across spaced days
    state = recordReviewResult(state, 'esmolol', 'mechanism', true, 'none', DAY1);
    state = recordReviewResult(state, 'esmolol', 'mechanism', true, 'none', DAY1 + DAY);
    state = recordReviewResult(state, 'esmolol', 'mechanism', true, 'none', DAY1 + 2 * DAY + 1000);
    state = recordReviewResult(
      state,
      'esmolol',
      'mechanism',
      true,
      'none',
      DAY1 + 2 * DAY + INTERVALS_MS[3] + 5000
    );
    expect(getDrugProgress(state, 'esmolol').mechanism.level).toBe(4);

    // Practice with FULL cue and MINIMAL cue — must NEVER demote below 4!
    const afterFull = evaluateReviewResult(
      state,
      'esmolol',
      'mechanism',
      true,
      'full',
      DAY1 + 6 * DAY
    );
    expect(afterFull.meta.cappedByCue).toBe(true);
    expect(getDrugProgress(afterFull.nextState, 'esmolol').mechanism.level).toBe(4);
    expect(isDimensionMastered(getDrugProgress(afterFull.nextState, 'esmolol').mechanism)).toBe(true);

    const afterMin = evaluateReviewResult(
      afterFull.nextState,
      'esmolol',
      'mechanism',
      true,
      'minimal',
      DAY1 + 6 * DAY + 10_000
    );
    expect(getDrugProgress(afterMin.nextState, 'esmolol').mechanism.level).toBe(4);
  });

  it('V1.0 -> V1.1 migration notları/puanlamaları korur ve kanıtlanmamış yüksek seviyeleri dürüstçe taşır', () => {
    const legacyV1State = {
      progress: {
        amiodarone: {
          group: { level: 5, correctCount: 8, wrongCount: 1, nextReviewAt: DAY1 + 14 * DAY, lastReviewedAt: DAY1 },
          mechanism: { level: 2, correctCount: 2, wrongCount: 0, nextReviewAt: DAY1 + DAY, lastReviewedAt: DAY1 },
          sideEffect: { level: 0, correctCount: 0, wrongCount: 0, nextReviewAt: 0, lastReviewedAt: null },
        },
      },
      notes: { amiodarone: 'PFT + TFT + KCFT unutma!' },
      ratings: { amiodarone: 'helpful' },
      mistakes: [{ drugId: 'sotalol', dimension: 'sideEffect', timestamp: DAY1 }],
    };

    const migrated = migrateUserState(legacyV1State, DAY1 + 2 * DAY);

    // Notes, ratings, mistakes preserved
    expect(migrated.notes.amiodarone).toBe('PFT + TFT + KCFT unutma!');
    expect(migrated.ratings.amiodarone).toBe('helpful');
    expect(migrated.mistakes).toHaveLength(1);

    // Legacy level 5 is NOT falsely counted as verified uncued mastery yet
    const amioGroup = getDrugProgress(migrated, 'amiodarone').group;
    expect(amioGroup.level).toBe(2);
    expect(amioGroup.legacyLevel).toBe(5);
    expect(amioGroup.correctCount).toBe(8);
    expect(isDimensionMastered(amioGroup)).toBe(false);
    expect(isDimensionLegacyPending(amioGroup)).toBe(true);

    const statsBefore = getMasteryStats(migrated, pack.drugs.map((d) => d.id), DAY1 + 2 * DAY);
    expect(statsBefore.groupMastered).toBe(0);
    expect(statsBefore.legacyPendingCount).toBe(1);

    // One single uncued verification pass honors legacy effort -> Level 3 Verified Mastery!
    const verified = evaluateReviewResult(
      migrated,
      'amiodarone',
      'group',
      true,
      'none',
      DAY1 + 2 * DAY
    );
    expect(verified.meta.verifiedFromLegacy).toBe(true);
    expect(getDrugProgress(verified.nextState, 'amiodarone').group.level).toBe(3);
    expect(isDimensionMastered(getDrugProgress(verified.nextState, 'amiodarone').group)).toBe(true);

    // Custom mnemonic & preference helpers work cleanly
    let s2 = updatePersonalNote(verified.nextState, 'quinidine', 'TUS deneme notu');
    s2 = updateMemoryRating(s2, 'quinidine', 'helpful');
    s2 = updateCustomMnemonic(s2, 'quinidine', 'Benim özel kınakına kodum');
    s2 = updateMemoryPreference(s2, 'quinidine', 'custom');
    expect(s2.customMnemonics?.quinidine).toBe('Benim özel kınakına kodum');
    expect(s2.memoryPreference?.quinidine).toBe('custom');
  });

  it('Karma (Interleaving) kuyruğu farklı grupları ve boyutları ardışık karıştırır', () => {
    const state = createDefaultUserState();
    const deck = buildSessionDeck(pack.drugs, state, 'interleaved', 'group', DAY1, 12);
    expect(deck).toHaveLength(12);

    const drugMap = new Map(pack.drugs.map((d) => [d.id, d]));
    const dimensionsSeen = new Set(deck.map((c) => c.dimension));
    expect(dimensionsSeen.size).toBe(3);

    // Consecutive cards should come from different groups
    for (let i = 1; i < deck.length; i += 1) {
      const prevGroup = drugMap.get(deck[i - 1].drugId)?.groupId;
      const currGroup = drugMap.get(deck[i].drugId)?.groupId;
      expect(currGroup).not.toBe(prevGroup);
    }
  });

  it('Seviye 5/5 kart vadesi geldiğinde doğru cevaplanınca nextReviewAt 14 gün ileri taşınır ve vadesi gelenlerden düşer', () => {
    let state = createDefaultUserState();

    // Reach Level 5/5 across valid spaced days (0->1->2->3->4->5)
    let t = DAY1;
    state = recordReviewResult(state, 'amiodarone', 'group', true, 'none', t); // -> 1
    t += DAY;
    state = recordReviewResult(state, 'amiodarone', 'group', true, 'none', t); // -> 2
    t += DAY + 1000;
    state = recordReviewResult(state, 'amiodarone', 'group', true, 'none', t); // -> 3
    t += INTERVALS_MS[3] + 1000;
    state = recordReviewResult(state, 'amiodarone', 'group', true, 'none', t); // -> 4
    t += INTERVALS_MS[4] + 1000;
    state = recordReviewResult(state, 'amiodarone', 'group', true, 'none', t); // -> 5

    const atLevel5 = getDrugProgress(state, 'amiodarone').group;
    expect(atLevel5.level).toBe(5);
    expect(isDimensionMastered(atLevel5)).toBe(true);

    // 1) Early review before 14 days: stays level 5, nextReviewAt unchanged
    const earlyTime = t + 2 * DAY;
    const earlyRes = evaluateReviewResult(state, 'amiodarone', 'group', true, 'none', earlyTime);
    expect(earlyRes.meta.blockedBySameDayOrEarly).toBe(true);
    expect(earlyRes.meta.maintainedMaxMastery).toBe(false);
    expect(getDrugProgress(earlyRes.nextState, 'amiodarone').group.nextReviewAt).toBe(atLevel5.nextReviewAt);

    // 2) Due review after 14 days with CUED mode: never demotes, does NOT postpone uncued due date!
    const dueTime = t + INTERVALS_MS[5] + 5000;
    expect(getMasteryStats(state, ['amiodarone'], dueTime).dueCount).toBe(1);
    const cuedDueRes = evaluateReviewResult(state, 'amiodarone', 'group', true, 'full', dueTime);
    expect(getDrugProgress(cuedDueRes.nextState, 'amiodarone').group.level).toBe(5);
    expect(getMasteryStats(cuedDueRes.nextState, ['amiodarone'], dueTime).dueCount).toBe(1);

    // 3) Due review after 14 days UNCUED: stays 5/5 AND reschedules 14 days forward -> dueCount drops to 0!
    const uncuedDueRes = evaluateReviewResult(state, 'amiodarone', 'group', true, 'none', dueTime);
    expect(uncuedDueRes.meta.maintainedMaxMastery).toBe(true);
    const refreshed = getDrugProgress(uncuedDueRes.nextState, 'amiodarone').group;
    expect(refreshed.level).toBe(5);
    expect(refreshed.nextReviewAt).toBe(dueTime + INTERVALS_MS[5]);
    expect(getMasteryStats(uncuedDueRes.nextState, ['amiodarone'], dueTime + 1000).dueCount).toBe(0);

    // 4) Wrong answer at Level 5/5 drops to 4/5 and schedules 10-min retry
    const wrongRes = evaluateReviewResult(uncuedDueRes.nextState, 'amiodarone', 'group', false, 'none', dueTime + DAY);
    expect(getDrugProgress(wrongRes.nextState, 'amiodarone').group.level).toBe(4);
    expect(wrongRes.nextState.mistakes.some((m) => m.drugId === 'amiodarone' && m.dimension === 'group')).toBe(true);
  });

  it('V1.1.1 kullanıcı durumu JSON serileştirme sonrası (notlar, özel hafıza kodu, tercih, ilerleme) kayıpsız korunur', () => {
    let state = createDefaultUserState();
    state = recordReviewResult(state, 'verapamil', 'sideEffect', true, 'none', DAY1);
    state = updatePersonalNote(state, 'verapamil', 'Kabızlık + Hiperprolaktinemi');
    state = updateMemoryRating(state, 'verapamil', 'helpful');
    state = updateCustomMnemonic(state, 'verapamil', 'Kendi özel Verapamil kodum');
    state = updateMemoryPreference(state, 'verapamil', 'custom');

    const roundTripped = migrateUserState(JSON.parse(JSON.stringify(state)), DAY1 + 5000);
    expect(roundTripped.notes.verapamil).toBe('Kabızlık + Hiperprolaktinemi');
    expect(roundTripped.ratings.verapamil).toBe('helpful');
    expect(roundTripped.customMnemonics?.verapamil).toBe('Kendi özel Verapamil kodum');
    expect(roundTripped.memoryPreference?.verapamil).toBe('custom');
    expect(getDrugProgress(roundTripped, 'verapamil').sideEffect.level).toBe(1);
  });
});

describe('FarmakoHafıza – Deterministik Grup & Yan Etki Serbest Hatırlama Eşleştiricisi', () => {
  const pack = getActivePack();

  it('Türkçe/İngilizce adları, harf duyarlılığını ve küçük yazım hatalarını doğru eşleştirir', () => {
    const iaIds = pack.drugs.filter((d) => d.groupId === 'IA').map((d) => d.id);
    const res = evaluateFreeRecallAnswer(
      'quinidine, prokainamd, DİSOPİRAMİD',
      iaIds,
      pack.drugs
    );
    expect(res.isPerfect).toBe(true);
    expect(res.scorePct).toBe(100);
    expect(res.matchedExpected.map((m) => m.drug.id).sort()).toEqual(iaIds.sort());
    expect(res.matchedExpected.find((m) => m.drug.id === 'procainamide')?.matchType).toBe('typo');
  });

  it('kısmi doğru, eksik, başka gruptan yazılan ve tanınmayan cevapları doğru ayırır', () => {
    const classIIIds = pack.drugs.filter((d) => d.groupId === 'II').map((d) => d.id);
    const res = evaluateFreeRecallAnswer(
      'Propranolol, Sotalol, BilinmeyenIlac',
      classIIIds,
      pack.drugs
    );
    expect(res.isPerfect).toBe(false);
    expect(res.matchedExpected.map((m) => m.drug.id)).toEqual(['propranolol']);
    expect(res.missingExpected.map((d) => d.id).sort()).toEqual(['esmolol', 'metoprolol']);
    expect(res.wrongKnownDrugs).toHaveLength(1);
    expect(res.wrongKnownDrugs[0].drug.id).toBe('sotalol');
    expect(res.wrongKnownDrugs[0].actualGroupId).toBe('III');
    expect(res.unrecognizedTokens).toEqual(['bilinmeyenilac']);
  });

  it('Sınıflandırma Dışı çok kelimeli MgSO4 / Magnezyum Sülfat adını doğru tanır', () => {
    const nonVwIds = pack.drugs.filter((d) => d.groupId === 'NON_VW').map((d) => d.id);
    const res = evaluateFreeRecallAnswer(
      'Adenozin, Digoksin, Magnezyum Sülfat, Atropin',
      nonVwIds,
      pack.drugs
    );
    expect(res.isPerfect).toBe(true);

    const resShort = evaluateFreeRecallAnswer(
      'adenosine digoxin mgso4 atropine',
      nonVwIds,
      pack.drugs
    );
    expect(resShort.isPerfect).toBe(true);
  });

  it('benzer isimli ilaçları (Amiodaron vs Dronedaron, Propranolol vs Propafenon) birbirine karıştırmaz', () => {
    const res = evaluateFreeRecallAnswer('Dronedaron', ['amiodarone'], pack.drugs);
    expect(res.matchedExpected).toHaveLength(0);
    expect(res.wrongKnownDrugs[0]?.drug.id).toBe('dronedarone');

    const res2 = evaluateFreeRecallAnswer('Propafenon', ['propranolol'], pack.drugs);
    expect(res2.matchedExpected).toHaveLength(0);
    expect(res2.wrongKnownDrugs[0]?.drug.id).toBe('propafenone');
  });
});

describe('FarmakoHafıza – V1.2 Bütünsel Grup Hikâyeleri, Fizyoloji Şablonları & Migration Testleri', () => {
  const pack = getActivePack();
  const DAY = 24 * 60 * 60 * 1000;
  const DAY1 = new Date('2026-12-10T10:00:00Z').getTime();

  it('7 grubun tamamı 21/21 ilacı kelime→ilaç eşleştirmesiyle eksiksiz kapsar ve doğru fizyoloji şablonunu kullanır', () => {
    expect(pack.version).toBe('1.2.0');
    expect(pack.scopeNote).toContain('21');

    const expectedTemplates: Record<string, string> = {
      IA: 'fast-response',
      IB: 'fast-response',
      IC: 'fast-response',
      II: 'slow-response',
      III: 'fast-response',
      IV: 'slow-response',
      NON_VW: 'mixed',
    };

    const mappedDrugIds = new Set<string>();
    let illustrationCount = 0;

    for (const group of pack.groups) {
      const groupDrugIds = pack.drugs
        .filter((d) => d.groupId === group.id)
        .map((d) => d.id)
        .sort();
      const wordMappedIds = group.holisticMemory.wordMappings
        .map((w) => w.drugId)
        .sort();

      expect(wordMappedIds).toEqual(groupDrugIds);
      expect(group.holisticMemory.groupAnchor.length).toBeGreaterThan(10);
      expect(group.holisticMemory.shortStory.length).toBeGreaterThan(20);
      expect(group.holisticMemory.confusionGuard.length).toBeGreaterThan(20);

      for (const w of group.holisticMemory.wordMappings) {
        mappedDrugIds.add(w.drugId);
        expect(w.storyPhrase.length).toBeGreaterThan(2);
        expect(w.phoneticBridge.length).toBeGreaterThan(3);
        expect(w.uniqueMechanismCue.length).toBeGreaterThan(15);
        expect(w.signatureSideEffect.length).toBeGreaterThan(10);
      }

      // Physiological template accuracy (Ventricular Fast vs Nodal Slow NEVER mixed!)
      expect(group.mechanismMemory.physiologyTemplate).toBe(expectedTemplates[group.id]);
      expect(group.mechanismMemory.metaphorStory.length).toBeGreaterThan(20);
      expect(group.mechanismMemory.nonEcgDisclaimer.length).toBeGreaterThan(15);

      if (group.holisticMemory.illustrationPath) {
        illustrationCount += 1;
        expect(group.holisticMemory.illustrationPath).toMatch(/^illustrations\/group-[a-z-]+\.webp$/);
        expect(group.holisticMemory.illustrationSymbols?.length ?? 0).toBeGreaterThanOrEqual(3);
      }
    }

    expect(mappedDrugIds.size).toBe(21);
    expect(illustrationCount).toBe(3); // IA, III, NON_VW high-impact WebP scenes
  });

  it('5 karşılaştırmalı mekanizma haritası ve 14 mekanizma hatırlama sorusu tutarlı ve çoklu deterministik eşleşmeye uygundur', () => {
    expect(pack.groupComparisons.map((c) => c.id)).toEqual([
      'gcomp-ia-ib-ic',
      'gcomp-ii-vs-iv',
      'gcomp-i-vs-iii',
      'gcomp-amio-drone-sot',
      'gcomp-ibu-vs-dof',
    ]);

    expect(pack.mechanismChallenges.length).toBeGreaterThanOrEqual(14);
    const validDrugIds = new Set(pack.drugs.map((d) => d.id));
    for (const ch of pack.mechanismChallenges) {
      expect(ch.prompt.length).toBeGreaterThan(15);
      expect(ch.modelAnswer.length).toBeGreaterThan(5);
      expect(ch.whyExplanation.length).toBeGreaterThan(15);
      for (const did of ch.acceptedDrugIds ?? []) {
        expect(validDrugIds.has(did)).toBe(true);
      }
    }

    const betaHidden = pack.mechanismChallenges.find((c) => c.id === 'mech-q-beta-hidden')!;
    const evalRes = evaluateFreeRecallAnswer(
      'Propafenon, Sotalol, Amiodaron, Dronedaron',
      betaHidden.acceptedDrugIds!,
      pack.drugs
    );
    expect(evalRes.isPerfect).toBe(true);
  });

  it('yerel arama V1.2 toplu hikâye kelimelerinden doğru ilaçları bulur', () => {
    expect(searchDrugs('kahin', pack.drugs, pack.groups).map((r) => r.drug.id)).toContain('procainamide');
    expect(searchDrugs('sota', pack.drugs, pack.groups).map((r) => r.drug.id)).toContain('sotalol');
    expect(searchDrugs('fethi', pack.drugs, pack.groups).map((r) => r.drug.id)).toContain('dofetilide');
    expect(searchDrugs('amiral', pack.drugs, pack.groups).map((r) => r.drug.id)).toContain('amiodarone');
    expect(searchDrugs('felek', pack.drugs, pack.groups).map((r) => r.drug.id)).toContain('flecainide');
    expect(searchDrugs('prangali', pack.drugs, pack.groups).map((r) => r.drug.id)).toContain('propranolol');
  });

  it('V1.1.1 (schemaVersion 2) -> V1.2 (schemaVersion 3) migration kanıtlanmış ustalığı ve tüm kullanıcı verilerini sıfırlamadan korur', () => {
    const v111State = {
      schemaVersion: 2,
      progress: {
        quinidine: {
          group: {
            level: 4,
            correctCount: 6,
            wrongCount: 0,
            nextReviewAt: DAY1 + 7 * DAY,
            lastReviewedAt: DAY1,
            lastLevelUpDay: '2026-12-10',
            uncuedSuccessDays: ['2026-12-01', '2026-12-02', '2026-12-04', '2026-12-10'],
            uncuedMasteryVerified: true,
            legacyLevel: null,
          },
          mechanism: {
            level: 5,
            correctCount: 9,
            wrongCount: 1,
            nextReviewAt: DAY1 + 14 * DAY,
            lastReviewedAt: DAY1,
            lastLevelUpDay: '2026-12-10',
            uncuedSuccessDays: ['2026-12-01', '2026-12-02', '2026-12-04', '2026-12-08', '2026-12-10'],
            uncuedMasteryVerified: true,
            legacyLevel: null,
          },
          sideEffect: {
            level: 1,
            correctCount: 1,
            wrongCount: 0,
            nextReviewAt: DAY1 + 4 * 3600 * 1000,
            lastReviewedAt: DAY1,
            lastLevelUpDay: '2026-12-10',
            uncuedSuccessDays: [],
            uncuedMasteryVerified: false,
            legacyLevel: null,
          },
        },
      },
      notes: { quinidine: 'Brugada Ito blokajı!' },
      ratings: { quinidine: 'helpful' as const },
      customMnemonics: { quinidine: 'Özel kınakına kodum' },
      memoryPreference: { quinidine: 'custom' as const },
      groupRecall: {
        IA: { attempts: 3, perfectCount: 2, lastScorePct: 100, lastAttemptAt: DAY1 },
      },
      mistakes: [{ drugId: 'sotalol', dimension: 'sideEffect' as const, timestamp: DAY1 }],
    };

    const migrated = migrateUserState(v111State, DAY1 + 1000);
    expect(migrated.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);

    // Verified V1.1.1 levels MUST NOT be demoted or treated as V1.0 legacy!
    const qProg = getDrugProgress(migrated, 'quinidine');
    expect(qProg.group.level).toBe(4);
    expect(isDimensionMastered(qProg.group)).toBe(true);
    expect(isDimensionLegacyPending(qProg.group)).toBe(false);
    expect(qProg.mechanism.level).toBe(5);
    expect(isDimensionMastered(qProg.mechanism)).toBe(true);

    // Existing notes, ratings, custom mnemonics, preferences, groupRecall, mistakes preserved
    expect(migrated.notes.quinidine).toBe('Brugada Ito blokajı!');
    expect(migrated.ratings.quinidine).toBe('helpful');
    expect(migrated.customMnemonics?.quinidine).toBe('Özel kınakına kodum');
    expect(migrated.memoryPreference?.quinidine).toBe('custom');
    expect(migrated.groupRecall?.IA?.perfectCount).toBe(2);
    expect(migrated.mistakes).toHaveLength(1);

    // New V1.2 fields safely initialized empty (never falsely mastered!)
    expect(migrated.mechanismRecall).toEqual({});
    expect(migrated.groupMemoryPreference).toEqual({});

    // New V1.2 helpers persist across JSON serialization
    let updated = updateGroupMemoryPreference(migrated, 'IA', 'alternative');
    updated = recordMechanismRecallResult(updated, 'mech-q-ia', true, DAY1 + 5000);
    const roundTripped = migrateUserState(JSON.parse(JSON.stringify(updated)), DAY1 + 6000);
    expect(roundTripped.groupMemoryPreference?.IA).toBe('alternative');
    expect(roundTripped.mechanismRecall?.['mech-q-ia']?.correctCount).toBe(1);
    expect(roundTripped.mechanismRecall?.['mech-q-ia']?.attempts).toBe(1);
  });

  it('üst grup (Sınıf I Tümü) ve genel sistem haritası tutarlıdır; Sınıflandırma Dışı yapay ortak mekanizma iddiası taşımaz', () => {
    expect(pack.masterSystemMap.oneLineSystemStory.length).toBeGreaterThan(40);
    expect(pack.masterSystemMap.nonVwSeparationNote).toContain('YOKTUR');
    expect(pack.classISuperMap.kineticsSpectrum).toContain('IB');
    expect(pack.classISuperMap.kineticsSpectrum).toContain('IC');

    // CLASS_I filter in search returns exactly all 7 Class I drugs (IA + IB + IC)
    const classIOnly = searchDrugs('', pack.drugs, pack.groups, 'CLASS_I');
    expect(classIOnly).toHaveLength(7);
    expect(classIOnly.every((r) => ['IA', 'IB', 'IC'].includes(r.drug.groupId))).toBe(true);

    // Free recall evaluation for all 7 Class I drugs at once
    const classIIds = classIOnly.map((r) => r.drug.id);
    const classIRecall = evaluateFreeRecallAnswer(
      'Kinidin, Prokainamid, Disopiramid, Lidokain, Meksiletin, Flekainid, Propafenon',
      classIIds,
      pack.drugs
    );
    expect(classIRecall.isPerfect).toBe(true);

    // Search supports sharpened IV & NON_VW story cues
    expect(searchDrugs('veranda', pack.drugs, pack.groups).map((r) => r.drug.id)).toContain('verapamil');
    expect(searchDrugs('sinyalli', pack.drugs, pack.groups).map((r) => r.drug.id)).toContain('digoxin');
  });
});
