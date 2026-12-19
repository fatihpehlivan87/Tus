import React, { useState } from 'react';
import {
  Sparkles,
  Eye,
  EyeOff,
  ArrowRight,
  Zap,
  HeartPulse,
  ShieldAlert,
  Layers,
} from 'lucide-react';
import {
  Drug,
  DrugGroup,
  GroupFilterId,
  GroupId,
  MasterSystemMapData,
} from '../types/pharmacology';

interface MasterSystemMapProps {
  data: MasterSystemMapData;
  groups: DrugGroup[];
  drugs: Drug[];
  onSelectFilter: (filter: GroupFilterId) => void;
  onOpenDrug: (drugId: string) => void;
}

export const MasterSystemMap: React.FC<MasterSystemMapProps> = ({
  data,
  groups,
  drugs,
  onSelectFilter,
  onOpenDrug,
}) => {
  const [recallMode, setRecallMode] = useState(false);

  const groupById = new Map(groups.map((g) => [g.id, g]));
  const drugsByGroup = (gid: GroupId) => drugs.filter((d) => d.groupId === gid);
  const classIDrugs = drugs.filter((d) =>
    ['IA', 'IB', 'IC'].includes(d.groupId)
  );

  return (
    <section className="bg-white border-2 border-indigo-200 rounded-2xl overflow-hidden shadow-sm">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 text-white px-4 sm:px-5 py-4 space-y-2.5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-amber-300">
              <Layers className="w-3.5 h-3.5" />
              Üst Sistem Haritası • Tüm Antiaritmikler Tek Zihin Modelinde (21 İlaç)
            </div>
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
              {data.title}
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
              {data.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRecallMode((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-colors shrink-0 ${
              recallMode
                ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                : 'bg-white/15 text-white hover:bg-white/25 border border-white/20'
            }`}
          >
            {recallMode ? (
              <>
                <Eye className="w-3.5 h-3.5" />
                İsimleri Göster
              </>
            ) : (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                Sistem Hatırlama Modu
              </>
            )}
          </button>
        </div>

        {/* One-line master memory hook */}
        <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5 text-xs sm:text-sm text-amber-100 flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
          <span>
            <strong className="text-white">Tek Cümlelik Sistem Kuralı:</strong>{' '}
            {data.oneLineSystemStory}
          </span>
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        {/* Vaughan Williams I-IV: Two Physiological Wings */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* LEFT WING: FAST-RESPONSE (CLASS I + CLASS III) */}
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3.5 space-y-3">
            <div className="space-y-0.5">
              <div className="text-xs font-black uppercase tracking-wide text-indigo-800 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-indigo-600" />
                {data.fastWingTitle}
              </div>
              <p className="text-[11px] text-slate-600">{data.fastWingSummary}</p>
            </div>

            {/* CLASS I SUPER-GROUP CARD INSIDE SYSTEM MAP */}
            <div className="rounded-xl bg-white border border-indigo-200 p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-black text-indigo-900">
                    Sınıf I — Hızlı Na⁺ GİRİŞ Şalteri ({classIDrugs.length} İlaç)
                  </span>
                  <div className="text-[11px] text-slate-500">
                    Faz 0 Depolarizasyon • IA (Uzatır) • IB (Kısaltır) • IC (QRS↑↑↑)
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectFilter('CLASS_I')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-bold hover:bg-indigo-700"
                >
                  Sınıf I Haritası
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {(['IA', 'IB', 'IC'] as GroupId[]).map((gid) => {
                  const g = groupById.get(gid)!;
                  const members = drugsByGroup(gid);
                  return (
                    <div
                      key={gid}
                      className="rounded-lg bg-slate-50 border border-slate-200 p-2 space-y-1.5"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectFilter(gid)}
                        className="w-full flex items-center justify-between text-xs font-extrabold text-indigo-800 hover:underline"
                      >
                        <span>{g.shortName}</span>
                        <span className="text-[10px] text-slate-500">
                          {gid === 'IA' ? 'APD↑' : gid === 'IB' ? 'APD↓' : 'QRS↑↑↑'}
                        </span>
                      </button>
                      <div className="flex flex-wrap gap-1">
                        {members.map((d) =>
                          recallMode ? (
                            <span
                              key={d.id}
                              className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-bold"
                            >
                              ?
                            </span>
                          ) : (
                            <button
                              key={d.id}
                              type="button"
                              onClick={() => onOpenDrug(d.id)}
                              className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-900 hover:bg-indigo-100 text-[10px] font-semibold"
                            >
                              {d.name}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* CLASS III CARD INSIDE SYSTEM MAP */}
            {(() => {
              const g3 = groupById.get('III')!;
              const members3 = drugsByGroup('III');
              return (
                <div className="rounded-xl bg-white border border-amber-200 p-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-black text-amber-900">
                        Sınıf III — K⁺ ÇIKIŞ Barajı ({members3.length} İlaç • 2+1+2)
                      </span>
                      <div className="text-[11px] text-slate-500">
                        Faz 3 Repolarizasyon → APD↑↑, ERP↑↑, QT↑↑ (Amiodaron TdP nadir!)
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectFilter('III')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-600 text-white text-[11px] font-bold hover:bg-amber-700"
                    >
                      Grubu Aç
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {members3.map((d) =>
                      recallMode ? (
                        <span
                          key={d.id}
                          className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 text-[11px] font-bold"
                        >
                          ? ({d.id === 'amiodarone' || d.id === 'dronedarone' ? '-aron' : d.id === 'sotalol' ? '-olol!' : '-tilid'})
                        </span>
                      ) : (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => onOpenDrug(d.id)}
                          className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-950 hover:bg-amber-100 text-[11px] font-semibold"
                        >
                          {d.name}
                        </button>
                      )
                    )}
                  </div>
                  <p className="text-[11px] text-slate-600 italic">
                    {g3.holisticMemory.shortStory}
                  </p>
                </div>
              );
            })()}
          </div>

          {/* RIGHT WING: SLOW-RESPONSE NODAL (CLASS II + CLASS IV) */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5 space-y-3 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="space-y-0.5">
                <div className="text-xs font-black uppercase tracking-wide text-emerald-800 flex items-center gap-1.5">
                  <HeartPulse className="w-4 h-4 text-emerald-600" />
                  {data.slowWingTitle}
                </div>
                <p className="text-[11px] text-slate-600">{data.slowWingSummary}</p>
              </div>

              {/* CLASS II */}
              {(() => {
                const g2 = groupById.get('II')!;
                const members2 = drugsByGroup('II');
                return (
                  <div className="rounded-xl bg-white border border-emerald-200 p-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-black text-emerald-900">
                          Sınıf II — Sempatik Gaz Freni ({members2.length} İlaç • -olol)
                        </span>
                        <div className="text-[11px] text-slate-500">
                          β₁→↓cAMP → SA Faz 4↓, PR↑ • Stabil HFrEF✓ • WPW✗
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectFilter('II')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold hover:bg-emerald-700"
                      >
                        Grubu Aç
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {members2.map((d) =>
                        recallMode ? (
                          <span
                            key={d.id}
                            className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 text-[11px] font-bold"
                          >
                            ? (-olol)
                          </span>
                        ) : (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => onOpenDrug(d.id)}
                            className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-950 hover:bg-emerald-100 text-[11px] font-semibold"
                          >
                            {d.name}
                          </button>
                        )
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600 italic">
                      {g2.holisticMemory.shortStory}
                    </p>
                  </div>
                );
              })()}

              {/* CLASS IV */}
              {(() => {
                const g4 = groupById.get('IV')!;
                const members4 = drugsByGroup('IV');
                return (
                  <div className="rounded-xl bg-white border border-rose-200 p-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-black text-rose-900">
                          Sınıf IV — Kalsiyum AV Kilidi ({members4.length} İlaç • Non-DHP)
                        </span>
                        <div className="text-[11px] text-slate-500">
                          L-tipi Ca²⁺↓ → Nodal Faz 0↓, PR↑ • HFrEF✗ • WPW✗ • &quot;-dipin&quot; hariç!
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectFilter('IV')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold hover:bg-rose-700"
                      >
                        Grubu Aç
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {members4.map((d) =>
                        recallMode ? (
                          <span
                            key={d.id}
                            className="px-2 py-0.5 rounded bg-rose-100 text-rose-900 text-[11px] font-bold"
                          >
                            ? (Non-DHP)
                          </span>
                        ) : (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => onOpenDrug(d.id)}
                            className="px-2 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-950 hover:bg-rose-100 text-[11px] font-semibold"
                          >
                            {d.name}
                          </button>
                        )
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600 italic">
                      {g4.holisticMemory.shortStory}
                    </p>
                  </div>
                );
              })()}
            </div>

            {/* Quick II vs IV Bridge Note */}
            <div className="rounded-lg bg-white border border-slate-200 px-3 py-2 text-[11px] text-slate-700">
              <strong className="text-slate-900">II ↔ IV Bağlantısı:</strong> İkisi de nodal düğümü yavaşlatır (<strong>PR↑</strong>) ve <strong>WPW&apos;de yasaktır</strong>; ancak <strong>Sınıf II</strong> stabil HFrEF&apos;de sağkalım artırırken <strong>Sınıf IV</strong> HFrEF&apos;de yasaktır!
            </div>
          </div>
        </div>

        {/* SEPARATE COMPARTMENT: NON-VW (EXPLICITLY NO ARTIFICIAL SHARED MECHANISM!) */}
        {(() => {
          const gNon = groupById.get('NON_VW')!;
          const membersNon = drugsByGroup('NON_VW');
          return (
            <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="text-xs font-black uppercase tracking-wide text-slate-800 flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-slate-600" />
                    Ayrı Bölme: Sınıflandırma Dışı 4 Bağımsız Acil Aracı (Ortak Mekanizma YOK!)
                  </div>
                  <p className="text-[11px] text-slate-600">
                    {data.nonVwSeparationNote}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectFilter('NON_VW')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-bold hover:bg-slate-800 shrink-0"
                >
                  Acil Masasını Aç
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {membersNon.map((d) => {
                  const mapping = gNon.holisticMemory.wordMappings.find(
                    (w) => w.drugId === d.id
                  );
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => onOpenDrug(d.id)}
                      className="text-left rounded-lg bg-white border border-slate-200 hover:border-indigo-400 p-2.5 space-y-1 transition-colors"
                    >
                      <div className="text-xs font-extrabold text-slate-900">
                        {recallMode ? '? (Bağımsız Ajan)' : d.name}
                      </div>
                      <div className="text-[10px] font-bold text-amber-800">
                        {mapping?.storyPhrase}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {d.id === 'adenosine'
                          ? 'A₁ (Gi) → <10 sn AV reset'
                          : d.id === 'digoxin'
                          ? 'Na⁺/K⁺-ATPaz + Vagus↑'
                          : d.id === 'magnesium-sulfate'
                          ? 'EAD Baskılama (TdP İlk Tercih)'
                          : 'M₂ Vagus Makası (Bradiaritmi)'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </div>
    </section>
  );
};
