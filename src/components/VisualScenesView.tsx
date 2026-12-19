import React, { useState } from 'react';
import { Eye, EyeOff, HelpCircle, Sparkles, ArrowRight } from 'lucide-react';
import { SceneHotspot, VisualScene } from '../types/pharmacology';

interface VisualScenesViewProps {
  scenes: VisualScene[];
  onOpenDrug: (drugId: string) => void;
}

export const VisualScenesView: React.FC<VisualScenesViewProps> = ({
  scenes,
  onOpenDrug,
}) => {
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [recallMode, setRecallMode] = useState(false);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(
    scenes[0]?.hotspots[0]?.id ?? null
  );
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const activeScene = scenes[activeSceneIdx];
  const selectedHotspot: SceneHotspot | undefined = activeScene?.hotspots.find(
    (h) => h.id === selectedHotspotId
  );

  const handleSceneChange = (idx: number) => {
    setActiveSceneIdx(idx);
    setSelectedHotspotId(scenes[idx]?.hotspots[0]?.id ?? null);
    setRevealedIds({});
  };

  const toggleRecallMode = () => {
    setRecallMode((prev) => !prev);
    setRevealedIds({});
  };

  const isHotspotRevealed = (id: string) => !recallMode || Boolean(revealedIds[id]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white border border-slate-200 rounded-xl p-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            İnteraktif Görsel Hafıza Sahneleri
          </h2>
          <p className="text-sm text-slate-600">
            Her nesneye dokunarak hafıza bağlantısını inceleyin. Hatırlama Modu ile etiketleri gizleyip kendinizi test edin.
          </p>
        </div>
        <button
          type="button"
          onClick={toggleRecallMode}
          className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors shrink-0 ${
            recallMode
              ? 'bg-amber-600 text-white hover:bg-amber-700'
              : 'bg-slate-900 text-white hover:bg-slate-800'
          }`}
        >
          {recallMode ? (
            <>
              <Eye className="w-4 h-4" />
              Öğrenme Moduna Dön
            </>
          ) : (
            <>
              <EyeOff className="w-4 h-4" />
              Hatırlama Modu (Gizle)
            </>
          )}
        </button>
      </div>

      {/* Scene selector pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {scenes.map((scene, idx) => (
          <button
            key={scene.id}
            type="button"
            onClick={() => handleSceneChange(idx)}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap border transition-colors ${
              idx === activeSceneIdx
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {scene.title}
          </button>
        ))}
      </div>

      {activeScene && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Interactive SVG Canvas */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-3 sm:p-4">
            <div className="mb-3">
              <div className="text-sm font-bold text-slate-900">{activeScene.title}</div>
              <div className="text-xs text-slate-500">{activeScene.subtitle}</div>
            </div>

            <div className="relative w-full aspect-[16/10] bg-slate-950 rounded-xl overflow-hidden border border-slate-800 select-none">
              <SceneBackdrop sceneKey={activeScene.sceneKey} recallMode={recallMode} />

              {/* Clickable Hotspots */}
              {activeScene.hotspots.map((spot, idx) => {
                const isSelected = spot.id === selectedHotspotId;
                const revealed = isHotspotRevealed(spot.id);
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setSelectedHotspotId(spot.id)}
                    style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-full text-xs font-bold shadow-lg transition-all border-2 flex items-center gap-1 ${
                      isSelected
                        ? 'bg-amber-400 text-slate-950 border-white scale-110 z-20'
                        : revealed
                        ? 'bg-indigo-600/95 text-white border-indigo-200 hover:scale-105 z-10'
                        : 'bg-slate-800/95 text-amber-300 border-amber-400/80 hover:scale-105 z-10'
                    }`}
                    aria-label={revealed ? spot.label : `Soru ${idx + 1}`}
                  >
                    {revealed ? (
                      <span>{spot.shortTag}</span>
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <HelpCircle className="w-3.5 h-3.5" />
                        {idx + 1}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <p className="mt-2.5 text-xs text-slate-500">{activeScene.description}</p>
          </div>

          {/* Selected Hotspot Inspector */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between">
            {selectedHotspot ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                      {recallMode ? 'Hatırlama Testi' : 'Seçili İstasyon / Nesne'}
                    </span>
                    <h3 className="mt-1.5 text-base font-bold text-slate-900">
                      {isHotspotRevealed(selectedHotspot.id)
                        ? selectedHotspot.label
                        : 'Bu noktadaki ilacı / sınıfı hatırlayabiliyor musun?'}
                    </h3>
                  </div>
                </div>

                {/* Recall Question */}
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                  <div className="text-xs font-semibold text-slate-500 uppercase mb-1">
                    Aktif Hatırlama Sorusu
                  </div>
                  <p className="text-sm text-slate-800 font-medium">
                    {selectedHotspot.recallQuestion}
                  </p>
                </div>

                {isHotspotRevealed(selectedHotspot.id) ? (
                  <div className="space-y-3">
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 mb-1">
                        <Sparkles className="w-3.5 h-3.5" />
                        Hafıza Bağlantısı
                      </div>
                      <p className="text-sm text-amber-950">{selectedHotspot.memoryCue}</p>
                    </div>

                    <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                      <div className="text-xs font-bold text-emerald-800 mb-1">
                        Farmakolojik Bilgi
                      </div>
                      <p className="text-sm text-emerald-950">
                        {selectedHotspot.pharmacologyNote}
                      </p>
                    </div>

                    {selectedHotspot.drugId && (
                      <button
                        type="button"
                        onClick={() => onOpenDrug(selectedHotspot.drugId!)}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors"
                      >
                        İlaç Kartını Ayrıntılı İncele
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-xs text-slate-500">
                      Önce zihninden cevabı (ilaç adı, grup, mekanizma ve ana yan etki) söyle, sonra kontrol et.
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedIds((prev) => ({
                          ...prev,
                          [selectedHotspot.id]: true,
                        }))
                      }
                      className="w-full py-2.5 px-4 rounded-lg bg-amber-600 text-white text-sm font-semibold hover:bg-amber-700 transition-colors"
                    >
                      Cevabı ve Hafıza Bağlantısını Göster
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-sm text-slate-500 py-8 text-center">
                İncelemek için sahnedeki bir noktaya dokunun.
              </div>
            )}

            {/* Quick hotspot list for mobile accessibility */}
            <div className="mt-4 pt-3 border-t border-slate-100">
              <div className="text-[11px] font-semibold text-slate-400 uppercase mb-2">
                Sahnedeki Noktalar
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeScene.hotspots.map((spot, idx) => (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setSelectedHotspotId(spot.id)}
                    className={`px-2.5 py-1 rounded text-xs font-medium border transition-colors ${
                      spot.id === selectedHotspotId
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {isHotspotRevealed(spot.id) ? spot.shortTag : `Nokta #${idx + 1}`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const SceneBackdrop: React.FC<{
  sceneKey: VisualScene['sceneKey'];
  recallMode: boolean;
}> = ({ sceneKey, recallMode }) => {
  if (sceneKey === 'station-map') {
    return (
      <svg viewBox="0 0 800 500" className="w-full h-full">
        <defs>
          <radialGradient id="heartGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#020617" />
          </radialGradient>
        </defs>
        <rect width="800" height="500" fill="url(#heartGlow)" />
        {/* Stylized Heart Chamber Outline */}
        <path
          d="M 400 90 C 310 30, 140 80, 150 230 C 160 355, 310 430, 400 460 C 490 430, 640 355, 650 230 C 660 80, 490 30, 400 90 Z"
          fill="#0f172a"
          stroke="#334155"
          strokeWidth="3"
        />
        {/* Conduction pathways */}
        <path
          d="M 192 120 Q 300 160 400 210 L 400 295 L 210 360 M 400 295 L 605 360"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="4"
          strokeDasharray="8 6"
          opacity="0.7"
        />
        {/* Emergency Room Box */}
        <rect
          x="530"
          y="45"
          width="210"
          height="145"
          rx="14"
          fill="#1e1b4b"
          stroke="#6366f1"
          strokeWidth="2"
          strokeDasharray="6 4"
        />
        {!recallMode && (
          <>
            <text x="192" y="88" textAnchor="middle" fill="#6ee7b7" fontSize="14" fontWeight="700">
              SA DÜĞÜM (Faz 4)
            </text>
            <text x="400" y="180" textAnchor="middle" fill="#fda4af" fontSize="14" fontWeight="700">
              AV GEÇİDİ (Ca²⁺)
            </text>
            <text x="210" y="405" textAnchor="middle" fill="#a5b4fc" fontSize="14" fontWeight="700">
              VENTRİKÜL Na⁺ ŞALTERİ
            </text>
            <text x="605" y="405" textAnchor="middle" fill="#fcd34d" fontSize="14" fontWeight="700">
              K⁺ REPOLARİZASYON BARAJI
            </text>
            <text x="635" y="75" textAnchor="middle" fill="#c7d2fe" fontSize="13" fontWeight="700">
              ACİL KONTROL ODASI
            </text>
          </>
        )}
      </svg>
    );
  }

  if (sceneKey === 'action-potential') {
    return (
      <svg viewBox="0 0 800 500" className="w-full h-full">
        <rect width="800" height="500" fill="#020617" />
        {/* Grid lines */}
        {[100, 200, 300, 400].map((y) => (
          <line key={y} x1="60" y1={y} x2="760" y2={y} stroke="#1e293b" strokeWidth="1" />
        ))}
        {/* Axes */}
        <line x1="70" y1="50" x2="70" y2="440" stroke="#475569" strokeWidth="2" />
        <line x1="70" y1="440" x2="760" y2="440" stroke="#475569" strokeWidth="2" />
        {/* Ventricular Action Potential Curve */}
        <path
          d="M 80 390 L 145 390 L 170 95 L 220 135 C 290 120, 390 125, 455 150 C 510 190, 545 310, 590 390 L 745 390"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Class III Prolonged Dashed Curve */}
        <path
          d="M 455 150 C 555 190, 610 310, 665 390"
          fill="none"
          stroke="#f59e0b"
          strokeWidth="3.5"
          strokeDasharray="8 6"
        />
        {/* Class IC Slowed Phase 0 Dashed Curve */}
        <path
          d="M 145 390 L 210 115"
          fill="none"
          stroke="#a78bfa"
          strokeWidth="3.5"
          strokeDasharray="6 5"
        />
        {/* Aligned ECG Strip at bottom for Dual-Coding AP -> ECG */}
        <path
          d="M 85 470 L 125 470 Q 135 456 145 470 L 160 470 L 166 476 L 176 446 L 185 480 L 194 470 L 450 470 Q 520 448 585 470 L 745 470"
          fill="none"
          stroke="#22c55e"
          strokeWidth="2.5"
          opacity="0.85"
        />
        {!recallMode && (
          <>
            <text x="55" y="105" textAnchor="end" fill="#94a3b8" fontSize="12">+20mV</text>
            <text x="55" y="395" textAnchor="end" fill="#94a3b8" fontSize="12">-90mV</text>
            <text x="55" y="474" textAnchor="end" fill="#4ade80" fontSize="11" fontWeight="700">EKG</text>
            <text x="160" y="72" textAnchor="middle" fill="#c4b5fd" fontSize="13" fontWeight="700">
              Faz 0 (QRS)
            </text>
            <text x="360" y="92" textAnchor="middle" fill="#fda4af" fontSize="13" fontWeight="700">
              Faz 2 Plato (Ca²⁺)
            </text>
            <text x="615" y="205" textAnchor="middle" fill="#fcd34d" fontSize="13" fontWeight="700">
              Faz 3 (QT↑: IA & III)
            </text>
            <text x="680" y="425" textAnchor="middle" fill="#6ee7b7" fontSize="13" fontWeight="700">
              Faz 4 (SA/AV: Sınıf II)
            </text>
            <text x="176" y="494" textAnchor="middle" fill="#4ade80" fontSize="11">QRS (IC↑↑)</text>
            <text x="520" y="494" textAnchor="middle" fill="#fcd34d" fontSize="11">T / QT (IA & III↑)</text>
          </>
        )}
      </svg>
    );
  }

  if (sceneKey === 'class-i-room') {
    return (
      <svg viewBox="0 0 800 500" className="w-full h-full">
        <rect width="800" height="500" fill="#020617" />
        {/* Three columns: IA, IB, IC */}
        <rect x="25" y="35" width="235" height="430" rx="16" fill="#1e1b4b" stroke="#4f46e5" strokeWidth="2" />
        <rect x="282" y="35" width="235" height="430" rx="16" fill="#0c4a6e" stroke="#0284c7" strokeWidth="2" />
        <rect x="540" y="35" width="235" height="430" rx="16" fill="#2e1065" stroke="#7c3aed" strokeWidth="2" />
        {!recallMode && (
          <>
            <text x="142" y="72" textAnchor="middle" fill="#c7d2fe" fontSize="16" fontWeight="800">
              IA • UZATIR (QT↑)
            </text>
            <text x="400" y="72" textAnchor="middle" fill="#bae6fd" fontSize="16" fontWeight="800">
              IB • KISALTIR (İskemi)
            </text>
            <text x="657" y="72" textAnchor="middle" fill="#ddd6fe" fontSize="16" fontWeight="800">
              IC • AĞIR FREN (CAST!)
            </text>
            <text x="142" y="95" textAnchor="middle" fill="#818cf8" fontSize="12">
              Orta Na⁺ + K⁺ Blokajı
            </text>
            <text x="400" y="95" textAnchor="middle" fill="#7dd3fc" fontSize="12">
              Zayıf Na⁺ • SSS Yan Etki
            </text>
            <text x="657" y="95" textAnchor="middle" fill="#c4b5fd" fontSize="12">
              QRS↑↑↑ • Normal Kalp
            </text>
          </>
        )}
      </svg>
    );
  }

  if (sceneKey === 'class-ii-iv-room') {
    return (
      <svg viewBox="0 0 800 500" className="w-full h-full">
        <rect width="800" height="500" fill="#020617" />
        {/* Left: Class II Beta Blockers */}
        <rect x="25" y="35" width="320" height="430" rx="16" fill="#064e3b" stroke="#10b981" strokeWidth="2" />
        {/* Right: Class IV Non-DHP CCBs */}
        <rect x="455" y="35" width="320" height="430" rx="16" fill="#4c0519" stroke="#f43f5e" strokeWidth="2" />
        {/* Center warning bridge: AV Block + WPW */}
        <rect x="355" y="155" width="90" height="190" rx="12" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" strokeDasharray="5 4" />
        {!recallMode && (
          <>
            <text x="185" y="72" textAnchor="middle" fill="#a7f3d0" fontSize="16" fontWeight="800">
              SINIF II • β-BLOKER (-olol)
            </text>
            <text x="185" y="95" textAnchor="middle" fill="#6ee7b7" fontSize="12">
              SA Faz 4↓ • AV PR↑ • Post-MI Sağkalım
            </text>
            <text x="615" y="72" textAnchor="middle" fill="#fecdd3" fontSize="16" fontWeight="800">
              SINIF IV • NON-DHP Ca²⁺
            </text>
            <text x="615" y="95" textAnchor="middle" fill="#fda4af" fontSize="12">
              AV PR↑ • WPW & HFrEF Yasak!
            </text>
            <text x="400" y="210" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="800">
              BİRLİKTE
            </text>
            <text x="400" y="230" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="800">
              AĞIR
            </text>
            <text x="400" y="250" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="800">
              AV BLOK!
            </text>
            <text x="400" y="295" textAnchor="middle" fill="#94a3b8" fontSize="11">
              PR↑ + Hız↓
            </text>
          </>
        )}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 800 500" className="w-full h-full">
      <rect width="800" height="500" fill="#020617" />
      {/* Left: Class III Vault */}
      <rect x="25" y="35" width="275" height="430" rx="16" fill="#451a03" stroke="#d97706" strokeWidth="2" />
      {/* Right: Non-VW Emergency Deck */}
      <rect x="325" y="35" width="450" height="430" rx="16" fill="#0f172a" stroke="#475569" strokeWidth="2" />
      <line x1="550" y1="95" x2="550" y2="445" stroke="#1e293b" strokeWidth="2" />
      <line x1="345" y1="265" x2="755" y2="265" stroke="#1e293b" strokeWidth="2" />
      {!recallMode && (
        <>
          <text x="162" y="72" textAnchor="middle" fill="#fde68a" fontSize="16" fontWeight="800">
            SINIF III • K⁺ BARAJI
          </text>
          <text x="550" y="72" textAnchor="middle" fill="#e2e8f0" fontSize="16" fontWeight="800">
            SINIFLANDIRMA DIŞI • 4 ACİL AJAN
          </text>
          <text x="435" y="108" textAnchor="middle" fill="#94a3b8" fontSize="12">
            PSVT (&lt;10 sn)
          </text>
          <text x="670" y="108" textAnchor="middle" fill="#94a3b8" fontSize="12">
            Torsades İlk Tercih
          </text>
          <text x="435" y="295" textAnchor="middle" fill="#94a3b8" fontSize="12">
            Pompa + Vagus
          </text>
          <text x="670" y="295" textAnchor="middle" fill="#94a3b8" fontSize="12">
            Bradiaritmi Ajanı
          </text>
        </>
      )}
    </svg>
  );
};
