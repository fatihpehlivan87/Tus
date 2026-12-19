import React from 'react';
import { Scale, Tag, AlertCircle } from 'lucide-react';
import { ComparisonPair, Drug, DrugGroup, StemRule } from '../types/pharmacology';

interface CompareViewProps {
  groups: DrugGroup[];
  drugs: Drug[];
  comparisons: ComparisonPair[];
  stems: StemRule[];
  onOpenDrug: (drugId: string) => void;
}

export const CompareView: React.FC<CompareViewProps> = ({
  groups,
  drugs,
  comparisons,
  stems,
  onOpenDrug,
}) => {
  const drugMap = new Map(drugs.map((d) => [d.id, d]));

  return (
    <div className="space-y-6">
      {/* Section 1: Vaughan Williams Group Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <h2 className="text-lg font-bold text-slate-900">
            Gruplar Arası Karşılaştırma (Aksiyon Potansiyeli & EKG)
          </h2>
          <p className="text-sm text-slate-600">
            Önce grup kurallarını karşılaştırın; ardından aşağıdaki karıştırılan ikililerle istisnaları ayırın.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-3 px-4 font-bold">Grup</th>
                <th className="py-3 px-4 font-bold">Hedef Kanal / Faz</th>
                <th className="py-3 px-4 font-bold">APD & ERP</th>
                <th className="py-3 px-4 font-bold">EKG Etkisi</th>
                <th className="py-3 px-4 font-bold">Örnek İlaçlar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {groups.map((g) => {
                const groupDrugs = drugs.filter((d) => d.groupId === g.id);
                return (
                  <tr key={g.id} className="hover:bg-slate-50/70 align-top">
                    <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                      {g.shortName}
                      <div className="text-[11px] font-normal text-slate-500 mt-0.5">
                        {g.stationName}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      <div className="font-medium">{g.targetChannel}</div>
                      <div className="text-xs text-slate-500">{g.apPhase}</div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-indigo-800 whitespace-nowrap">
                      {g.apEffect}
                    </td>
                    <td className="py-3 px-4 text-slate-800">{g.ekgEffect}</td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1.5">
                        {groupDrugs.map((d) => (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => onOpenDrug(d.id)}
                            className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-800 hover:bg-indigo-100 font-medium text-xs transition-colors"
                          >
                            {d.name}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 2: Commonly Confused Pairs */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Scale className="w-5 h-5 text-indigo-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Karıştırılan İlaç Çiftleri ve Ayırt Edici Özellikler
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {comparisons.map((comp) => (
            <div
              key={comp.id}
              className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between space-y-3"
            >
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  {comp.title}
                </h3>
                <p className="text-xs text-slate-600 mt-1 bg-slate-50 border border-slate-100 rounded-lg p-2.5">
                  <strong>Ortak Yön:</strong> {comp.sharedTraits}
                </p>
              </div>

              <div className="space-y-2">
                {comp.distinctions.map((dist) => {
                  const d = drugMap.get(dist.drugId);
                  if (!d) return null;
                  return (
                    <div
                      key={dist.drugId}
                      className="rounded-lg border border-slate-200 p-3 hover:border-indigo-300 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <button
                          type="button"
                          onClick={() => onOpenDrug(d.id)}
                          className="font-bold text-sm text-indigo-700 hover:underline"
                        >
                          {d.name}
                        </button>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                          {dist.memoryTag}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {dist.keyDifference}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: Real WHO INN Stems vs Traps */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Tag className="w-5 h-5 text-emerald-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Gerçek Farmakolojik İsim Kökleri (WHO INN) ve TUS Tuzakları
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {stems.map((stem) => (
            <div
              key={stem.stem}
              className="rounded-xl border border-slate-200 p-3.5 bg-slate-50/50 space-y-2"
            >
              <div className="inline-block px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-900 font-mono text-sm font-bold">
                {stem.stem}
              </div>
              <p className="text-xs text-slate-800">{stem.meaning}</p>
              <div className="text-xs text-slate-600">
                <strong>Örnekler:</strong> {stem.examples.join(', ')}
              </div>
              <div className="flex items-start gap-1.5 text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-lg p-2">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{stem.trapNote}</span>
              </div>
              {stem.sourceNote && (
                <div className="text-[10px] text-slate-500 font-medium">
                  Kaynak: {stem.sourceNote}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
