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
            İnteraktif Görsel Hafıza Sahneleri ({scenes.length} Sahne • 21 İlaç)
          </h2>
          <p className="text-sm text-slate-600">
            Her sahnede ilaçlar özgün görsel sembolleriyle çizilmiştir. Hatırlama Modunu açıp yalnızca sembollere bakarak ilacı ve özelliğini geri çağırın.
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
              Hatırlama Modu (Metinleri Gizle)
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
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <div className="text-sm font-bold text-slate-900">{activeScene.title}</div>
                <div className="text-xs text-slate-500">{activeScene.subtitle}</div>
              </div>
              {recallMode && (
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-bold shrink-0">
                  Metinler Gizli — Sembolden Hatırla
                </span>
              )}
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
                    className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-bold shadow-lg transition-all border-2 flex items-center gap-1 ${
                      isSelected
                        ? 'bg-amber-400 text-slate-950 border-white scale-110 z-20'
                        : revealed
                        ? 'bg-indigo-600/95 text-white border-indigo-200 hover:scale-105 z-10'
                        : 'bg-slate-900/95 text-amber-300 border-amber-400/90 hover:scale-105 z-10'
                    }`}
                    aria-label={revealed ? spot.label : `Sembol ${idx + 1}`}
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
                      {recallMode ? 'Sembolden Hatırlama Testi' : 'Seçili İstasyon / Sembol'}
                    </span>
                    <h3 className="mt-1.5 text-base font-bold text-slate-900">
                      {isHotspotRevealed(selectedHotspot.id)
                        ? selectedHotspot.label
                        : 'Bu sembolün temsil ettiği ilacı / sınıfı hatırlayabiliyor musun?'}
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
                      Önce sembole bakıp zihninden ilacın adını, grubunu, mekanizmasını ve imza yan etkisini söyle, sonra kontrol et.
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
                İncelemek için sahnedeki bir sembole dokunun.
              </div>
            )}

            {/* Quick hotspot list for mobile accessibility */}
            <div className="mt-4 pt-3 border-t border-slate-100">
              <div className="text-[11px] font-semibold text-slate-400 uppercase mb-2">
                Sahnedeki Semboller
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
                    {isHotspotRevealed(spot.id) ? spot.shortTag : `Sembol #${idx + 1}`}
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
  /* =========================================================================
   * SCENE 1: KARDİYAK ELEKTRİK SANTRALİ — GENEL HARİTA
   * ========================================================================= */
  if (sceneKey === 'station-map') {
    return (
      <svg viewBox="0 0 800 500" className="w-full h-full" aria-hidden="true">
        <defs>
          <radialGradient id="heartGlow" cx="50%" cy="50%" r="55%">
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
          opacity="0.75"
        />
        {/* Station 2 Icon: SA Node Brake Pedal (Top-Left) */}
        <g transform="translate(152, 130)">
          <circle cx="40" cy="-10" r="28" fill="#064e3b" stroke="#10b981" strokeWidth="2.5" opacity="0.9" />
          <rect x="27" y="-24" width="26" height="28" rx="5" fill="#34d399" />
          <line x1="32" y1="-16" x2="48" y2="-16" stroke="#064e3b" strokeWidth="2.5" />
          <line x1="32" y1="-8" x2="48" y2="-8" stroke="#064e3b" strokeWidth="2.5" />
          <line x1="32" y1="0" x2="48" y2="0" stroke="#064e3b" strokeWidth="2.5" />
        </g>
        {/* Station 4 Icon: AV Node Padlock (Center) */}
        <g transform="translate(370, 215)">
          <circle cx="30" cy="0" r="30" fill="#4c0519" stroke="#f43f5e" strokeWidth="2.5" />
          <path d="M 20 -6 V -14 A 10 10 0 0 1 40 -14 V -6" fill="none" stroke="#fda4af" strokeWidth="3.5" />
          <rect x="16" y="-6" width="28" height="22" rx="4" fill="#fb7185" />
          <circle cx="30" cy="5" r="3" fill="#4c0519" />
        </g>
        {/* Station 1 Icon: Na+ 3-Lever Switchboard (Bottom-Left) */}
        <g transform="translate(168, 318)">
          <rect x="0" y="0" width="84" height="58" rx="10" fill="#1e1b4b" stroke="#6366f1" strokeWidth="2.5" />
          {/* 3 levers: long (IA), short (IB), thick heavy (IC) */}
          <rect x="12" y="10" width="14" height="38" rx="3" fill="#818cf8" />
          <rect x="35" y="24" width="14" height="24" rx="3" fill="#38bdf8" />
          <rect x="58" y="8" width="16" height="40" rx="3" fill="#a78bfa" />
        </g>
        {/* Station 3 Icon: K+ Hydroelectric Dam (Bottom-Right) */}
        <g transform="translate(560, 318)">
          <rect x="0" y="0" width="90" height="58" rx="10" fill="#451a03" stroke="#f59e0b" strokeWidth="2.5" />
          <path d="M 10 46 L 26 14 L 40 14 L 46 46 Z" fill="#d97706" />
          <path d="M 46 26 Q 60 18 70 30 T 84 44" fill="none" stroke="#fde68a" strokeWidth="3.5" strokeLinecap="round" />
        </g>
        {/* Station 5 Icon: Emergency Control Room Box with 4 mini symbols (Top-Right) */}
        <rect
          x="530"
          y="42"
          width="220"
          height="148"
          rx="14"
          fill="#1e1b4b"
          stroke="#6366f1"
          strokeWidth="2"
          strokeDasharray="6 4"
        />
        {/* 4 mini symbols inside Emergency Room */}
        <circle cx="565" cy="148" r="14" fill="#ef4444" stroke="#fecaca" strokeWidth="2" />
        <circle cx="615" cy="148" r="14" fill="#eab308" stroke="#bbf7d0" strokeWidth="2" />
        <path d="M 653 148 Q 660 136 667 148 T 681 148" fill="none" stroke="#38bdf8" strokeWidth="3" />
        <path d="M 706 138 L 724 158 M 724 138 L 706 158" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" />

        {!recallMode && (
          <>
            <text x="192" y="82" textAnchor="middle" fill="#6ee7b7" fontSize="13" fontWeight="700">
              SA DÜĞÜM (Faz 4)
            </text>
            <text x="400" y="176" textAnchor="middle" fill="#fda4af" fontSize="13" fontWeight="700">
              AV GEÇİDİ (Ca²⁺)
            </text>
            <text x="210" y="405" textAnchor="middle" fill="#a5b4fc" fontSize="13" fontWeight="700">
              VENTRİKÜL Na⁺ ŞALTERİ
            </text>
            <text x="605" y="405" textAnchor="middle" fill="#fcd34d" fontSize="13" fontWeight="700">
              K⁺ REPOLARİZASYON BARAJI
            </text>
            <text x="640" y="72" textAnchor="middle" fill="#c7d2fe" fontSize="13" fontWeight="700">
              ACİL KONTROL ODASI
            </text>
          </>
        )}
      </svg>
    );
  }

  /* =========================================================================
   * SCENE 2: AKSİYON POTANSİYELİ & HİZALI EKG ŞERİDİ
   * ========================================================================= */
  if (sceneKey === 'action-potential') {
    return (
      <svg viewBox="0 0 800 500" className="w-full h-full" aria-hidden="true">
        <rect width="800" height="500" fill="#020617" />
        {[100, 200, 300, 400].map((y) => (
          <line key={y} x1="60" y1={y} x2="760" y2={y} stroke="#1e293b" strokeWidth="1" />
        ))}
        <line x1="70" y1="50" x2="70" y2="435" stroke="#475569" strokeWidth="2" />
        <line x1="70" y1="435" x2="760" y2="435" stroke="#475569" strokeWidth="2" />

        {/* Ventricular Action Potential Curve */}
        <path
          d="M 80 388 L 145 388 L 170 95 L 220 135 C 290 120, 390 125, 455 150 C 510 190, 545 310, 590 388 L 745 388"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Class IB Shortened Dashed Curve */}
        <path
          d="M 425 142 C 470 190, 505 305, 535 388"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="3"
          strokeDasharray="5 5"
          opacity="0.7"
        />
        {/* Class III / IA Prolonged Dashed Curve */}
        <path
          d="M 455 150 C 555 190, 610 310, 670 388"
          fill="none"
          stroke="#f59e0b"
          strokeWidth="3.5"
          strokeDasharray="8 6"
        />
        {/* Class IC Slowed Phase 0 Dashed Curve */}
        <path
          d="M 145 388 L 214 115"
          fill="none"
          stroke="#a78bfa"
          strokeWidth="3.5"
          strokeDasharray="6 5"
        />
        {/* Class II SA Pacemaker Phase 4 flattened slope */}
        <path
          d="M 615 415 L 740 355"
          fill="none"
          stroke="#10b981"
          strokeWidth="3"
          strokeDasharray="5 4"
        />
        {/* Aligned ECG Strip */}
        <path
          d="M 85 468 L 122 468 Q 134 452 146 468 L 160 468 L 166 475 L 176 444 L 185 478 L 194 468 L 450 468 Q 520 444 590 468 L 745 468"
          fill="none"
          stroke="#22c55e"
          strokeWidth="2.5"
          opacity="0.9"
        />
        {/* Color-coded brackets under ECG (visual even without text!) */}
        <line x1="160" y1="484" x2="196" y2="484" stroke="#a78bfa" strokeWidth="3" />
        <line x1="450" y1="484" x2="660" y2="484" stroke="#f59e0b" strokeWidth="3" />

        {!recallMode && (
          <>
            <text x="55" y="105" textAnchor="end" fill="#94a3b8" fontSize="12">+20mV</text>
            <text x="55" y="393" textAnchor="end" fill="#94a3b8" fontSize="12">-90mV</text>
            <text x="55" y="472" textAnchor="end" fill="#4ade80" fontSize="11" fontWeight="700">EKG</text>
            <text x="165" y="72" textAnchor="middle" fill="#c4b5fd" fontSize="13" fontWeight="700">
              Faz 0 (QRS)
            </text>
            <text x="360" y="92" textAnchor="middle" fill="#fda4af" fontSize="13" fontWeight="700">
              Faz 2 Plato (Ca²⁺)
            </text>
            <text x="615" y="200" textAnchor="middle" fill="#fcd34d" fontSize="13" fontWeight="700">
              Faz 3 (QT↑: IA & III / ↓: IB)
            </text>
            <text x="680" y="346" textAnchor="middle" fill="#6ee7b7" fontSize="12" fontWeight="700">
              Faz 4 (SA/AV: Sınıf II)
            </text>
            <text x="178" y="497" textAnchor="middle" fill="#c4b5fd" fontSize="11">QRS (IC↑↑)</text>
            <text x="555" y="497" textAnchor="middle" fill="#fcd34d" fontSize="11">T / QT (IA & III↑)</text>
          </>
        )}
      </svg>
    );
  }

  /* =========================================================================
   * SCENE 3: SINIF I (IA / IB / IC) SODYUM ODASI — 7 SOMUT SEMBOL
   * ========================================================================= */
  if (sceneKey === 'class-i-room') {
    return (
      <svg viewBox="0 0 800 500" className="w-full h-full" aria-hidden="true">
        <rect width="800" height="500" fill="#020617" />

        {/* Three themed bays */}
        <rect x="20" y="25" width="242" height="450" rx="16" fill="#1e1b4b" stroke="#4f46e5" strokeWidth="2" />
        <rect x="279" y="25" width="242" height="450" rx="16" fill="#082f49" stroke="#0284c7" strokeWidth="2" />
        <rect x="538" y="25" width="242" height="450" rx="16" fill="#2e1065" stroke="#7c3aed" strokeWidth="2" />

        {/* Subtle visual AP length cue bars at top of each bay (no text!) */}
        <line x1="65" y1="98" x2="215" y2="98" stroke="#818cf8" strokeWidth="4" strokeLinecap="round" />
        <polygon points="215,92 227,98 215,104" fill="#818cf8" />
        <line x1="360" y1="98" x2="440" y2="98" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
        <path d="M 605 104 L 625 104 L 642 78 L 675 110 L 692 104 L 712 104" fill="none" stroke="#c084fc" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />

        {/* --- IA-1: KINIDIN — Kınakına Kabuğu + Çınlayan Kulak --- */}
        <rect x="34" y="114" width="214" height="106" rx="12" fill="#0f172a" stroke="#4338ca" strokeWidth="1.5" />
        <g transform="translate(46, 126)">
          {/* Cinchona Bark Roll */}
          <rect x="4" y="14" width="26" height="54" rx="8" fill="#92400e" stroke="#f59e0b" strokeWidth="1.8" />
          <path d="M 10 24 Q 17 30 10 38 M 20 26 Q 14 40 22 52" stroke="#fde68a" strokeWidth="1.5" fill="none" />
          {/* Ringing Ear + Soundwaves (Cinchonism) */}
          <path d="M 52 24 C 66 16, 74 30, 68 46 C 64 56, 54 62, 50 54 C 48 48, 56 44, 56 36" fill="none" stroke="#fcd34d" strokeWidth="3" strokeLinecap="round" />
          <path d="M 76 26 A 14 14 0 0 1 76 48" fill="none" stroke="#f59e0b" strokeWidth="2.2" />
          <path d="M 84 20 A 22 22 0 0 1 84 54" fill="none" stroke="#fbbf24" strokeWidth="2" strokeDasharray="3 3" />
        </g>

        {/* --- IA-2: PROKAINAMID — Lupus Kelebeği + NAPA Deney Tüpü --- */}
        <rect x="34" y="234" width="214" height="106" rx="12" fill="#0f172a" stroke="#4338ca" strokeWidth="1.5" />
        <g transform="translate(46, 246)">
          {/* Test Tube */}
          <rect x="10" y="10" width="16" height="58" rx="8" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
          <rect x="12" y="38" width="12" height="28" rx="5" fill="#38bdf8" />
          {/* Vivid Lupus Butterfly */}
          <ellipse cx="52" cy="30" rx="16" ry="12" fill="#ec4899" opacity="0.9" />
          <ellipse cx="80" cy="30" rx="16" ry="12" fill="#ec4899" opacity="0.9" />
          <ellipse cx="55" cy="48" rx="12" ry="10" fill="#f472b6" opacity="0.85" />
          <ellipse cx="77" cy="48" rx="12" ry="10" fill="#f472b6" opacity="0.85" />
          <line x1="66" y1="20" x2="66" y2="58" stroke="#fdf2f8" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M 66 20 Q 60 12 56 14 M 66 20 Q 72 12 76 14" stroke="#fbcfe8" strokeWidth="1.8" fill="none" />
        </g>

        {/* --- IA-3: DISOPIRAMID — Çöl Piramidi + Kavurucu Güneş + Kuruluk --- */}
        <rect x="34" y="354" width="214" height="106" rx="12" fill="#0f172a" stroke="#4338ca" strokeWidth="1.5" />
        <g transform="translate(44, 366)">
          {/* Sun */}
          <circle cx="84" cy="18" r="11" fill="#fbbf24" />
          {/* Egyptian Pyramid */}
          <polygon points="48,14 10,72 86,72" fill="#d97706" stroke="#fde68a" strokeWidth="2" />
          <polygon points="48,14 48,72 86,72" fill="#b45309" opacity="0.7" />
          {/* Crossed-out Water Drop (Dryness / Anticholinergic) */}
          <path d="M 88 44 Q 96 56 88 64 Q 80 56 88 44 Z" fill="#38bdf8" />
          <line x1="80" y1="46" x2="96" y2="64" stroke="#ef4444" strokeWidth="2.8" />
        </g>

        {/* --- IB-1: LIDOKAIN — IV Şırınga + İskemik Kalp + Baş Dönmesi (SSS) --- */}
        <rect x="293" y="114" width="214" height="156" rx="12" fill="#0f172a" stroke="#0369a1" strokeWidth="1.5" />
        <g transform="translate(318, 128)">
          {/* IV Syringe */}
          <rect x="8" y="34" width="58" height="18" rx="3" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="2" />
          <rect x="22" y="37" width="30" height="12" fill="#38bdf8" />
          <line x1="0" y1="43" x2="8" y2="43" stroke="#94a3b8" strokeWidth="4" />
          <line x1="0" y1="35" x2="0" y2="51" stroke="#94a3b8" strokeWidth="3" />
          <line x1="66" y1="43" x2="88" y2="43" stroke="#e2e8f0" strokeWidth="2.5" />
          {/* Darkened Ischemic Heart */}
          <path d="M 118 32 C 110 20, 92 26, 94 42 C 96 56, 118 68, 118 68 C 118 68, 140 56, 142 42 C 144 26, 126 20, 118 32 Z" fill="#991b1b" stroke="#f87171" strokeWidth="2" />
          <path d="M 116 40 L 122 48 L 114 54" stroke="#1e293b" strokeWidth="3" fill="none" />
          {/* Dizzy Brain / Lightning (CNS toxicity) */}
          <path d="M 48 16 Q 68 4 88 16" fill="none" stroke="#fbbf24" strokeWidth="2.2" strokeDasharray="4 3" />
          <circle cx="42" cy="14" r="3.5" fill="#fde047" />
          <circle cx="94" cy="14" r="3.5" fill="#fde047" />
        </g>

        {/* --- IB-2: MEKSILETIN — Meksika Biberli Oral Kapsül --- */}
        <rect x="293" y="294" width="214" height="166" rx="12" fill="#0f172a" stroke="#0369a1" strokeWidth="1.5" />
        <g transform="translate(318, 310)">
          {/* Oral Capsule */}
          <rect x="10" y="34" width="66" height="28" rx="14" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2" />
          <path d="M 43 34 H 62 A 14 14 0 0 1 62 62 H 43 Z" fill="#f97316" />
          {/* Red Chili Pepper (Meksika / GI upset) */}
          <path d="M 102 22 C 122 22, 134 42, 128 62 C 122 72, 108 66, 112 52 C 114 42, 108 32, 102 22 Z" fill="#ef4444" stroke="#fca5a5" strokeWidth="1.8" />
          <path d="M 102 22 Q 96 14 106 12" stroke="#22c55e" strokeWidth="3" fill="none" strokeLinecap="round" />
          {/* Dizzy stars */}
          <circle cx="38" cy="18" r="3.5" fill="#fde047" />
          <circle cx="58" cy="14" r="2.5" fill="#fde047" />
        </g>

        {/* --- IC-1: FLEKAINID — Çelik Fren Plakası + Çarpılı Çatlak Kalp (CAST) --- */}
        <rect x="552" y="114" width="214" height="156" rx="12" fill="#0f172a" stroke="#6d28d9" strokeWidth="1.5" />
        <g transform="translate(576, 128)">
          {/* Heavy Riveted Steel Brake Plate */}
          <rect x="4" y="18" width="66" height="58" rx="8" fill="#64748b" stroke="#cbd5e1" strokeWidth="2.5" />
          <circle cx="14" cy="28" r="3" fill="#0f172a" />
          <circle cx="60" cy="28" r="3" fill="#0f172a" />
          <circle cx="14" cy="66" r="3" fill="#0f172a" />
          <circle cx="60" cy="66" r="3" fill="#0f172a" />
          <line x1="20" y1="47" x2="54" y2="47" stroke="#f8fafc" strokeWidth="4" />
          {/* Cracked Heart with Prohibition Circle (CAST & Brugada) */}
          <path d="M 120 34 C 112 22, 96 28, 98 44 C 100 58, 120 68, 120 68 C 120 68, 140 58, 142 44 C 144 28, 128 22, 120 34 Z" fill="#7f1d1d" stroke="#fca5a5" strokeWidth="2" />
          <path d="M 118 35 L 123 47 L 116 57" stroke="#fef08a" strokeWidth="2.5" fill="none" />
          <circle cx="120" cy="48" r="28" fill="none" stroke="#ef4444" strokeWidth="3.5" />
          <line x1="100" y1="28" x2="140" y2="68" stroke="#ef4444" strokeWidth="3.5" />
        </g>

        {/* --- IC-2: PROPAFENON — Metalik Fren + Bronş Sıkışması + Kıvılcım --- */}
        <rect x="552" y="294" width="214" height="166" rx="12" fill="#0f172a" stroke="#6d28d9" strokeWidth="1.5" />
        <g transform="translate(576, 310)">
          {/* Metallic Spark / Star (Metallic taste) */}
          <polygon points="36,12 43,32 64,34 48,46 53,66 36,54 19,66 24,46 8,34 29,32" fill="#cbd5e1" stroke="#f8fafc" strokeWidth="2" />
          {/* Constricted Bronchial Tree (Beta-blockade!) */}
          <path d="M 116 14 V 38 M 116 38 L 96 58 M 116 38 L 136 58" stroke="#a78bfa" strokeWidth="6" strokeLinecap="round" fill="none" />
          <circle cx="96" cy="58" r="11" fill="none" stroke="#f43f5e" strokeWidth="2.5" strokeDasharray="3 2" />
          <circle cx="136" cy="58" r="11" fill="none" stroke="#f43f5e" strokeWidth="2.5" strokeDasharray="3 2" />
        </g>

        {!recallMode && (
          <>
            <text x="141" y="54" textAnchor="middle" fill="#c7d2fe" fontSize="15" fontWeight="800">
              IA • UZATIR (QT↑)
            </text>
            <text x="400" y="54" textAnchor="middle" fill="#bae6fd" fontSize="15" fontWeight="800">
              IB • KISALTIR (İskemi)
            </text>
            <text x="659" y="54" textAnchor="middle" fill="#ddd6fe" fontSize="15" fontWeight="800">
              IC • AĞIR FREN (CAST!)
            </text>
            <text x="141" y="74" textAnchor="middle" fill="#818cf8" fontSize="11">
              Çölde Uzayan 3 Eski Gölge
            </text>
            <text x="400" y="74" textAnchor="middle" fill="#7dd3fc" fontSize="11">
              IV Şırınga + Oral Kapsül (SSS)
            </text>
            <text x="659" y="74" textAnchor="middle" fill="#c4b5fd" fontSize="11">
              QRS↑↑↑ • Sadece Normal Kalp
            </text>
          </>
        )}
      </svg>
    );
  }

  /* =========================================================================
   * SCENE 4: SINIF II & IV — SA/AV DÜĞÜM FREN ODASI
   * ========================================================================= */
  if (sceneKey === 'class-ii-iv-room') {
    return (
      <svg viewBox="0 0 800 500" className="w-full h-full" aria-hidden="true">
        <rect width="800" height="500" fill="#020617" />
        {/* Left: Class II */}
        <rect x="20" y="25" width="328" height="450" rx="16" fill="#064e3b" stroke="#10b981" strokeWidth="2" />
        {/* Right: Class IV */}
        <rect x="452" y="25" width="328" height="450" rx="16" fill="#4c0519" stroke="#f43f5e" strokeWidth="2" />
        {/* Center Warning Bridge */}
        <rect x="358" y="130" width="84" height="240" rx="14" fill="#1e293b" stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="5 4" />
        {/* Visual Warning Triangle + Lightning Bypass Icon (always visible!) */}
        <polygon points="400,152 374,196 426,196" fill="#f59e0b" />
        <rect x="397" y="166" width="6" height="16" rx="2" fill="#0f172a" />
        <circle cx="400" cy="188" r="3.2" fill="#0f172a" />
        <path d="M 382 295 L 402 270 L 395 292 L 416 268" stroke="#ef4444" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />

        {/* --- II-1: PROPRANOLOL — Çift Pedal (Kalp + Akciğer) --- */}
        <rect x="34" y="102" width="300" height="110" rx="12" fill="#022c22" stroke="#059669" strokeWidth="1.5" />
        <g transform="translate(48, 114)">
          {/* Twin Pedals */}
          <rect x="6" y="16" width="22" height="52" rx="5" fill="#34d399" />
          <rect x="34" y="16" width="22" height="52" rx="5" fill="#fb7185" />
          {/* Heart + Lungs */}
          <path d="M 96 30 C 90 22, 78 26, 80 38 C 82 48, 96 56, 96 56 C 96 56, 110 48, 112 38 C 114 26, 102 22, 96 30 Z" fill="#ef4444" />
          <ellipse cx="132" cy="44" rx="10" ry="18" fill="#fda4af" opacity="0.85" />
          <ellipse cx="154" cy="44" rx="10" ry="18" fill="#fda4af" opacity="0.85" />
          <line x1="120" y1="24" x2="166" y2="62" stroke="#ef4444" strokeWidth="3" />
        </g>

        {/* --- II-2: METOPROLOL — Tek Hat Metro (1 Kalp) --- */}
        <rect x="34" y="226" width="300" height="110" rx="12" fill="#022c22" stroke="#059669" strokeWidth="1.5" />
        <g transform="translate(48, 238)">
          {/* Single Metro Track + Sleek Train Front */}
          <line x1="6" y1="68" x2="154" y2="68" stroke="#6ee7b7" strokeWidth="4" />
          <rect x="14" y="20" width="64" height="40" rx="12" fill="#10b981" stroke="#a7f3d0" strokeWidth="2" />
          <rect x="24" y="28" width="44" height="16" rx="4" fill="#022c22" />
          <circle cx="28" cy="52" r="3.5" fill="#fef08a" />
          <circle cx="64" cy="52" r="3.5" fill="#fef08a" />
          {/* Single Target Heart */}
          <path d="M 122 32 C 114 20, 98 26, 100 40 C 102 54, 122 64, 122 64 C 122 64, 142 54, 144 40 C 146 26, 130 20, 122 32 Z" fill="#f43f5e" stroke="#fecdd3" strokeWidth="2" />
        </g>

        {/* --- II-3: ESMOLOL — 9 Dk Kum Saati + Esinti + Alyuvarlar --- */}
        <rect x="34" y="350" width="300" height="110" rx="12" fill="#022c22" stroke="#059669" strokeWidth="1.5" />
        <g transform="translate(52, 362)">
          {/* Hourglass */}
          <line x1="16" y1="10" x2="58" y2="10" stroke="#fde68a" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="16" y1="74" x2="58" y2="74" stroke="#fde68a" strokeWidth="3.5" strokeLinecap="round" />
          <polygon points="20,12 54,12 37,42" fill="#f59e0b" opacity="0.85" />
          <polygon points="37,42 20,72 54,72" fill="#fbbf24" opacity="0.45" />
          <polygon points="37,56 26,72 48,72" fill="#fbbf24" />
          {/* Wind breeze lines */}
          <path d="M 72 28 Q 92 18 112 28" fill="none" stroke="#6ee7b7" strokeWidth="3" strokeLinecap="round" />
          <path d="M 78 44 Q 102 34 126 44" fill="none" stroke="#a7f3d0" strokeWidth="2.5" strokeLinecap="round" />
          {/* Red Blood Cells (RBC esterases!) */}
          <ellipse cx="96" cy="64" rx="14" ry="8" fill="#dc2626" stroke="#fca5a5" strokeWidth="1.8" />
          <ellipse cx="128" cy="60" rx="12" ry="7" fill="#ef4444" stroke="#fca5a5" strokeWidth="1.8" />
        </g>

        {/* --- IV-1: VERAPAMIL — Ağır Demir Kilit + Düğümlü Bağırsak --- */}
        <rect x="466" y="106" width="300" height="162" rx="12" fill="#2a0a14" stroke="#e11d48" strokeWidth="1.5" />
        <g transform="translate(492, 120)">
          {/* Heavy Iron Padlock */}
          <path d="M 24 34 V 18 A 18 18 0 0 1 60 18 V 34" fill="none" stroke="#cbd5e1" strokeWidth="6" />
          <rect x="14" y="34" width="56" height="46" rx="8" fill="#64748b" stroke="#e2e8f0" strokeWidth="2.5" />
          <circle cx="42" cy="54" r="6" fill="#0f172a" />
          <rect x="39" y="56" width="6" height="14" rx="2" fill="#0f172a" />
          {/* Knotted Intestine Coil (Severe Constipation!) */}
          <path
            d="M 108 24 C 148 24, 148 42, 114 42 C 92 42, 92 60, 134 60 C 154 60, 154 78, 112 78"
            fill="none"
            stroke="#fda4af"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <circle cx="122" cy="51" r="10" fill="#ef4444" stroke="#fecaca" strokeWidth="2" />
        </g>

        {/* --- IV-2: DILTIAZEM — Terazi DİLİ (Kalp vs. Damar Dengesi) --- */}
        <rect x="466" y="294" width="300" height="166" rx="12" fill="#2a0a14" stroke="#e11d48" strokeWidth="1.5" />
        <g transform="translate(494, 306)">
          {/* Scale Stand & Beam */}
          <line x1="120" y1="16" x2="120" y2="86" stroke="#fde68a" strokeWidth="4" />
          <rect x="94" y="84" width="52" height="8" rx="4" fill="#f59e0b" />
          <line x1="48" y1="28" x2="192" y2="28" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
          {/* Scale Pointer Tongue (Terazi Dili!) */}
          <polygon points="120,10 113,26 127,26" fill="#fb7185" />
          {/* Left Pan: Heart */}
          <line x1="48" y1="28" x2="36" y2="62" stroke="#cbd5e1" strokeWidth="1.8" />
          <line x1="48" y1="28" x2="60" y2="62" stroke="#cbd5e1" strokeWidth="1.8" />
          <path d="M 30 62 Q 48 72 66 62 Z" fill="#f59e0b" />
          <path d="M 48 44 C 44 38, 36 42, 37 50 C 38 56, 48 61, 48 61 C 48 61, 58 56, 59 50 C 60 42, 52 38, 48 44 Z" fill="#ef4444" />
          {/* Right Pan: Blood Vessel */}
          <line x1="192" y1="28" x2="180" y2="62" stroke="#cbd5e1" strokeWidth="1.8" />
          <line x1="192" y1="28" x2="204" y2="62" stroke="#cbd5e1" strokeWidth="1.8" />
          <path d="M 174 62 Q 192 72 210 62 Z" fill="#f59e0b" />
          <ellipse cx="192" cy="52" rx="12" ry="7" fill="none" stroke="#38bdf8" strokeWidth="4" />
        </g>

        {!recallMode && (
          <>
            <text x="184" y="54" textAnchor="middle" fill="#a7f3d0" fontSize="15" fontWeight="800">
              SINIF II • 3 '-olol' PEDALI
            </text>
            <text x="184" y="75" textAnchor="middle" fill="#6ee7b7" fontSize="11">
              SA Faz 4↓ • AV PR↑ • Akut WPW Yasak!
            </text>
            <text x="616" y="54" textAnchor="middle" fill="#fecdd3" fontSize="15" fontWeight="800">
              SINIF IV • 2 Ca²⁺ KİLİDİ
            </text>
            <text x="616" y="75" textAnchor="middle" fill="#fda4af" fontSize="11">
              Non-DHP ('-dipin' değil!) • WPW & HFrEF Yasak!
            </text>
            <text x="400" y="220" textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="800">
              BİRLİKTE
            </text>
            <text x="400" y="236" textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="800">
              AĞIR
            </text>
            <text x="400" y="252" textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="800">
              AV BLOK!
            </text>
            <text x="400" y="330" textAnchor="middle" fill="#fca5a5" fontSize="11" fontWeight="700">
              WPW VF!
            </text>
          </>
        )}
      </svg>
    );
  }

  /* =========================================================================
   * SCENE 5: SINIF III — K⁺ BARAJI (5 NÖBETÇİ: 2 + 1 + 2)
   * ========================================================================= */
  if (sceneKey === 'class-iii-room') {
    return (
      <svg viewBox="0 0 800 500" className="w-full h-full" aria-hidden="true">
        <rect width="800" height="500" fill="#020617" />
        {/* 3 Columns: Amiodarone Body Map | Drone + Sotalol | Ibutilide + Dofetilide */}
        <rect x="20" y="25" width="268" height="450" rx="16" fill="#291202" stroke="#d97706" strokeWidth="2" />
        <rect x="304" y="25" width="228" height="450" rx="16" fill="#1e1b4b" stroke="#6366f1" strokeWidth="2" />
        <rect x="548" y="25" width="232" height="450" rx="16" fill="#0f172a" stroke="#f59e0b" strokeWidth="2" />

        {/* --- III-1: AMIODARON — Tepeden Tırnağa İyotlu Vücut Haritası --- */}
        <g transform="translate(88, 92)">
          {/* Blue-gray skin silhouette */}
          <circle cx="66" cy="34" r="24" fill="#64748b" stroke="#94a3b8" strokeWidth="2" />
          <path d="M 32 72 Q 66 56 100 72 L 108 190 Q 66 202 24 190 Z" fill="#475569" stroke="#94a3b8" strokeWidth="2" />
          <rect x="34" y="190" width="24" height="96" rx="10" fill="#475569" stroke="#94a3b8" strokeWidth="1.5" />
          <rect x="74" y="190" width="24" height="96" rx="10" fill="#475569" stroke="#94a3b8" strokeWidth="1.5" />
          {/* 1. Eyes (Corneal microdeposits — cyan glow) */}
          <circle cx="57" cy="31" r="4.5" fill="#38bdf8" />
          <circle cx="75" cy="31" r="4.5" fill="#38bdf8" />
          {/* 2. Thyroid Butterfly at neck (amber glow — iodine!) */}
          <path d="M 55 64 Q 66 58 77 64 Q 74 74 66 70 Q 58 74 55 64 Z" fill="#fbbf24" stroke="#fef08a" strokeWidth="1.5" />
          {/* 3. Lungs (Pulmonary Fibrosis — coral/rose with scar lines!) */}
          <ellipse cx="48" cy="112" rx="14" ry="24" fill="#f43f5e" opacity="0.88" />
          <ellipse cx="84" cy="112" rx="14" ry="24" fill="#f43f5e" opacity="0.88" />
          <path d="M 42 104 L 54 120 M 78 104 L 90 120" stroke="#ffe4e6" strokeWidth="2" />
          {/* 4. Liver (RUQ — orange) */}
          <path d="M 38 148 Q 58 140 72 152 Q 56 168 38 162 Z" fill="#f97316" />
          {/* 5. 4-Class Plugs (I, II, III, IV) + Green Shield */}
          <circle cx="122" cy="84" r="7" fill="#818cf8" />
          <circle cx="122" cy="106" r="7" fill="#10b981" />
          <circle cx="122" cy="128" r="7" fill="#f59e0b" />
          <circle cx="122" cy="150" r="7" fill="#f43f5e" />
        </g>

        {/* --- III-2: DRONEDARON — İyotsuz Quadcopter Drone + Fırtına --- */}
        <rect x="318" y="96" width="200" height="172" rx="12" fill="#0f172a" stroke="#4f46e5" strokeWidth="1.5" />
        <g transform="translate(348, 110)">
          {/* Drone Frame & Rotors */}
          <line x1="22" y1="36" x2="118" y2="36" stroke="#94a3b8" strokeWidth="4" />
          <ellipse cx="22" cy="24" rx="20" ry="5" fill="#38bdf8" opacity="0.8" />
          <ellipse cx="118" cy="24" rx="20" ry="5" fill="#38bdf8" opacity="0.8" />
          <rect x="46" y="28" width="48" height="22" rx="7" fill="#6366f1" stroke="#c7d2fe" strokeWidth="2" />
          {/* Crossed-out Iodine Crystal */}
          <polygon points="70,64 80,76 70,88 60,76" fill="#c084fc" />
          <line x1="56" y1="64" x2="84" y2="88" stroke="#ef4444" strokeWidth="3" />
          {/* Storm Lightning Warning */}
          <path d="M 116 64 L 106 80 L 116 80 L 108 94" stroke="#f59e0b" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>

        {/* --- III-3: SOTALOL — Çift Ajan (Fren Pedalı + Baraj + Burgu TdP) --- */}
        <rect x="318" y="286" width="200" height="174" rx="12" fill="#0f172a" stroke="#4f46e5" strokeWidth="1.5" />
        <g transform="translate(342, 302)">
          {/* Left half: Green Beta Pedal */}
          <rect x="10" y="14" width="38" height="64" rx="8" fill="#10b981" stroke="#a7f3d0" strokeWidth="2" />
          <line x1="18" y1="30" x2="40" y2="30" stroke="#022c22" strokeWidth="3" />
          <line x1="18" y1="46" x2="40" y2="46" stroke="#022c22" strokeWidth="3" />
          <line x1="18" y1="62" x2="40" y2="62" stroke="#022c22" strokeWidth="3" />
          {/* Right half: Amber Dam + Twisting TdP Ribbon */}
          <rect x="64" y="14" width="38" height="64" rx="8" fill="#d97706" stroke="#fde68a" strokeWidth="2" />
          <path d="M 112 46 Q 122 18 132 46 T 152 46" fill="none" stroke="#f43f5e" strokeWidth="4" />
        </g>

        {/* --- III-4: IBUTILID — Acil IV İğne + 4 Saat EKG Monitörü --- */}
        <rect x="562" y="96" width="204" height="172" rx="12" fill="#1e293b" stroke="#d97706" strokeWidth="1.5" />
        <g transform="translate(580, 112)">
          {/* IV Syringe */}
          <rect x="4" y="24" width="54" height="18" rx="3" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" />
          <rect x="18" y="27" width="28" height="12" fill="#f59e0b" />
          <line x1="58" y1="33" x2="78" y2="33" stroke="#e2e8f0" strokeWidth="2.5" />
          {/* Inward Arrow (Slow Inward Na+!) */}
          <path d="M 16 62 H 58 M 48 54 L 58 62 L 48 70" stroke="#38bdf8" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {/* ECG Monitor Box */}
          <rect x="86" y="12" width="76" height="60" rx="8" fill="#020617" stroke="#22c55e" strokeWidth="2" />
          <path d="M 94 46 L 106 46 L 114 24 L 122 60 L 130 46 Q 142 32 154 46" fill="none" stroke="#4ade80" strokeWidth="2.5" />
        </g>

        {/* --- III-5: DOFETILID — 3 Gün Hastane Odası + Böbrek Kapısı + Oral Kapsül --- */}
        <rect x="562" y="286" width="204" height="174" rx="12" fill="#1e293b" stroke="#d97706" strokeWidth="1.5" />
        <g transform="translate(580, 304)">
          {/* Hospital Bed Silhouette */}
          <rect x="8" y="48" width="76" height="14" rx="4" fill="#e2e8f0" />
          <rect x="8" y="30" width="8" height="44" rx="2" fill="#94a3b8" />
          <rect x="76" y="40" width="8" height="34" rx="2" fill="#94a3b8" />
          <rect x="18" y="38" width="22" height="10" rx="4" fill="#38bdf8" />
          {/* 3 Dots signifying 3 days inpatient! */}
          <circle cx="24" cy="20" r="5" fill="#fbbf24" />
          <circle cx="44" cy="20" r="5" fill="#fbbf24" />
          <circle cx="64" cy="20" r="5" fill="#fbbf24" />
          {/* Kidney Silhouette (Renal Clearance / OCT2) */}
          <path d="M 128 18 C 154 18, 158 76, 128 76 C 110 76, 108 58, 118 48 C 108 38, 110 18, 128 18 Z" fill="#be123c" stroke="#fda4af" strokeWidth="2" />
          {/* Pure Single Oral Capsule */}
          <rect x="102" y="80" width="38" height="14" rx="7" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1.5" />
        </g>

        {!recallMode && (
          <>
            <text x="154" y="54" textAnchor="middle" fill="#fde68a" fontSize="15" fontWeight="800">
              İYOTLU VÜCUT HARİTASI
            </text>
            <text x="154" y="74" textAnchor="middle" fill="#fbbf24" fontSize="11">
              4 Sınıf (I–IV) • TdP NADİR!
            </text>
            <text x="418" y="54" textAnchor="middle" fill="#c7d2fe" fontSize="15" fontWeight="800">
              DRONE + ÇİFT AJAN
            </text>
            <text x="418" y="74" textAnchor="middle" fill="#a5b4fc" fontSize="11">
              İyotsuz '-aron' & '-olol' İstisnası
            </text>
            <text x="664" y="54" textAnchor="middle" fill="#fde68a" fontSize="15" fontWeight="800">
              2 '-tilid' İKİZİ
            </text>
            <text x="664" y="74" textAnchor="middle" fill="#fcd34d" fontSize="11">
              IV 4 sa vs. Oral 3 gün (Saf IKr)
            </text>
          </>
        )}
      </svg>
    );
  }

  /* =========================================================================
   * SCENE 6: SINIFLANDIRMA DIŞI — ACİL KONTROL ODASI (4 AJAN)
   * ========================================================================= */
  return (
    <svg viewBox="0 0 800 500" className="w-full h-full" aria-hidden="true">
      <rect width="800" height="500" fill="#020617" />
      {/* 4 Emergency Control Quadrants */}
      <rect x="24" y="86" width="366" height="186" rx="16" fill="#1e1b4b" stroke="#ef4444" strokeWidth="2" />
      <rect x="24" y="288" width="366" height="186" rx="16" fill="#064e3b" stroke="#eab308" strokeWidth="2" />
      <rect x="410" y="86" width="366" height="186" rx="16" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="2" />
      <rect x="410" y="288" width="366" height="186" rx="16" fill="#312e81" stroke="#a855f7" strokeWidth="2" />

      {/* --- NW-1: ADENOZIN — Kırmızı <10 sn Reset Butonu + Çarpılı Kahve --- */}
      <g transform="translate(80, 108)">
        {/* Glossy Red Emergency Reset Button */}
        <circle cx="56" cy="54" r="40" fill="#7f1d1d" stroke="#fca5a5" strokeWidth="3" />
        <circle cx="56" cy="54" r="30" fill="#ef4444" />
        <path d="M 56 36 A 18 18 0 1 0 74 54" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
        <polygon points="74,40 82,54 66,54" fill="#ffffff" />
        {/* Steaming Coffee Cup with Red X (Caffeine/Theophylline Antagonism!) */}
        <rect x="148" y="38" width="44" height="36" rx="6" fill="#d97706" stroke="#fde68a" strokeWidth="2" />
        <path d="M 192 44 C 206 44, 206 66, 192 66" fill="none" stroke="#fde68a" strokeWidth="3" />
        <path d="M 160 28 Q 164 20 160 14 M 176 28 Q 180 20 176 14" stroke="#cbd5e1" strokeWidth="2" fill="none" />
        <line x1="142" y1="30" x2="202" y2="82" stroke="#ef4444" strokeWidth="4" />
        <line x1="202" y1="30" x2="142" y2="82" stroke="#ef4444" strokeWidth="4" />
      </g>

      {/* --- NW-2: DIGOKSIN — Sarı-Yeşil Yüksükotu + Kilitli Na/K Pompası --- */}
      <g transform="translate(76, 308)">
        {/* Yellow-Green Halos (Xanthopsia!) */}
        <circle cx="58" cy="54" r="38" fill="none" stroke="#a3e635" strokeWidth="3" strokeDasharray="6 4" />
        <circle cx="58" cy="54" r="24" fill="#facc15" opacity="0.3" stroke="#fde047" strokeWidth="3" />
        {/* Foxglove Bell Blossom */}
        <path d="M 46 38 Q 58 26 70 38 L 76 66 Q 58 76 40 66 Z" fill="#c084fc" stroke="#f3e8ff" strokeWidth="2" />
        {/* Pump Gear + Scooped ST Curve */}
        <circle cx="166" cy="48" r="26" fill="#1e293b" stroke="#facc15" strokeWidth="4" strokeDasharray="10 6" />
        <circle cx="166" cy="48" r="10" fill="#84cc16" />
        <path d="M 136 92 L 152 92 L 158 72 L 166 102 Q 184 114 202 92 L 218 92" fill="none" stroke="#fde047" strokeWidth="3" strokeLinecap="round" />
      </g>

      {/* --- NW-3: MAGNEZYUM SULFAT — Burgu Söndürücü + Refleks Çekici (DTR) --- */}
      <g transform="translate(462, 108)">
        {/* Fire Extinguisher */}
        <rect x="16" y="28" width="38" height="66" rx="10" fill="#dc2626" stroke="#fecaca" strokeWidth="2" />
        <rect x="27" y="16" width="16" height="12" rx="2" fill="#94a3b8" />
        <path d="M 43 22 Q 66 22 72 42" fill="none" stroke="#e2e8f0" strokeWidth="3.5" />
        {/* Twisting Torsades Ribbon being extinguished */}
        <path d="M 80 54 Q 96 18 112 54 T 144 54 T 176 54" fill="none" stroke="#fbbf24" strokeWidth="4" />
        <path d="M 80 54 Q 96 90 112 54 T 144 54 T 176 54" fill="none" stroke="#38bdf8" strokeWidth="3" opacity="0.85" />
        {/* Reflex Hammer (DTR Loss!) */}
        <line x1="214" y1="30" x2="214" y2="92" stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" />
        <polygon points="196,26 232,18 228,42" fill="#f43f5e" stroke="#fecdd3" strokeWidth="1.5" />
      </g>

      {/* --- NW-4: ATROPIN — Vagus Kablosu Kesen Makas + Geniş Göz Bebeği --- */}
      <g transform="translate(466, 308)">
        {/* Vagus Wire being cut */}
        <path d="M 10 54 Q 44 40 72 54" fill="none" stroke="#22c55e" strokeWidth="4" />
        <path d="M 94 54 Q 116 66 136 54" fill="none" stroke="#22c55e" strokeWidth="4" strokeDasharray="5 4" />
        {/* Silver Scissors */}
        <line x1="60" y1="22" x2="100" y2="74" stroke="#e2e8f0" strokeWidth="4.5" strokeLinecap="round" />
        <line x1="100" y1="22" x2="60" y2="74" stroke="#cbd5e1" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="56" cy="82" r="10" fill="none" stroke="#a855f7" strokeWidth="3.5" />
        <circle cx="104" cy="82" r="10" fill="none" stroke="#a855f7" strokeWidth="3.5" />
        {/* Wide Dilated Eye (Belladonna / Mydriasis!) */}
        <path d="M 156 54 Q 196 20 236 54 Q 196 88 156 54 Z" fill="#f8fafc" stroke="#c084fc" strokeWidth="2.5" />
        <circle cx="196" cy="54" r="22" fill="#7e22ce" />
        <circle cx="196" cy="54" r="15" fill="#020617" />
        <circle cx="202" cy="48" r="4" fill="#ffffff" />
      </g>

      {!recallMode && (
        <>
          <text x="400" y="42" textAnchor="middle" fill="#e2e8f0" fontSize="17" fontWeight="800">
            SINIFLANDIRMA DIŞI • 4 ACİL KONTROL AJANI
          </text>
          <text x="400" y="64" textAnchor="middle" fill="#94a3b8" fontSize="12">
            Vaughan Williams I–IV Dışı Özel Ajanlar
          </text>
          <text x="207" y="108" textAnchor="middle" fill="#fca5a5" fontSize="12" fontWeight="700">
            PSVT (&lt;10 sn Reset) • Kafein/Teofilin Bloke Eder
          </text>
          <text x="207" y="310" textAnchor="middle" fill="#fde047" fontSize="12" fontWeight="700">
            Na⁺/K⁺ Pompası + Vagus • Sarı-Yeşil Ksantopsi
          </text>
          <text x="593" y="108" textAnchor="middle" fill="#7dd3fc" fontSize="12" fontWeight="700">
            Torsades İlk Tercih • Önce DTR Söner
          </text>
          <text x="593" y="310" textAnchor="middle" fill="#d8b4fe" fontSize="12" fontWeight="700">
            Bradiaritmi Vagus Makası • Belladonna Midriyazis
          </text>
        </>
      )}
    </svg>
  );
};
